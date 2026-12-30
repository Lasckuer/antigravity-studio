#!/usr/bin/env node
'use strict';

/**
 * Minimal, safe ASAR patcher for Antigravity Studio (Windows / macOS / Linux).
 *
 * Patches ONLY 3 files inside resources/app.asar (dist/preload.js, dist/utils.js, dist/ipcHandlers.js):
 *   - Zero UI translation / dictionary overhead (100% compatible with Antigravity's native 30 languages)
 *   - Zero HTTP servers, zero CDP ports, zero background daemons, zero arbitrary IPC exec
 *   - Atomic ASAR replacement with verified clean factory backup (app.asar.bak)
 *   - Preserves app.asar.unpacked metadata
 *   - Safe argv-only process invocation (no shell injection)
 *
 * Usage:
 *   node patcher.cjs               Build and apply Antigravity Studio (requires IDE closed; exits 2 if running)
 *   node patcher.cjs --restart     Close running Antigravity (incl. tray), apply patch, and relaunch automatically
 *   node patcher.cjs --no-shortcut Do not modify existing Windows Antigravity shortcuts
 *   node patcher.cjs --ensure      Fast no-op if already up to date; auto-rebuilds & repatches if IDE or src updated
 *   node patcher.cjs --build-only  Only build dist/app.asar.patched without modifying resources/app.asar
 *   node patcher.cjs --unpatch     Restore factory app.asar.bak and original Windows shortcuts
 *   node patcher.cjs --status      Show detected IDE path, version, backup and patch status
 *   node patcher.cjs --doctor      Run offline installation, backup, permissions & bundle diagnostics
 */

const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFileSync, spawn } = require('child_process');
const asar = require('@electron/asar');
const { build: buildBundle, computeSourcesHash } = require('./build.cjs');

const EXIT_IDE_RUNNING = 2;

const isMac = process.platform === 'darwin';
const isLinux = process.platform === 'linux';
const isWin = process.platform === 'win32';

const ROOT = __dirname;
const DIST_DIR = path.join(ROOT, 'dist');
const BUNDLE_FILE = path.join(DIST_DIR, 'antigravity-studio.js');
const PATCHED_OUT = path.join(DIST_DIR, 'app.asar.patched');
const PATCH_STATE_FILE = path.join(DIST_DIR, 'patch-state.json');

const BEGIN_INJECT_MARKER = '// BEGIN ANTIGRAVITY STUDIO';
const END_INJECT_MARKER = '// END ANTIGRAVITY STUDIO';

const BEGIN_UPDATER_IPC_MARKER = '// BEGIN ANTIGRAVITY STUDIO IPC';
const END_UPDATER_IPC_MARKER = '// END ANTIGRAVITY STUDIO IPC';

function buildUpdaterIpcBlock(currentVersion, installDir, nodeBin) {
    const safeVer = String(currentVersion || '0.0.0').trim();
    const safeDir = String(installDir || ROOT);
    const safeNode = String(nodeBin || process.execPath || 'node');
    return `
${BEGIN_UPDATER_IPC_MARKER}
if (!global.__antigravity_studio_ipc_registered) {
    global.__antigravity_studio_ipc_registered = true;
    try {
        const __agElectron = require('electron');
        const __agFs = require('fs');
        const __agHttps = require('https');
        const __agPath = require('path');
        const __agCp = require('child_process');
        const __AG_CURRENT_VER = ${JSON.stringify(safeVer)};
        const __AG_INSTALL_DIR = ${JSON.stringify(safeDir)};
        const __AG_NODE_BIN = ${JSON.stringify(safeNode)};
        const __AG_RELEASES_API = 'https://api.github.com/repos/Lasckuer/antigravity-studio/releases/latest';
        const __AG_RELEASES_PREFIX = 'https://github.com/Lasckuer/antigravity-studio/releases';
        const __AG_TAG_RE = /^v\\d+\\.\\d+\\.\\d+([.-][0-9A-Za-z.-]+)?$/;
        const __AG_CACHE_TTL_MS = 30 * 60 * 1000;
        let __agCache = null;

        const __agParseVer = (v) => {
            const m = String(v || '').trim().replace(/^v/i, '').match(/^(\\d+)\\.(\\d+)\\.(\\d+)(?:-([0-9A-Za-z.-]+))?$/);
            return m ? { nums: [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)], pre: m[4] || '' } : null;
        };
        const __agCompareVer = (a, b) => {
            const pa = __agParseVer(a);
            const pb = __agParseVer(b);
            if (!pa || !pb) return 0;
            for (let i = 0; i < 3; i++) {
                if (pa.nums[i] !== pb.nums[i]) return pa.nums[i] > pb.nums[i] ? 1 : -1;
            }
            if (pa.pre === pb.pre) return 0;
            if (!pa.pre) return 1;
            if (!pb.pre) return -1;
            return pa.pre.localeCompare(pb.pre);
        };
        const __agFetchLatestRelease = () => new Promise((resolve, reject) => {
            const req = __agHttps.get(__AG_RELEASES_API, {
                headers: {
                    'User-Agent': 'antigravity-studio-updater/' + __AG_CURRENT_VER,
                    'Accept': 'application/vnd.github+json'
                },
                timeout: 5000
            }, (res) => {
                let raw = '';
                res.setEncoding('utf8');
                res.on('data', (chunk) => { if (raw.length < 131072) raw += chunk; });
                res.on('end', () => {
                    if (res.statusCode !== 200) {
                        reject(new Error('GitHub HTTP ' + res.statusCode));
                        return;
                    }
                    try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
                });
            });
            req.on('timeout', () => { req.destroy(new Error('Timeout')); });
            req.on('error', reject);
        });

        __agElectron.ipcMain.handle('antigravity-studio:check-update', async (_ev, opts) => {
            const force = Boolean(opts && opts.force);
            const now = Date.now();
            if (!force && __agCache && (now - __agCache.checkedAtMs) < __AG_CACHE_TTL_MS) {
                return __agCache.result;
            }
            const updateScript = __agPath.join(__AG_INSTALL_DIR, 'update.cjs');
            const isDevRepo = __agFs.existsSync(__agPath.join(__AG_INSTALL_DIR, '.git'));
            const canSelfUpdate = __agFs.existsSync(updateScript);
            try {
                const data = await __agFetchLatestRelease();
                const tag = typeof data.tag_name === 'string' ? data.tag_name.trim() : '';
                if (!__AG_TAG_RE.test(tag)) {
                    return { ok: false, error: 'Invalid release tag' };
                }
                const latestVersion = tag.replace(/^v/i, '');
                const hasUpdate = __agCompareVer(latestVersion, __AG_CURRENT_VER) > 0;
                const htmlUrl = typeof data.html_url === 'string' && data.html_url.startsWith(__AG_RELEASES_PREFIX)
                    ? data.html_url
                    : (__AG_RELEASES_PREFIX + '/tag/' + tag);
                const result = {
                    ok: true,
                    currentVersion: __AG_CURRENT_VER,
                    latestVersion,
                    latestTag: tag,
                    hasUpdate,
                    releaseUrl: htmlUrl,
                    canSelfUpdate,
                    isDevRepo
                };
                __agCache = { checkedAtMs: now, result };
                return result;
            } catch (err) {
                return { ok: false, error: (err && err.message) || 'Network error' };
            }
        });

        __agElectron.ipcMain.handle('antigravity-studio:install-update', async (_ev, opts) => {
            const rawTag = opts && typeof opts.tag === 'string' ? opts.tag.trim() : '';
            const safeTag = __AG_TAG_RE.test(rawTag) ? rawTag : '';
            const releaseUrl = safeTag ? (__AG_RELEASES_PREFIX + '/tag/' + safeTag) : (__AG_RELEASES_PREFIX + '/latest');
            const updateScript = __agPath.join(__AG_INSTALL_DIR, 'update.cjs');
            if (!__agFs.existsSync(updateScript)) {
                return { ok: false, missingScript: true, releaseUrl, error: 'update.cjs not found' };
            }
            const isDevRepo = __agFs.existsSync(__agPath.join(__AG_INSTALL_DIR, '.git'));
            if (isDevRepo) {
                let localVer = '0.0.0';
                try {
                    const pkg = JSON.parse(__agFs.readFileSync(__agPath.join(__AG_INSTALL_DIR, 'package.json'), 'utf8'));
                    if (pkg && typeof pkg.version === 'string') localVer = pkg.version.trim();
                } catch {}
                const needPull = !safeTag || __agCompareVer(safeTag, localVer) > 0;
                if (needPull) {
                    try {
                        const statusOut = __agCp.execFileSync('git', ['status', '--porcelain'], {
                            cwd: __AG_INSTALL_DIR,
                            windowsHide: true,
                            encoding: 'utf8',
                            timeout: 3000,
                            stdio: ['ignore', 'pipe', 'ignore']
                        });
                        if (String(statusOut || '').trim().length > 0) {
                            return { ok: false, devRepo: true, dirtyRepo: true, releaseUrl, error: 'Uncommitted git changes' };
                        }
                    } catch {
                        return { ok: false, devRepo: true, releaseUrl, error: 'Git unavailable' };
                    }
                }
            }
            const nodeCmd = __agFs.existsSync(__AG_NODE_BIN) ? __AG_NODE_BIN : 'node';
            const __agBuildUpdateEnv = () => {
                const env = Object.assign({}, process.env);
                const extraPaths = [];
                if (nodeCmd !== 'node') extraPaths.push(__agPath.dirname(nodeCmd));
                if (process.platform !== 'win32') {
                    extraPaths.push('/opt/homebrew/bin', '/usr/local/bin');
                }
                const curPath = env.PATH || env.Path || '';
                const existing = curPath ? curPath.split(__agPath.delimiter) : [];
                const merged = [];
                for (let i = 0; i < extraPaths.length; i++) {
                    if (extraPaths[i] && !existing.includes(extraPaths[i]) && !merged.includes(extraPaths[i])) {
                        merged.push(extraPaths[i]);
                    }
                }
                const nextPath = merged.concat(existing).filter(Boolean).join(__agPath.delimiter);
                if (nextPath) {
                    env.PATH = nextPath;
                    if (process.platform === 'win32' && Object.prototype.hasOwnProperty.call(env, 'Path')) {
                        env.Path = nextPath;
                    }
                }
                return env;
            };
            const updateEnv = __agBuildUpdateEnv();
            const args = [updateScript];
            if (safeTag) args.push('--tag', safeTag);
            if (isDevRepo) args.push('--allow-git');
            args.push('--relaunch');
            let launchedPid = 0;
            const __agStatusPath = __agPath.join(__AG_INSTALL_DIR, 'dist', 'update-status.json');
            try {
                __agFs.mkdirSync(__agPath.dirname(__agStatusPath), { recursive: true });
                __agFs.writeFileSync(__agStatusPath, JSON.stringify({
                    phase: 'starting',
                    tag: safeTag || 'latest',
                    error: '',
                    updatedAtMs: Date.now()
                }), 'utf8');
            } catch {}
            if (process.platform === 'win32') {
                const __agSysRoot = process.env.SystemRoot || 'C:\\\\Windows';
                const __agWscript = __agPath.join(__agSysRoot, 'System32', 'wscript.exe');
                const __agOsMod = require('os');
                const __agBs = String.fromCharCode(92);
                const __agQuoteWinArg = (s) => '"' + String(s).split('"').join(__agBs + '"') + '"';
                if (__agFs.existsSync(__agWscript)) {
                    try {
                        const __agVbsPath = __agPath.join(__agOsMod.tmpdir(), 'agy_studio_upd_' + process.pid + '_' + Date.now() + '.vbs');
                        const __agCmdLine = [__agQuoteWinArg(nodeCmd)].concat(args.map(__agQuoteWinArg)).join(' ');
                        const __agVbsBody = [
                            'Set sh = CreateObject("WScript.Shell")',
                            'Set pEnv = sh.Environment("PROCESS")',
                            'updDir = pEnv("AG_UPD_DIR")',
                            'updCmd = pEnv("AG_UPD_CMD")',
                            'If Len(updDir) > 0 Then sh.CurrentDirectory = updDir',
                            'sh.Run updCmd, 0, False',
                            'On Error Resume Next',
                            'Set fso = CreateObject("Scripting.FileSystemObject")',
                            'fso.DeleteFile WScript.ScriptFullName, True'
                        ].join('\\r\\n') + '\\r\\n';
                        __agFs.writeFileSync(__agVbsPath, '\\uFEFF' + __agVbsBody, 'utf16le');
                        const wChild = __agCp.spawn(__agWscript, ['//B', '//Nologo', __agVbsPath], {
                            cwd: __AG_INSTALL_DIR,
                            detached: true,
                            windowsHide: true,
                            stdio: 'ignore',
                            env: Object.assign({}, updateEnv, {
                                AG_UPD_DIR: __AG_INSTALL_DIR,
                                AG_UPD_CMD: __agCmdLine
                            })
                        });
                        wChild.on('error', () => {});
                        if (wChild && wChild.pid) {
                            launchedPid = wChild.pid;
                            wChild.unref();
                        }
                    } catch {}
                }
                if (!launchedPid) {
                    launchedPid = await new Promise((resolve) => {
                        try {
                            __agCp.execFile('powershell.exe', [
                                '-NoProfile',
                                '-NonInteractive',
                                '-WindowStyle', 'Hidden',
                                '-Command',
                                '$p = Start-Process -FilePath $env:AG_UPD_NODE -ArgumentList $env:AG_UPD_ARGSTR -WorkingDirectory $env:AG_UPD_DIR -WindowStyle Hidden -PassThru; if ($p) { Write-Output $p.Id }'
                            ], {
                                cwd: __AG_INSTALL_DIR,
                                windowsHide: true,
                                timeout: 15000,
                                encoding: 'utf8',
                                env: Object.assign({}, updateEnv, {
                                    AG_UPD_NODE: nodeCmd,
                                    AG_UPD_ARGSTR: args.map(__agQuoteWinArg).join(' '),
                                    AG_UPD_DIR: __AG_INSTALL_DIR
                                })
                            }, (err, stdout) => {
                                if (err) { resolve(0); return; }
                                const pid = parseInt(String(stdout || '').trim(), 10);
                                resolve(Number.isFinite(pid) && pid > 0 ? pid : 0);
                            });
                        } catch {
                            resolve(0);
                        }
                    });
                }
            }
            if (!launchedPid) {
                try {
                    const child = __agCp.spawn(nodeCmd, args, {
                        cwd: __AG_INSTALL_DIR,
                        detached: true,
                        windowsHide: true,
                        stdio: 'ignore',
                        env: updateEnv
                    });
                    child.on('error', () => {});
                    launchedPid = child && child.pid ? child.pid : 0;
                    child.unref();
                } catch (spawnErr) {
                    return { ok: false, releaseUrl, error: (spawnErr && spawnErr.message) || 'Failed to launch updater' };
                }
            }
            return { ok: true, started: true, pid: launchedPid, tag: safeTag || 'latest', releaseUrl, viaGit: isDevRepo };
        });

        __agElectron.ipcMain.handle('antigravity-studio:update-status', async () => {
            try {
                const stPath = __agPath.join(__AG_INSTALL_DIR, 'dist', 'update-status.json');
                if (!__agFs.existsSync(stPath)) return { ok: true, phase: 'idle', error: '', updatedAtMs: 0 };
                const parsed = JSON.parse(__agFs.readFileSync(stPath, 'utf8'));
                return {
                    ok: true,
                    phase: typeof parsed.phase === 'string' ? parsed.phase : 'idle',
                    tag: typeof parsed.tag === 'string' ? parsed.tag : '',
                    message: typeof parsed.message === 'string' ? parsed.message : '',
                    error: typeof parsed.error === 'string' ? parsed.error : '',
                    updatedAtMs: Number(parsed.updatedAtMs) || 0
                };
            } catch {
                return { ok: true, phase: 'idle', error: '', updatedAtMs: 0 };
            }
        });

        __agElectron.ipcMain.handle('antigravity-studio:open-release', async (_ev, opts) => {
            const rawUrl = opts && typeof opts.url === 'string' ? opts.url.trim() : '';
            let safeUrl = __AG_RELEASES_PREFIX + '/latest';
            if (rawUrl) {
                try {
                    const parsedUrl = new URL(rawUrl);
                    const decodedPath = decodeURIComponent(parsedUrl.pathname || '');
                    if (
                        parsedUrl.protocol === 'https:' &&
                        parsedUrl.hostname === 'github.com' &&
                        !parsedUrl.username &&
                        !parsedUrl.password &&
                        !decodedPath.includes('..') &&
                        parsedUrl.pathname.startsWith('/Lasckuer/antigravity-studio/releases')
                    ) {
                        safeUrl = parsedUrl.toString();
                    }
                } catch {}
            }
            await __agElectron.shell.openExternal(safeUrl);
            return { ok: true };
        });

        // Read-only async local transcript.jsonl telemetry (zero CDP ports, zero daemons, strict UUID allowlist)
        const __agOs = require('os');
        const __agFsp = __agFs.promises;
        const { StringDecoder: __AgStringDecoder } = require('string_decoder');
        const __AG_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const __AG_CREATED_AT_RE = /"created_at"\\s*:\\s*"([^"]+)"/;
        let __agBrainDirCache = { scannedAt: 0, newest: null };
        let __agStatsFileCache = { filePath: '', mtimeMs: 0, size: 0, offset: 0, headSig: '', acc: null, result: null };

        const __agInferContextLimit = (rawModel) => {
            const m = String(rawModel || '').toLowerCase();
            if (!m) return 512000;
            if (m.includes('1m') || m.includes('gemini-2.5') || m.includes('gemini-3')) return 1000000;
            if (m.includes('gemini-4') || m.includes('neon') || m.includes('carbon') || m.includes('helium') || m.includes('hydrogen') || m.includes('orchestrator') || m.includes('gemini')) return 512000;
            if (m.includes('gpt-5') || m.includes('gpt-6')) return 400000;
            if (m.includes('claude')) return 200000;
            if (m.includes('deepseek') || m.includes('qwen') || m.includes('llama') || m.includes('o3') || m.includes('o4')) return 128000;
            return 200000;
        };

        const __agModelRates = (rawModel) => {
            const m = String(rawModel || '').toLowerCase();
            if (m.includes('opus')) return [5.0, 0.50, 25.0];
            if (m.includes('sonnet')) return [3.0, 0.30, 15.0];
            if (m.includes('haiku')) return [1.0, 0.10, 5.0];
            if (m.includes('flash') || m.includes('helium') || m.includes('hydrogen') || m.includes('mini')) return [0.30, 0.03, 2.50];
            if (m.includes('gpt-5') || m.includes('gpt-6')) return [2.50, 0.25, 15.0];
            if (m.includes('deepseek')) return [0.55, 0.07, 2.19];
            return [1.25, 0.125, 10.0];
        };

        const __agEstimateCost = (rawModel, inTok, cacheTok, outTok) => {
            const r = __agModelRates(rawModel);
            const cost = (inTok * r[0] + cacheTok * r[1] + outTok * r[2]) / 1000000;
            const saved = (cacheTok * Math.max(0, r[0] - r[1])) / 1000000;
            return { cost, saved };
        };

        const __agCreateStatsAcc = () => ({
            prevTs: 0,
            totalTurns: 0,
            totalIn: 0,
            totalCache: 0,
            totalOut: 0,
            totalThinkingEst: 0,
            totalTools: 0,
            userPrompts: 0,
            mediaCount: 0,
            compactions: 0,
            toolErrors: 0,
            tpsSum: 0,
            tpsCount: 0,
            estCostUsd: 0,
            cacheSavedUsd: 0,
            recentTps: [],
            contextCurve: [],
            turns: [],
            toolCounts: Object.create(null),
            fileCounts: Object.create(null),
            recentPrompts: [],
            compactedBeforeLast: false,
            byModel: Object.create(null),
            recentBurnEvents: [],
            lastModel: '',
            lastTurn: null,
            prevTurn: null
        });

        const __agExtractTextPreview = (val) => {
            if (!val) return '';
            if (typeof val === 'string') return val.replace(/\\s+/g, ' ').trim();
            if (Array.isArray(val)) {
                for (let i = 0; i < val.length; i++) {
                    const part = __agExtractTextPreview(val[i]);
                    if (part) return part;
                }
                return '';
            }
            if (typeof val === 'object') {
                return __agExtractTextPreview(val.text || val.content || val.prompt || val.message || val.parts || '');
            }
            return '';
        };

        const __agExtractToolFilePath = (tc) => {
            if (!tc || typeof tc !== 'object') return '';
            let args = tc.args || tc.arguments || (tc.function && tc.function.arguments) || tc.input || null;
            if (typeof args === 'string' && args.length < 4096) {
                try { args = JSON.parse(args); } catch { args = null; }
            }
            if (!args || typeof args !== 'object') return '';
            const raw = args.Path || args.path || args.TargetFile || args.AbsolutePath || args.file_path || args.filePath || args.File || args.SearchPath || '';
            if (typeof raw !== 'string') return '';
            const cleaned = raw.trim().replace(/^file:\\/\\/\\/?/i, '');
            if (!cleaned || cleaned.length > 260) return '';
            return cleaned;
        };

        const __agConsumeTranscriptLine = (acc, rawLine) => {
            const raw = String(rawLine || '').trim();
            if (!raw || raw[0] !== '{') return;
            const isPlanner = raw.includes('PLANNER_RESPONSE');
            const isUser = !isPlanner && raw.includes('"USER_INPUT"');
            const isCheckpoint = !isPlanner && !isUser && raw.includes('"CHECKPOINT"');
            const isErr = !isPlanner && !isUser && !isCheckpoint && (raw.includes('"error"') || raw.includes('"exit_code"'));
            if (!isPlanner && !isUser && !isCheckpoint && !isErr) {
                const mTs = raw.match(__AG_CREATED_AT_RE);
                if (mTs && mTs[1]) {
                    const tsFast = Date.parse(mTs[1]);
                    if (tsFast > 0) acc.prevTs = tsFast;
                }
                return;
            }
            let obj;
            try { obj = JSON.parse(raw); } catch { return; }
            const ts = obj.created_at ? Date.parse(obj.created_at) : 0;
            if (obj.type === 'USER_INPUT') {
                acc.userPrompts++;
                if (Array.isArray(obj.media)) acc.mediaCount += obj.media.length;
                const pText = __agExtractTextPreview(obj.text || obj.content || obj.prompt || obj.parts || obj.message);
                if (pText) {
                    acc.recentPrompts.push(pText.slice(0, 180));
                    if (acc.recentPrompts.length > 5) acc.recentPrompts.shift();
                }
                if (ts > 0) acc.prevTs = ts;
                return;
            }
            if (obj.type === 'CHECKPOINT') {
                acc.compactions++;
                acc.compactedBeforeLast = true;
                if (ts > 0) acc.prevTs = ts;
                return;
            }
            if (obj.type === 'GENERIC') {
                if (obj.error || (typeof obj.exit_code === 'number' && obj.exit_code !== 0)) {
                    acc.toolErrors++;
                }
                if (ts > 0) acc.prevTs = ts;
                return;
            }
            if (obj.type === 'PLANNER_RESPONSE') {
                const model = typeof obj.model === 'string' && obj.model.trim() ? obj.model.trim() : (acc.lastModel || 'antigravity');
                acc.lastModel = model;
                const inTok = Number(obj.input_tokens) || 0;
                const cacheTok = Number(obj.cache_read_tokens) || 0;
                const outTok = Number(obj.output_tokens) || 0;
                const thinkEst = typeof obj.thinking === 'string' && obj.thinking.length > 0 ? Math.round(obj.thinking.length / 3.8) : 0;
                const toolList = Array.isArray(obj.tool_calls) ? obj.tool_calls : [];
                const tools = toolList.length;
                const toolNames = [];
                for (let ti = 0; ti < toolList.length; ti++) {
                    const tc = toolList[ti];
                    const tn = (tc && (tc.name || tc.tool_name || (tc.function && tc.function.name))) || '';
                    if (tn) {
                        const cleanName = String(tn).replace(/^default_api:/, '').slice(0, 48);
                        toolNames.push(cleanName);
                        acc.toolCounts[cleanName] = (acc.toolCounts[cleanName] || 0) + 1;
                    }
                    const fp = __agExtractToolFilePath(tc);
                    if (fp) {
                        acc.fileCounts[fp] = (acc.fileCounts[fp] || 0) + 1;
                    }
                }
                const ctxTok = inTok + cacheTok;
                const prevCtx = acc.lastTurn ? acc.lastTurn.contextTokens : 0;
                const deltaCtx = acc.lastTurn ? (ctxTok - prevCtx) : ctxTok;
                const cachePct = ctxTok > 0 ? Math.round((cacheTok / ctxTok) * 1000) / 10 : 0;
                let durSec = 0;
                let tps = 0;
                if (ts > 0 && acc.prevTs > 0 && ts >= acc.prevTs) {
                    const diffSec = (ts - acc.prevTs) / 1000;
                    if (diffSec >= 0.4 && diffSec <= 600) {
                        durSec = Math.round(diffSec * 10) / 10;
                        if (outTok > 0) {
                            tps = Math.round((outTok / diffSec) * 10) / 10;
                            acc.tpsSum += tps;
                            acc.tpsCount++;
                            acc.recentTps.push(tps);
                            if (acc.recentTps.length > 18) acc.recentTps.shift();
                        }
                    }
                }
                const pricing = __agEstimateCost(model, inTok, cacheTok, outTok);
                acc.totalTurns++;
                acc.totalIn += inTok;
                acc.totalCache += cacheTok;
                acc.totalOut += outTok;
                acc.totalThinkingEst += thinkEst;
                acc.totalTools += tools;
                acc.estCostUsd += pricing.cost;
                acc.cacheSavedUsd += pricing.saved;
                acc.contextCurve.push(ctxTok);
                if (acc.contextCurve.length > 28) acc.contextCurve.shift();

                if (!acc.byModel[model]) {
                    acc.byModel[model] = { model, turns: 0, inputTokens: 0, cacheReadTokens: 0, outputTokens: 0, tpsSum: 0, tpsCount: 0, estCostUsd: 0, cacheSavedUsd: 0 };
                }
                const bm = acc.byModel[model];
                bm.turns++;
                bm.inputTokens += inTok;
                bm.cacheReadTokens += cacheTok;
                bm.outputTokens += outTok;
                bm.estCostUsd += pricing.cost;
                bm.cacheSavedUsd += pricing.saved;
                if (tps > 0) { bm.tpsSum += tps; bm.tpsCount++; }

                if (ts > 0) {
                    acc.recentBurnEvents.push({ ts, tok: inTok + outTok });
                    if (acc.recentBurnEvents.length > 32) acc.recentBurnEvents.shift();
                }

                const stepRec = {
                    stepIndex: Number(obj.step_index) || acc.totalTurns,
                    model,
                    inputTokens: inTok,
                    cacheReadTokens: cacheTok,
                    outputTokens: outTok,
                    thinkingTokensEst: thinkEst,
                    contextTokens: ctxTok,
                    deltaCtx,
                    cacheHitPct: cachePct,
                    durationSec: durSec,
                    tokPerSec: tps,
                    toolCalls: tools,
                    toolNames: toolNames.slice(0, 8),
                    createdAt: obj.created_at || '',
                    tsMs: ts > 0 ? ts : 0,
                    afterCompaction: Boolean(acc.compactedBeforeLast)
                };
                acc.compactedBeforeLast = false;
                acc.prevTurn = acc.lastTurn;
                acc.lastTurn = stepRec;
                acc.turns.push(stepRec);
                if (acc.turns.length > 40) acc.turns.shift();
            }
            if (ts > 0) acc.prevTs = ts;
        };

        const __agFinalizeStatsAcc = (acc, convId, updatedAtMs) => {
            if (!acc || !acc.lastTurn) return { ok: false, reason: 'no-planner-steps' };
            const totalCtx = acc.totalIn + acc.totalCache;
            const activeModel = acc.lastTurn.model || acc.lastModel || 'antigravity';
            const contextLimit = __agInferContextLimit(activeModel);
            const compactThresholdPct = 97;
            const ctxNow = acc.lastTurn.contextTokens || 0;
            const contextPct = contextLimit > 0 ? Math.min(100, Math.round((ctxNow / contextLimit) * 1000) / 10) : 0;
            const tokensToCompact = Math.max(0, Math.round(contextLimit * (compactThresholdPct / 100)) - ctxNow);

            const topTools = Object.keys(acc.toolCounts)
                .map((name) => ({ name, count: acc.toolCounts[name] }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 8);

            const touchedFiles = Object.keys(acc.fileCounts || {})
                .map((filePath) => ({ path: filePath, count: acc.fileCounts[filePath] }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 12);

            let kvMissReason = '';
            const curT = acc.lastTurn;
            const prevT = acc.prevTurn;
            if (curT && prevT && (curT.contextTokens || 0) >= 8000 && (curT.cacheHitPct || 0) < 48) {
                const gapMs = (curT.tsMs && prevT.tsMs) ? (curT.tsMs - prevT.tsMs) : 0;
                if (curT.afterCompaction) kvMissReason = 'compaction';
                else if (prevT.model && curT.model && prevT.model !== curT.model) kvMissReason = 'model-switch';
                else if (gapMs > 5 * 60 * 1000) kvMissReason = 'idle-ttl';
                else if ((prevT.cacheHitPct || 0) >= 60) kvMissReason = 'prefix-change';
            }

            const models = Object.keys(acc.byModel)
                .map((k) => {
                    const m = acc.byModel[k];
                    const mc = m.inputTokens + m.cacheReadTokens;
                    return {
                        model: m.model,
                        turns: m.turns,
                        inputTokens: m.inputTokens,
                        cacheReadTokens: m.cacheReadTokens,
                        outputTokens: m.outputTokens,
                        cacheHitPct: mc > 0 ? Math.round((m.cacheReadTokens / mc) * 1000) / 10 : 0,
                        avgTokPerSec: m.tpsCount > 0 ? Math.round((m.tpsSum / m.tpsCount) * 10) / 10 : 0,
                        estCostUsd: Math.round(m.estCostUsd * 10000) / 10000,
                        cacheSavedUsd: Math.round(m.cacheSavedUsd * 10000) / 10000
                    };
                })
                .sort((a, b) => (b.inputTokens + b.cacheReadTokens + b.outputTokens) - (a.inputTokens + a.cacheReadTokens + a.outputTokens));

            let burnRateTokPerMin = 0;
            const evs = acc.recentBurnEvents || [];
            if (evs.length >= 2) {
                const newest = evs[evs.length - 1].ts;
                const cutoff = newest - 10 * 60 * 1000;
                const winEvs = evs.filter((e) => e.ts >= cutoff);
                if (winEvs.length >= 2) {
                    const spanMin = Math.max(0.5, (newest - winEvs[0].ts) / 60000);
                    const sumTok = winEvs.reduce((s, e) => s + e.tok, 0);
                    burnRateTokPerMin = Math.round(sumTok / spanMin);
                }
            }

            return {
                ok: true,
                convId,
                updatedAtMs,
                model: activeModel,
                contextLimit,
                compactThresholdPct,
                contextPct,
                tokensToCompact,
                lastTurnTsMs: acc.lastTurn.tsMs || updatedAtMs || 0,
                burnRateTokPerMin,
                last: acc.lastTurn,
                recentTps: acc.recentTps.slice(),
                contextCurve: acc.contextCurve.slice(),
                turns: acc.turns.slice().reverse(),
                topTools,
                touchedFiles,
                recentPrompts: (acc.recentPrompts || []).slice(),
                kvMissReason,
                models,
                breakdown: {
                    cacheReadTokens: acc.lastTurn.cacheReadTokens || 0,
                    freshInputTokens: acc.lastTurn.inputTokens || 0,
                    outputTokens: acc.lastTurn.outputTokens || 0,
                    thinkingTokensEst: acc.lastTurn.thinkingTokensEst || 0,
                    sessionThinkingEst: acc.totalThinkingEst,
                    userPrompts: acc.userPrompts,
                    mediaCount: acc.mediaCount,
                    compactions: acc.compactions,
                    toolErrors: acc.toolErrors
                },
                cost: {
                    estCostUsd: Math.round(acc.estCostUsd * 10000) / 10000,
                    cacheSavedUsd: Math.round(acc.cacheSavedUsd * 10000) / 10000
                },
                session: {
                    turns: acc.totalTurns,
                    inputTokens: acc.totalIn,
                    cacheReadTokens: acc.totalCache,
                    outputTokens: acc.totalOut,
                    toolCalls: acc.totalTools,
                    userPrompts: acc.userPrompts,
                    compactions: acc.compactions,
                    avgCacheHitPct: totalCtx > 0 ? Math.round((acc.totalCache / totalCtx) * 1000) / 10 : 0,
                    avgTokPerSec: acc.tpsCount > 0 ? Math.round((acc.tpsSum / acc.tpsCount) * 10) / 10 : 0
                }
            };
        };

        const __agReadTailAsync = async (filePath, fileSize, maxTail) => {
            if (fileSize <= maxTail) {
                return __agFsp.readFile(filePath, 'utf8');
            }
            const fh = await __agFsp.open(filePath, 'r');
            try {
                const buf = Buffer.alloc(maxTail);
                const rd = await fh.read(buf, 0, maxTail, fileSize - maxTail);
                const text = buf.subarray(0, rd.bytesRead).toString('utf8');
                const nl = text.indexOf('\\n');
                return nl >= 0 ? text.slice(nl + 1) : '';
            } finally {
                await fh.close();
            }
        };

        __agElectron.ipcMain.handle('antigravity-studio:session-stats', async (_ev, opts) => {
            try {
                const brainDir = __agPath.join(__agOs.homedir(), '.gemini', 'antigravity', 'brain');
                try {
                    await __agFsp.access(brainDir);
                } catch {
                    return { ok: false, reason: 'no-brain-dir' };
                }

                const reqId = opts && typeof opts.convId === 'string' ? opts.convId.trim() : '';
                let targetId = '';
                let targetPath = '';

                if (__AG_UUID_RE.test(reqId)) {
                    const cand = __agPath.join(brainDir, reqId, '.system_generated', 'logs', 'transcript.jsonl');
                    try {
                        await __agFsp.access(cand);
                        targetId = reqId;
                        targetPath = cand;
                    } catch {}
                }

                if (!targetPath) {
                    const now = Date.now();
                    if (__agBrainDirCache.scannedAt > 0 && (now - __agBrainDirCache.scannedAt) < 15000) {
                        if (__agBrainDirCache.newest) {
                            targetId = __agBrainDirCache.newest.id;
                            targetPath = __agBrainDirCache.newest.filePath;
                        }
                    } else {
                        const entries = await __agFsp.readdir(brainDir);
                        let best = null;
                        for (let i = 0; i < entries.length; i++) {
                            const id = entries[i];
                            if (!__AG_UUID_RE.test(id)) continue;
                            const fp = __agPath.join(brainDir, id, '.system_generated', 'logs', 'transcript.jsonl');
                            try {
                                const stEntry = await __agFsp.stat(fp);
                                if (!best || stEntry.mtimeMs > best.mtimeMs) {
                                    best = { id, filePath: fp, mtimeMs: stEntry.mtimeMs };
                                }
                            } catch {}
                        }
                        __agBrainDirCache = { scannedAt: now, newest: best };
                        if (best) {
                            targetId = best.id;
                            targetPath = best.filePath;
                        }
                    }
                }

                if (!targetPath) return { ok: false, reason: 'no-transcript' };
                const st = await __agFsp.stat(targetPath);
                if (
                    __agStatsFileCache.filePath === targetPath &&
                    __agStatsFileCache.mtimeMs === st.mtimeMs &&
                    __agStatsFileCache.size === st.size &&
                    __agStatsFileCache.result !== null
                ) {
                    return __agStatsFileCache.result;
                }

                const CHUNK_SIZE = 512 * 1024;
                const MAX_INITIAL_BYTES = 32 * 1024 * 1024;
                const MAX_LINE_CARRY_CHARS = 1024 * 1024;
                let headSig = '';
                let carry = '';
                let droppingOversizedLine = false;
                const decoder = new __AgStringDecoder('utf8');
                let acc;
                let pos = 0;

                const fh = await __agFsp.open(targetPath, 'r');
                try {
                    if (st.size > 0) {
                        const headBuf = Buffer.alloc(Math.min(128, st.size));
                        const hrd = await fh.read(headBuf, 0, headBuf.length, 0);
                        headSig = headBuf.subarray(0, hrd.bytesRead).toString('utf8');
                    }
                    const canResume = (
                        __agStatsFileCache.filePath === targetPath &&
                        __agStatsFileCache.acc !== null &&
                        __agStatsFileCache.offset > 0 &&
                        __agStatsFileCache.headSig === headSig &&
                        st.size >= __agStatsFileCache.offset
                    );
                    acc = canResume ? __agStatsFileCache.acc : __agCreateStatsAcc();
                    pos = canResume ? __agStatsFileCache.offset : (st.size > MAX_INITIAL_BYTES ? (st.size - MAX_INITIAL_BYTES) : 0);
                    let skipFirstPartial = (!canResume && pos > 0);

                    const buf = Buffer.alloc(Math.min(CHUNK_SIZE, Math.max(1, st.size - pos)));
                    while (pos < st.size) {
                        const toRead = Math.min(buf.length, st.size - pos);
                        const rd = await fh.read(buf, 0, toRead, pos);
                        if (!rd || rd.bytesRead <= 0) break;
                        pos += rd.bytesRead;
                        const decoded = decoder.write(buf.subarray(0, rd.bytesRead));
                        const nlPos = decoded.indexOf('\\n');
                        if (droppingOversizedLine) {
                            if (nlPos < 0) continue;
                            droppingOversizedLine = false;
                            carry = '';
                            const rest = decoded.slice(nlPos + 1);
                            const parts = rest.split('\\n');
                            carry = parts.pop() || '';
                            for (let p = 0; p < parts.length; p++) {
                                __agConsumeTranscriptLine(acc, parts[p]);
                            }
                            if (carry.length > MAX_LINE_CARRY_CHARS) {
                                droppingOversizedLine = true;
                                carry = '';
                            }
                            continue;
                        }
                        if (nlPos < 0) {
                            carry += decoded;
                            if (carry.length > MAX_LINE_CARRY_CHARS) {
                                droppingOversizedLine = true;
                                carry = '';
                            }
                            continue;
                        }
                        const textChunk = carry + decoded;
                        const parts = textChunk.split('\\n');
                        carry = parts.pop() || '';
                        let startIdx = 0;
                        if (skipFirstPartial) {
                            startIdx = 1;
                            skipFirstPartial = false;
                        }
                        for (let p = startIdx; p < parts.length; p++) {
                            __agConsumeTranscriptLine(acc, parts[p]);
                        }
                        if (carry.length > MAX_LINE_CARRY_CHARS) {
                            droppingOversizedLine = true;
                            carry = '';
                        }
                    }
                } finally {
                    await fh.close();
                }

                const tailStr = droppingOversizedLine ? '' : (carry + decoder.end());
                const committedOffset = tailStr ? Math.max(0, pos - Buffer.byteLength(tailStr, 'utf8')) : pos;
                let snapshotAcc = acc;
                if (tailStr && tailStr.trim().endsWith('}')) {
                    snapshotAcc = Object.assign({}, acc, {
                        recentTps: acc.recentTps.slice(),
                        contextCurve: acc.contextCurve.slice(),
                        turns: acc.turns.slice(),
                        toolCounts: Object.assign(Object.create(null), acc.toolCounts),
                        fileCounts: Object.assign(Object.create(null), acc.fileCounts || {}),
                        recentPrompts: (acc.recentPrompts || []).slice(),
                        byModel: Object.assign(Object.create(null), acc.byModel),
                        recentBurnEvents: acc.recentBurnEvents.slice()
                    });
                    __agConsumeTranscriptLine(snapshotAcc, tailStr);
                }

                const result = __agFinalizeStatsAcc(snapshotAcc, targetId, st.mtimeMs);
                __agStatsFileCache = {
                    filePath: targetPath,
                    mtimeMs: st.mtimeMs,
                    size: st.size,
                    offset: committedOffset,
                    headSig,
                    acc,
                    result
                };
                return result;
            } catch (err) {
                return { ok: false, error: (err && err.message) || 'Read error' };
            }
        });

        let __agHeatmapCache = { scannedAt: 0, payload: null };
        __agElectron.ipcMain.handle('antigravity-studio:activity-heatmap', async () => {
            try {
                const now = Date.now();
                if (__agHeatmapCache.payload && (now - __agHeatmapCache.scannedAt) < 60000) {
                    return __agHeatmapCache.payload;
                }
                const brainDir = __agPath.join(__agOs.homedir(), '.gemini', 'antigravity', 'brain');
                try {
                    await __agFsp.access(brainDir);
                } catch {
                    return { ok: false, reason: 'no-brain-dir' };
                }

                const toDayKey = (ms) => {
                    const d = new Date(ms);
                    const y = d.getFullYear();
                    const m = String(d.getMonth() + 1).padStart(2, '0');
                    const day = String(d.getDate()).padStart(2, '0');
                    return y + '-' + m + '-' + day;
                };

                const dayOrder = [];
                const dayMap = Object.create(null);
                const todayBase = new Date();
                todayBase.setHours(12, 0, 0, 0);
                for (let offset = 29; offset >= 0; offset--) {
                    const key = toDayKey(todayBase.getTime() - offset * 86400000);
                    dayOrder.push(key);
                    dayMap[key] = { date: key, turns: 0, outputTokens: 0, cacheReadTokens: 0, inputTokens: 0, sessions: 0 };
                }

                const cutoffMs = now - 35 * 86400000;
                const entries = await __agFsp.readdir(brainDir);
                const candidates = [];
                for (let i = 0; i < entries.length; i++) {
                    const id = entries[i];
                    if (!__AG_UUID_RE.test(id)) continue;
                    const fp = __agPath.join(brainDir, id, '.system_generated', 'logs', 'transcript.jsonl');
                    try {
                        const st = await __agFsp.stat(fp);
                        if (st.mtimeMs >= cutoffMs) {
                            candidates.push({ id, fp, mtimeMs: st.mtimeMs, size: st.size });
                        }
                    } catch {}
                }
                candidates.sort((a, b) => b.mtimeMs - a.mtimeMs);
                const maxFiles = Math.min(candidates.length, 120);
                const maxTail = 512 * 1024;
                let totalSessions = 0;
                const hmByModel = Object.create(null);
                const recentSessions = [];

                for (let f = 0; f < maxFiles; f++) {
                    const c = candidates[f];
                    let text = '';
                    try {
                        text = await __agReadTailAsync(c.fp, c.size, maxTail);
                    } catch { continue; }

                    const touchedDays = Object.create(null);
                    let sessTurns = 0;
                    let sessPeakCtx = 0;
                    let sessIn = 0;
                    let sessCache = 0;
                    let sessOut = 0;
                    let sessModel = '';
                    const lines = text.split(/\\r?\\n/);
                    for (let j = 0; j < lines.length; j++) {
                        const raw = lines[j].trim();
                        if (!raw || raw[0] !== '{' || !raw.includes('PLANNER_RESPONSE')) continue;
                        let obj;
                        try { obj = JSON.parse(raw); } catch { continue; }
                        if (obj.type !== 'PLANNER_RESPONSE') continue;
                        const ts = obj.created_at ? Date.parse(obj.created_at) : c.mtimeMs;
                        if (!ts || !Number.isFinite(ts)) continue;
                        const dk = toDayKey(ts);
                        const bucket = dayMap[dk];
                        if (!bucket) continue;
                        const inT = Number(obj.input_tokens) || 0;
                        const caT = Number(obj.cache_read_tokens) || 0;
                        const outT = Number(obj.output_tokens) || 0;
                        const mdl = typeof obj.model === 'string' && obj.model.trim() ? obj.model.trim() : 'antigravity';
                        const pr = __agEstimateCost(mdl, inT, caT, outT);
                        bucket.turns += 1;
                        bucket.inputTokens += inT;
                        bucket.cacheReadTokens += caT;
                        bucket.outputTokens += outT;
                        bucket.estCostUsd = (bucket.estCostUsd || 0) + pr.cost;
                        bucket.cacheSavedUsd = (bucket.cacheSavedUsd || 0) + pr.saved;
                        touchedDays[dk] = 1;

                        sessTurns++;
                        sessIn += inT;
                        sessCache += caT;
                        sessOut += outT;
                        if (inT + caT > sessPeakCtx) sessPeakCtx = inT + caT;
                        sessModel = mdl;

                        if (!hmByModel[mdl]) {
                            hmByModel[mdl] = { model: mdl, turns: 0, inputTokens: 0, cacheReadTokens: 0, outputTokens: 0, estCostUsd: 0, cacheSavedUsd: 0 };
                        }
                        hmByModel[mdl].turns++;
                        hmByModel[mdl].inputTokens += inT;
                        hmByModel[mdl].cacheReadTokens += caT;
                        hmByModel[mdl].outputTokens += outT;
                        hmByModel[mdl].estCostUsd += pr.cost;
                        hmByModel[mdl].cacheSavedUsd += pr.saved;
                    }
                    const touchedKeys = Object.keys(touchedDays);
                    if (touchedKeys.length > 0) {
                        totalSessions += 1;
                        for (let k = 0; k < touchedKeys.length; k++) {
                            dayMap[touchedKeys[k]].sessions += 1;
                        }
                        if (recentSessions.length < 8) {
                            const sCtx = sessIn + sessCache;
                            recentSessions.push({
                                convId: c.id,
                                updatedAtMs: c.mtimeMs,
                                model: sessModel || 'antigravity',
                                turns: sessTurns,
                                peakContextTokens: sessPeakCtx,
                                outputTokens: sessOut,
                                cacheHitPct: sCtx > 0 ? Math.round((sessCache / sCtx) * 1000) / 10 : 0
                            });
                        }
                    }
                }

                let activeDays = 0;
                let totalTurns = 0;
                let totalIn = 0;
                let totalCache = 0;
                let totalOut = 0;
                let maxTurns = 0;
                let totalCostUsd = 0;
                let totalSavedUsd = 0;
                const days = dayOrder.map((dk) => {
                    const b = dayMap[dk];
                    if (b.turns > 0) activeDays++;
                    if (b.turns > maxTurns) maxTurns = b.turns;
                    totalTurns += b.turns;
                    totalIn += b.inputTokens;
                    totalCache += b.cacheReadTokens;
                    totalOut += b.outputTokens;
                    totalCostUsd += b.estCostUsd || 0;
                    totalSavedUsd += b.cacheSavedUsd || 0;
                    b.estCostUsd = Math.round((b.estCostUsd || 0) * 10000) / 10000;
                    return b;
                });

                const todayBucket = days[days.length - 1] || { turns: 0, inputTokens: 0, cacheReadTokens: 0, outputTokens: 0 };
                let week7Tokens = 0;
                for (let wi = Math.max(0, days.length - 7); wi < days.length; wi++) {
                    week7Tokens += (days[wi].inputTokens || 0) + (days[wi].cacheReadTokens || 0) + (days[wi].outputTokens || 0);
                }

                let streakDays = 0;
                for (let idx = days.length - 1; idx >= 0; idx--) {
                    if (days[idx].turns > 0) streakDays++;
                    else if (idx < days.length - 1) break;
                }

                const byModel = Object.keys(hmByModel)
                    .map((k) => {
                        const m = hmByModel[k];
                        const mc = m.inputTokens + m.cacheReadTokens;
                        return {
                            model: m.model,
                            turns: m.turns,
                            inputTokens: m.inputTokens,
                            cacheReadTokens: m.cacheReadTokens,
                            outputTokens: m.outputTokens,
                            cacheHitPct: mc > 0 ? Math.round((m.cacheReadTokens / mc) * 1000) / 10 : 0,
                            estCostUsd: Math.round(m.estCostUsd * 10000) / 10000,
                            cacheSavedUsd: Math.round(m.cacheSavedUsd * 10000) / 10000
                        };
                    })
                    .sort((a, b) => (b.inputTokens + b.cacheReadTokens + b.outputTokens) - (a.inputTokens + a.cacheReadTokens + a.outputTokens))
                    .slice(0, 8);

                const totalCtx = totalIn + totalCache;
                const payload = {
                    ok: true,
                    days,
                    byModel,
                    recentSessions,
                    summary: {
                        activeDays,
                        streakDays,
                        maxTurns,
                        sessionsCount: totalSessions,
                        totalTurns,
                        totalInputTokens: totalIn,
                        totalOutputTokens: totalOut,
                        totalCacheReadTokens: totalCache,
                        todayTurns: todayBucket.turns || 0,
                        todayTokens: (todayBucket.inputTokens || 0) + (todayBucket.cacheReadTokens || 0) + (todayBucket.outputTokens || 0),
                        week7Tokens,
                        estTotalCostUsd: Math.round(totalCostUsd * 100) / 100,
                        estCacheSavedUsd: Math.round(totalSavedUsd * 100) / 100,
                        avgCacheHitPct: totalCtx > 0 ? Math.round((totalCache / totalCtx) * 1000) / 10 : 0
                    }
                };
                __agHeatmapCache = { scannedAt: now, payload };
                return payload;
            } catch (err) {
                return { ok: false, error: (err && err.message) || 'Heatmap error' };
            }
        });

        let __agSearchCache = { key: '', at: 0, payload: null };
        __agElectron.ipcMain.handle('antigravity-studio:search-transcripts', async (_ev, opts) => {
            try {
                const rawQuery = opts && typeof opts.query === 'string' ? opts.query.trim().slice(0, 120) : '';
                const maxResults = Math.max(1, Math.min(40, Number(opts && opts.limit) || 24));
                if (rawQuery.length < 2) return { ok: true, query: rawQuery, results: [] };
                const qLow = rawQuery.toLowerCase();
                const now = Date.now();
                const cacheKey = qLow + '|' + maxResults;
                if (__agSearchCache.payload && __agSearchCache.key === cacheKey && (now - __agSearchCache.at) < 15000) {
                    return __agSearchCache.payload;
                }
                const brainDir = __agPath.join(__agOs.homedir(), '.gemini', 'antigravity', 'brain');
                try { await __agFsp.access(brainDir); } catch { return { ok: true, query: rawQuery, results: [] }; }

                const entries = await __agFsp.readdir(brainDir);
                const files = [];
                for (let i = 0; i < entries.length; i++) {
                    const id = entries[i];
                    if (!__AG_UUID_RE.test(id)) continue;
                    const fp = __agPath.join(brainDir, id, '.system_generated', 'logs', 'transcript.jsonl');
                    try {
                        const st = await __agFsp.stat(fp);
                        if (st.size > 0) files.push({ id, fp, mtimeMs: st.mtimeMs, size: st.size });
                    } catch {}
                }
                files.sort((a, b) => b.mtimeMs - a.mtimeMs);

                const results = [];
                const maxScan = Math.min(files.length, 80);
                const maxTail = 512 * 1024;
                for (let f = 0; f < maxScan && results.length < maxResults; f++) {
                    const item = files[f];
                    let text = '';
                    try { text = await __agReadTailAsync(item.fp, item.size, maxTail); } catch { continue; }
                    if (!text || !text.toLowerCase().includes(qLow)) continue;

                    const lines = text.split(/\\r?\\n/);
                    let sessionTitle = '';
                    let bestMatch = null;
                    let matchCount = 0;
                    for (let j = 0; j < lines.length; j++) {
                        const raw = lines[j].trim();
                        if (!raw || raw[0] !== '{') continue;
                        const isUser = raw.includes('"USER_INPUT"');
                        const isPlanner = !isUser && raw.includes('"PLANNER_RESPONSE"');
                        if (!isUser && !isPlanner) continue;
                        let obj;
                        try { obj = JSON.parse(raw); } catch { continue; }
                        const extracted = isUser
                            ? __agExtractTextPreview(obj.text || obj.content || obj.prompt || obj.parts || obj.message)
                            : __agExtractTextPreview(obj.response || obj.text || obj.content || obj.output || obj.thinking);
                        if (!extracted) continue;
                        if (isUser && !sessionTitle) sessionTitle = extracted.slice(0, 88);
                        const idx = extracted.toLowerCase().indexOf(qLow);
                        if (idx >= 0) {
                            matchCount++;
                            if (!bestMatch || (isUser && bestMatch.role !== 'user')) {
                                const start = Math.max(0, idx - 54);
                                const end = Math.min(extracted.length, idx + rawQuery.length + 96);
                                const prefix = start > 0 ? '…' : '';
                                const suffix = end < extracted.length ? '…' : '';
                                bestMatch = {
                                    role: isUser ? 'user' : 'agent',
                                    snippet: prefix + extracted.slice(start, end).trim() + suffix
                                };
                            }
                        }
                    }
                    if (bestMatch) {
                        results.push({
                            convId: item.id,
                            title: sessionTitle || ('#' + item.id.slice(0, 8)),
                            updatedAtMs: item.mtimeMs,
                            role: bestMatch.role,
                            snippet: bestMatch.snippet,
                            matchCount
                        });
                    }
                }

                const payload = { ok: true, query: rawQuery, scanned: maxScan, results };
                __agSearchCache = { key: cacheKey, at: now, payload };
                return payload;
            } catch (err) {
                return { ok: false, error: (err && err.message) || 'Search error', results: [] };
            }
        });
    } catch (err) {
        console.error('[antigravity-studio] IPC init error:', err);
    }
}
${END_UPDATER_IPC_MARKER}
`;
}

function resolveAppPaths() {
    if (isMac) {
        const candidates = [
            process.env.AG_APP_BUNDLE,
            '/Applications/Antigravity.app',
            '/Applications/Antigravity IDE.app',
            path.join(os.homedir(), 'Applications', 'Antigravity.app'),
            path.join(os.homedir(), 'Applications', 'Antigravity IDE.app')
        ].filter(Boolean);
        const appBundle = candidates.find((p) => fs.existsSync(p)) || '/Applications/Antigravity.app';
        const resourcesDir = path.join(appBundle, 'Contents', 'Resources');
        return { appBundle, resourcesDir, asarPath: path.join(resourcesDir, 'app.asar'), bakPath: path.join(resourcesDir, 'app.asar.bak') };
    }

    if (isLinux) {
        const home = os.homedir();
        const candidates = [
            process.env.AG_APP_DIR,
            process.env.AG_APP_BUNDLE,
            '/usr/share/antigravity',
            '/usr/share/antigravity-ide',
            '/opt/antigravity',
            '/opt/Antigravity',
            '/opt/google/antigravity',
            '/usr/lib/antigravity',
            '/usr/local/lib/antigravity',
            path.join(home, '.local', 'share', 'antigravity'),
            path.join(home, '.local', 'share', 'Antigravity'),
            path.join(home, 'Applications', 'antigravity'),
            path.join(home, 'Applications', 'Antigravity')
        ].filter(Boolean);
        const appDir = candidates.find((d) => fs.existsSync(path.join(d, 'resources', 'app.asar'))) || '/usr/share/antigravity';
        const resourcesDir = path.join(appDir, 'resources');
        return { appBundle: appDir, resourcesDir, asarPath: path.join(resourcesDir, 'app.asar'), bakPath: path.join(resourcesDir, 'app.asar.bak') };
    }

    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    const candidates = [
        process.env.AG_APP_DIR,
        path.join(localAppData, 'Programs', 'Antigravity'),
        path.join(localAppData, 'Programs', 'antigravity')
    ].filter(Boolean);
    const appDir = candidates.find((d) => fs.existsSync(path.join(d, 'resources', 'app.asar'))) || path.join(localAppData, 'Programs', 'Antigravity');
    const resourcesDir = path.join(appDir, 'resources');
    return { appBundle: appDir, resourcesDir, asarPath: path.join(resourcesDir, 'app.asar'), bakPath: path.join(resourcesDir, 'app.asar.bak') };
}

function resolveWinSysBin(exeName) {
    const sysRoot = process.env.SystemRoot || 'C:\\Windows';
    const full = path.join(sysRoot, 'System32', exeName);
    return fs.existsSync(full) ? full : exeName;
}

function resolveUnixBinaryPattern(appBundle) {
    if (isMac) return path.join(appBundle, 'Contents', 'MacOS', 'Antigravity');
    for (const binName of ['antigravity', 'Antigravity']) {
        const cand = path.join(appBundle, binName);
        if (fs.existsSync(cand)) return cand;
    }
    return path.join(appBundle, 'antigravity');
}

function findAntigravityUnixPids(appBundle) {
    try {
        const pattern = resolveUnixBinaryPattern(appBundle);
        const out = execFileSync('pgrep', ['-f', pattern], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore']
        });
        const selfPid = process.pid;
        const parentPid = process.ppid;
        return out
            .split(/\s+/)
            .map((s) => parseInt(s, 10))
            .filter((pid) => Number.isFinite(pid) && pid > 1 && pid !== selfPid && pid !== parentPid);
    } catch {
        return [];
    }
}

function isAntigravityRunning(appBundle) {
    try {
        if (isWin) {
            const tasklistBin = resolveWinSysBin('tasklist.exe');
            const out = execFileSync(tasklistBin, ['/FI', 'IMAGENAME eq Antigravity.exe', '/NH'], {
                encoding: 'utf8',
                windowsHide: true,
                stdio: ['ignore', 'pipe', 'ignore']
            });
            return /Antigravity\.exe/i.test(out);
        }
        return findAntigravityUnixPids(appBundle).length > 0;
    } catch {
        return false;
    }
}

function sleepMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function stopAntigravity(appBundle, { timeoutMs = 12000 } = {}) {
    if (!isAntigravityRunning(appBundle)) {
        return { stopped: true, wasRunning: false };
    }

    console.log('[patcher] Closing Antigravity gracefully...');
    const tryExec = (cmd, args) => {
        try {
            execFileSync(cmd, args, { windowsHide: true, stdio: 'ignore' });
        } catch {}
    };
    const taskkillBin = isWin ? resolveWinSysBin('taskkill.exe') : 'taskkill';

    if (isWin) {
        tryExec(taskkillBin, ['/IM', 'Antigravity.exe']);
    } else if (isMac) {
        tryExec('osascript', ['-e', 'tell application "Antigravity" to quit']);
    } else {
        for (const pid of findAntigravityUnixPids(appBundle)) {
            try { process.kill(pid, 'SIGTERM'); } catch {}
        }
    }

    const halfDeadline = Date.now() + Math.min(4000, Math.floor(timeoutMs / 2));
    while (Date.now() < halfDeadline) {
        if (!isAntigravityRunning(appBundle)) {
            await sleepMs(600);
            return { stopped: true, wasRunning: true };
        }
        await sleepMs(250);
    }

    // Never pass /T on Windows — /T kills child process trees, which would terminate update.cjs/patcher.cjs
    if (isAntigravityRunning(appBundle)) {
        console.log('[patcher] Closing remaining Antigravity background/tray processes...');
        if (isWin) {
            tryExec(taskkillBin, ['/IM', 'Antigravity.exe', '/F']);
        } else {
            for (const pid of findAntigravityUnixPids(appBundle)) {
                try { process.kill(pid, 'SIGKILL'); } catch {}
            }
        }
    }

    const finalDeadline = Date.now() + Math.max(3000, timeoutMs - 4000);
    while (Date.now() < finalDeadline) {
        if (!isAntigravityRunning(appBundle)) {
            await sleepMs(600);
            return { stopped: true, wasRunning: true };
        }
        await sleepMs(250);
    }

    return { stopped: !isAntigravityRunning(appBundle), wasRunning: true };
}

function resolveLaunchCommand(appBundle) {
    if (isMac) {
        if (!fs.existsSync(appBundle)) {
            throw new Error(`Antigravity app bundle not found: ${appBundle}`);
        }
        return { cmd: 'open', args: ['-a', appBundle] };
    }

    if (isWin) {
        const exe = path.join(appBundle, 'Antigravity.exe');
        if (!fs.existsSync(exe)) {
            throw new Error(`Antigravity.exe not found: ${exe}`);
        }
        return { cmd: exe, args: [] };
    }

    const candidates = [
        path.join(appBundle, 'antigravity'),
        path.join(appBundle, 'Antigravity'),
        path.join(appBundle, 'antigravity-ide')
    ];
    const bin = candidates.find((p) => fs.existsSync(p));
    if (!bin) {
        throw new Error(`Antigravity binary not found in: ${appBundle}`);
    }
    return { cmd: bin, args: [] };
}

function launchAntigravityDetached(appBundle) {
    const { cmd, args } = resolveLaunchCommand(appBundle);
    return new Promise((resolve, reject) => {
        const child = spawn(cmd, args, {
            detached: true,
            stdio: 'ignore',
            windowsHide: false
        });
        child.once('error', (err) => reject(err));
        child.once('spawn', () => {
            child.unref();
            resolve(cmd);
        });
    });
}

function syncWindowsShortcuts(mode, appBundle) {
    if (!isWin) return { updated: [] };
    const vbsPath = path.join(ROOT, 'launch.vbs');
    const agExe = path.join(appBundle, 'Antigravity.exe');
    if (mode === 'hook' && !fs.existsSync(vbsPath)) {
        return { updated: [] };
    }
    if (!fs.existsSync(agExe)) {
        return { updated: [] };
    }

    const psScript = [
        '$ErrorActionPreference = "SilentlyContinue"',
        '$mode = $env:AG_SH_MODE',
        '$agExe = $env:AG_SH_EXE',
        '$vbs = $env:AG_SH_VBS',
        '$root = $env:AG_SH_ROOT',
        '$appDir = $env:AG_SH_APPDIR',
        '$wsh = New-Object -ComObject WScript.Shell',
        '$desktop = [Environment]::GetFolderPath("Desktop")',
        '$candidates = New-Object System.Collections.Generic.List[string]',
        'foreach ($dir in @("$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs", "$env:ProgramData\\Microsoft\\Windows\\Start Menu\\Programs")) {',
        '  if ($dir -and (Test-Path -LiteralPath $dir)) {',
        '    Get-ChildItem -LiteralPath $dir -Filter "*Antigravity*.lnk" -Recurse | ForEach-Object { $candidates.Add($_.FullName) }',
        '  }',
        '}',
        'foreach ($dir in @($desktop, "$env:APPDATA\\Microsoft\\Internet Explorer\\Quick Launch\\User Pinned\\TaskBar")) {',
        '  if ($dir -and (Test-Path -LiteralPath $dir)) {',
        '    Get-ChildItem -LiteralPath $dir -Filter "*Antigravity*.lnk" | ForEach-Object { $candidates.Add($_.FullName) }',
        '  }',
        '}',
        '$updated = @()',
        'foreach ($lnk in ($candidates | Select-Object -Unique)) {',
        '  try {',
        '    $sc = $wsh.CreateShortcut($lnk)',
        '    $tp = [string]$sc.TargetPath',
        '    $ar = [string]$sc.Arguments',
        '    $isAgExe = ($tp -ieq $agExe) -or ($tp -match "Antigravity\\.exe$")',
        '    $isOurVbs = ($tp -match "wscript\\.exe$") -and ($ar -like "*launch.vbs*")',
        '    if ($mode -eq "hook" -and ($isAgExe -or $isOurVbs)) {',
        '      $wantArgs = "`"$vbs`""',
        '      if (($tp -notmatch "wscript\\.exe$") -or ($ar -ne $wantArgs) -or ($sc.WorkingDirectory -ne $root)) {',
        '        $sc.TargetPath = "$env:SystemRoot\\System32\\wscript.exe"',
        '        $sc.Arguments = $wantArgs',
        '        $sc.WorkingDirectory = $root',
        '        $sc.IconLocation = "$agExe,0"',
        '        $sc.Save()',
        '        $updated += $lnk',
        '      }',
        '    } elseif ($mode -eq "restore" -and $isOurVbs) {',
        '      $sc.TargetPath = $agExe',
        '      $sc.Arguments = ""',
        '      $sc.WorkingDirectory = $appDir',
        '      $sc.IconLocation = "$agExe,0"',
        '      $sc.Save()',
        '      $updated += $lnk',
        '    }',
        '  } catch {}',
        '}',
        'Write-Output (ConvertTo-Json @{ updated = $updated } -Compress)'
    ].join('\n');

    try {
        const out = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], {
            encoding: 'utf8',
            windowsHide: true,
            env: Object.assign({}, process.env, {
                AG_SH_MODE: mode,
                AG_SH_EXE: agExe,
                AG_SH_VBS: vbsPath,
                AG_SH_ROOT: ROOT,
                AG_SH_APPDIR: appBundle
            }),
            stdio: ['ignore', 'pipe', 'ignore']
        }).trim();
        const jsonLine = out.split(/\r?\n/).reverse().find((l) => l.trim().startsWith('{'));
        if (jsonLine) {
            const parsed = JSON.parse(jsonLine);
            const list = Array.isArray(parsed.updated) ? parsed.updated : (parsed.updated ? [parsed.updated] : []);
            return { updated: list };
        }
    } catch {}
    return { updated: [] };
}

function readAsarPkgVersion(archivePath) {
    try {
        const raw = asar.extractFile(archivePath, 'package.json').toString('utf8');
        const pkg = JSON.parse(raw);
        return typeof pkg.version === 'string' ? pkg.version : null;
    } catch {
        return null;
    }
}

function isAsarPatched(archivePath) {
    try {
        const buf = fs.readFileSync(archivePath);
        return (
            buf.includes(BEGIN_INJECT_MARKER) ||
            buf.includes('// BEGIN ANTIGRAVITY RU LOCALIZATION') ||
            buf.includes('// BEGIN ANTIGRAVITY TRANSLATION INJECTION') ||
            buf.includes('ANTIGRAVITY CONTEXT MENU LOCALIZATION PATCH')
        );
    } catch {
        return false;
    }
}

function detectUnpackedDirs(archivePath) {
    try {
        if (!archivePath || !fs.existsSync(archivePath)) return [];
        const hdr = asar.getRawHeader(archivePath).header;
        const dirs = new Set();
        const walk = (node, pref) => {
            if (!node) return;
            if (node.files) {
                if (node.unpacked && pref) {
                    dirs.add(pref);
                    return;
                }
                for (const [k, v] of Object.entries(node.files)) {
                    walk(v, pref ? `${pref}/${k}` : k);
                }
            } else if (node.unpacked && pref) {
                const parts = pref.split('/');
                if (parts.length >= 2 && parts[0] === 'node_modules') {
                    dirs.add(parts[1].startsWith('@') && parts.length >= 3 ? parts.slice(0, 3).join('/') : parts.slice(0, 2).join('/'));
                } else if (parts.length >= 2) {
                    dirs.add(parts.slice(0, -1).join('/'));
                }
            }
        };
        walk(hdr, '');
        return Array.from(dirs).sort();
    } catch {
        return [];
    }
}

function extractAsarWithUnpacked(sourceAsar, liveUnpackedDir, destDir) {
    const expectedUnpacked = `${sourceAsar}.unpacked`;
    if (fs.existsSync(expectedUnpacked) || !liveUnpackedDir || !fs.existsSync(liveUnpackedDir)) {
        asar.extractAll(sourceAsar, destDir);
        return;
    }

    const stageDir = path.join(os.tmpdir(), `antigravity-studio-src-${process.pid}-${Date.now()}`);
    const stagedAsar = path.join(stageDir, 'app.asar');
    const stagedUnpacked = `${stagedAsar}.unpacked`;
    let usedLink = false;

    try {
        fs.mkdirSync(stageDir, { recursive: true });
        fs.copyFileSync(sourceAsar, stagedAsar);
        try {
            fs.symlinkSync(path.resolve(liveUnpackedDir), stagedUnpacked, isWin ? 'junction' : 'dir');
            usedLink = true;
        } catch {
            fs.cpSync(liveUnpackedDir, stagedUnpacked, { recursive: true });
        }
        asar.extractAll(stagedAsar, destDir);
    } finally {
        if (usedLink) {
            try {
                fs.lstatSync(stagedUnpacked);
                try {
                    fs.unlinkSync(stagedUnpacked);
                } catch {
                    fs.rmdirSync(stagedUnpacked);
                }
            } catch {}
        }
        if (fs.existsSync(stageDir)) {
            fs.rmSync(stageDir, { recursive: true, force: true });
        }
    }
}

function syncSleepMs(ms) {
    try {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
    } catch {
        const waitUntil = Date.now() + ms;
        while (Date.now() < waitUntil) { /* fallback settle */ }
    }
}

function atomicReplaceFile(srcPath, dstPath) {
    const stagePath = `${dstPath}.staging.${process.pid}.${Date.now()}`;
    fs.copyFileSync(srcPath, stagePath);
    let lastErr = null;
    for (let attempt = 0; attempt < 24; attempt++) {
        try {
            fs.renameSync(stagePath, dstPath);
            return;
        } catch (err) {
            lastErr = err;
            if ((err && (err.code === 'EBUSY' || err.code === 'EPERM' || err.code === 'EACCES')) && attempt < 23) {
                syncSleepMs(250);
                continue;
            }
            break;
        }
    }
    try { fs.unlinkSync(stagePath); } catch {}
    throw lastErr;
}

function fileSha256(filePath) {
    return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function readPatchState() {
    try {
        if (fs.existsSync(PATCH_STATE_FILE)) {
            return JSON.parse(fs.readFileSync(PATCH_STATE_FILE, 'utf8'));
        }
    } catch {}
    return null;
}

function writePatchState(state) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
    const tmp = `${PATCH_STATE_FILE}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2) + '\n', 'utf8');
    try {
        atomicReplaceFile(tmp, PATCH_STATE_FILE);
    } finally {
        if (fs.existsSync(tmp)) {
            try { fs.unlinkSync(tmp); } catch {}
        }
    }
}

function getEmbeddedBundleHash(archivePath) {
    try {
        const preloadBuf = asar.extractFile(archivePath, 'dist/preload.js').toString('utf8');
        const m = preloadBuf.match(/\/\/ STUDIO-BUNDLE-SHA256:\s*([a-f0-9]{64})/);
        return m ? m[1] : null;
    } catch {
        return null;
    }
}

function patchExtractedFiles(tempDir, bundleCode, bundleSha256) {
    const validatedFiles = [];

    // 1. dist/preload.js — inject Antigravity Studio bundle + allowlisted bridges
    const preloadPath = path.join(tempDir, 'dist', 'preload.js');
    if (fs.existsSync(preloadPath)) {
        let code = fs.readFileSync(preloadPath, 'utf8');
        if (code.includes(BEGIN_INJECT_MARKER)) {
            code = code.slice(0, code.indexOf(BEGIN_INJECT_MARKER)).trimEnd();
        }

        const injection = `
${BEGIN_INJECT_MARKER}
// STUDIO-BUNDLE-SHA256: ${bundleSha256 || 'unknown'}
if (!window.__antigravity_studio_initialized) {
    window.__antigravity_studio_initialized = true;
    try {
        const __AG_STUDIO_STORAGE_KEYS = [
            'antigravity_studio_ui_lang',
            'antigravity_studio_settings_v1',
            'antigravity_studio_wallpaper_v1',
            'antigravity_studio_bookmarks_v1',
            'antigravity_studio_custom_css_v1',
            'antigravity_studio_snippets_v1',
            'antigravity_studio_scratchpad_v1',
            'antigravity_studio_queue_v1'
        ];
        const __agIpc = (typeof electron_1 !== 'undefined' && electron_1 && electron_1.ipcRenderer)
            ? electron_1.ipcRenderer
            : null;
        if (__agIpc) {
            window.__antigravity_studio_storage = {
                getItemSync: (key) => {
                    if (!__AG_STUDIO_STORAGE_KEYS.includes(key)) return null;
                    try {
                        const all = __agIpc.sendSync('storage:get-items-sync');
                        return (all && Object.prototype.hasOwnProperty.call(all, key) && all[key] != null) ? String(all[key]) : null;
                    } catch { return null; }
                },
                setItem: (key, val) => {
                    if (!__AG_STUDIO_STORAGE_KEYS.includes(key)) return false;
                    try {
                        const changes = {};
                        changes[key] = String(val);
                        const p = __agIpc.invoke('storage:update-items', changes);
                        if (p && typeof p.catch === 'function') p.catch(() => {});
                        return true;
                    } catch { return false; }
                }
            };
            window.__antigravity_studio_updater = {
                check: (opts) => __agIpc.invoke('antigravity-studio:check-update', { force: Boolean(opts && opts.force) }),
                install: (tag) => __agIpc.invoke('antigravity-studio:install-update', { tag: typeof tag === 'string' ? tag : '' }),
                status: () => __agIpc.invoke('antigravity-studio:update-status'),
                openRelease: (url) => __agIpc.invoke('antigravity-studio:open-release', { url: typeof url === 'string' ? url : '' })
            };
            window.__antigravity_studio_stats = {
                read: (convId) => __agIpc.invoke('antigravity-studio:session-stats', { convId: typeof convId === 'string' ? convId : '' }),
                heatmap: () => __agIpc.invoke('antigravity-studio:activity-heatmap'),
                search: (query, opts) => __agIpc.invoke('antigravity-studio:search-transcripts', {
                    query: typeof query === 'string' ? query : '',
                    limit: opts && typeof opts.limit === 'number' ? opts.limit : 24
                })
            };
        }
        const __agWebFrame = (typeof electron_1 !== 'undefined' && electron_1 && electron_1.webFrame)
            ? electron_1.webFrame
            : null;
        if (__agWebFrame && typeof __agWebFrame.clearCache === 'function') {
            window.__antigravity_studio_memory = {
                clearCache: () => {
                    try { __agWebFrame.clearCache(); return true; } catch { return false; }
                }
            };
        }
${bundleCode}
    } catch (e) {
        console.error('[antigravity-studio] Runtime error:', e);
    }
}
${END_INJECT_MARKER}
`;
        fs.writeFileSync(preloadPath, code + '\n' + injection, 'utf8');
        validatedFiles.push(preloadPath);
    }

    // 2. dist/utils.js — inject Antigravity Studio into plugin:// subframes (syncs themes & settings)
    const utilsPath = path.join(tempDir, 'dist', 'utils.js');
    if (fs.existsSync(utilsPath)) {
        let code = fs.readFileSync(utilsPath, 'utf8');
        code = code.replace(/\s*\/\/ BEGIN ANTIGRAVITY STUDIO SUBFRAME PATCH[\s\S]*?\/\/ END ANTIGRAVITY STUDIO SUBFRAME PATCH\s*/g, '\n    ');
        if (code.includes('const hubContents = getHubWebContents(win);')) {
            code = code.replace(
                /void\s+win\.loadURL\(url\);/,
                `// BEGIN ANTIGRAVITY STUDIO SUBFRAME PATCH
    const injectStudioSubframe = (_ev, isMainFrame, frameProcessId, frameRoutingId) => {
        if (isMainFrame) return;
        try {
            const frame = electron_1.webFrameMain?.fromId?.(frameProcessId, frameRoutingId);
            if (!frame || frame.isDestroyed?.()) return;
            const fUrl = frame.url || '';
            if (!fUrl.startsWith('plugin://')) return;
            if (!global.__antigravity_studio_subframe_code) {
                const __agFs = require('fs');
                const __agPath = require('path');
                const pCode = __agFs.readFileSync(__agPath.join(__dirname, 'preload.js'), 'utf8');
                const idx = pCode.indexOf('${BEGIN_INJECT_MARKER}');
                if (idx !== -1) global.__antigravity_studio_subframe_code = pCode.slice(idx);
            }
            if (global.__antigravity_studio_subframe_code) {
                void frame.executeJavaScript(global.__antigravity_studio_subframe_code).catch(() => {});
            }
        } catch {}
    };
    hubContents.on('did-frame-finish-load', injectStudioSubframe);
    win.on('closed', () => { hubContents.off?.('did-frame-finish-load', injectStudioSubframe); });
    // END ANTIGRAVITY STUDIO SUBFRAME PATCH
    void win.loadURL(url);`
            );
        }
        fs.writeFileSync(utilsPath, code, 'utf8');
        validatedFiles.push(utilsPath);
    }

    // 3. dist/ipcHandlers.js — register allowlisted telemetry & updater IPC handlers only
    const ipcPath = path.join(tempDir, 'dist', 'ipcHandlers.js');
    if (fs.existsSync(ipcPath)) {
        let code = fs.readFileSync(ipcPath, 'utf8');
        code = code.replace(/\s*\/\/ BEGIN ANTIGRAVITY STUDIO IPC[\s\S]*?\/\/ END ANTIGRAVITY STUDIO IPC\s*/g, '\n');
        let localPkgVer = '0.0.0';
        try {
            const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
            if (p && typeof p.version === 'string') localPkgVer = p.version.trim();
        } catch {}
        code = code + '\n' + buildUpdaterIpcBlock(localPkgVer, ROOT, process.execPath);
        fs.writeFileSync(ipcPath, code, 'utf8');
        validatedFiles.push(ipcPath);
    }

    // Validate syntax of EVERY modified file in memory before repacking
    for (const file of validatedFiles) {
        const content = fs.readFileSync(file, 'utf8');
        new vm.Script(content, { filename: path.relative(tempDir, file) });
    }
    return validatedFiles.length;
}

function resignMacAppPreserveEntitlements(appBundle) {
    if (!isMac || !appBundle || !fs.existsSync(appBundle)) return;
    console.log('[patcher] Updating macOS ad-hoc signature (preserving entitlements & runtime flags)...');
    execFileSync('codesign', [
        '--force',
        '--sign', '-',
        '--preserve-metadata=entitlements,requirements,flags,runtime',
        appBundle
    ], { stdio: 'inherit' });
}

const TESTED_HOST_RANGE = 'v2.40+';

function readOwnVersion() {
    try {
        const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
        return (pkg && pkg.version) || 'unknown';
    } catch {
        return 'unknown';
    }
}

function showStatus(paths) {
    const exists = fs.existsSync(paths.asarPath);
    const bakExists = fs.existsSync(paths.bakPath);
    const curVer = exists ? readAsarPkgVersion(paths.asarPath) : null;
    const bakVer = bakExists ? readAsarPkgVersion(paths.bakPath) : null;
    const embeddedHash = exists ? getEmbeddedBundleHash(paths.asarPath) : null;
    const localHash = fs.existsSync(BUNDLE_FILE) ? fileSha256(BUNDLE_FILE) : null;
    const bundleSync = !exists ? 'n/a' : (!embeddedHash ? 'unpatched' : (localHash && embeddedHash === localHash ? 'up-to-date' : 'outdated'));
    console.log(`Antigravity Studio v${readOwnVersion()} Status (tested Antigravity ${TESTED_HOST_RANGE}):`);
    console.log(`  App path:     ${paths.appBundle}`);
    console.log(`  app.asar:     ${exists ? `found (v${curVer || 'unknown'}, patched=${isAsarPatched(paths.asarPath)})` : 'NOT FOUND'}`);
    console.log(`  app.asar.bak: ${bakExists ? `found (v${bakVer || 'unknown'}, patched=${isAsarPatched(paths.bakPath)})` : 'none'}`);
    console.log(`  Bundle sync:  ${bundleSync}`);
    console.log(`  IDE running:  ${isAntigravityRunning(paths.appBundle)}`);
}

function runDoctor(paths = resolveAppPaths(), { silent = false } = {}) {
    const checks = [];
    const add = (level, name, detail) => checks.push({ level, name, detail });

    const nodeMajor = parseInt(String(process.versions.node || '0').split('.')[0], 10);
    add(nodeMajor >= 18 ? 'OK' : 'FAIL', 'Node.js', `v${process.versions.node} (required >= 18)`);

    const hasAsar = !!(asar && typeof asar.extractAll === 'function');
    add(hasAsar ? 'OK' : 'FAIL', '@electron/asar', hasAsar ? 'loaded' : 'missing');

    const exists = fs.existsSync(paths.asarPath);
    const curVer = exists ? readAsarPkgVersion(paths.asarPath) : null;
    add(exists ? 'OK' : 'FAIL', 'Antigravity app.asar', exists ? `${paths.asarPath} (v${curVer || 'unknown'})` : `NOT FOUND at ${paths.asarPath}`);

    if (exists) {
        try {
            fs.accessSync(path.dirname(paths.asarPath), fs.constants.W_OK);
            add('OK', 'Resources directory writable', path.dirname(paths.asarPath));
        } catch {
            add('FAIL', 'Resources directory writable', `No write permission for ${path.dirname(paths.asarPath)}`);
        }

        const bakExists = fs.existsSync(paths.bakPath);
        if (!bakExists) {
            add('WARN', 'Factory backup (app.asar.bak)', 'Not created yet (will be created on first patch)');
        } else if (isAsarPatched(paths.bakPath)) {
            add('FAIL', 'Factory backup (app.asar.bak)', 'Backup appears to be patched!');
        } else {
            const bakVer = readAsarPkgVersion(paths.bakPath);
            add('OK', 'Factory backup (app.asar.bak)', `clean factory copy (v${bakVer || 'unknown'})`);
        }

        const localBundleExists = fs.existsSync(BUNDLE_FILE);
        const embeddedHash = getEmbeddedBundleHash(paths.asarPath);
        if (!localBundleExists) {
            add('WARN', 'Studio bundle', 'dist/antigravity-studio.js not built yet (run npm run build)');
        } else {
            const localHash = fileSha256(BUNDLE_FILE);
            if (!embeddedHash) {
                add('WARN', 'Patch status', 'Antigravity is currently unpatched (run npm run patch)');
            } else if (embeddedHash === localHash) {
                add('OK', 'Patch status', `up-to-date (sha256=${localHash.slice(0, 12)})`);
            } else {
                add('WARN', 'Patch status', `outdated (IDE=${embeddedHash.slice(0, 12)}, local=${localHash.slice(0, 12)}) — run npm run patch`);
            }
        }

        const running = isAntigravityRunning(paths.appBundle);
        add(running ? 'WARN' : 'OK', 'IDE process', running ? 'Antigravity is running (close before patching)' : 'closed (safe to patch)');
    }

    const ok = checks.every((c) => c.level !== 'FAIL');
    if (!silent) {
        console.log(`Antigravity Studio v${readOwnVersion()} Doctor (tested Antigravity ${TESTED_HOST_RANGE}):`);
        for (const c of checks) {
            console.log(`  [${c.level.padEnd(4)}] ${c.name}: ${c.detail}`);
        }
        console.log(ok ? '[doctor] All critical checks passed.' : '[doctor] One or more critical checks failed.');
    }
    return { ok, checks };
}

function runUnpatch(paths) {
    if (!fs.existsSync(paths.bakPath)) {
        throw new Error(`Factory backup not found: ${paths.bakPath}`);
    }
    if (isAsarPatched(paths.bakPath)) {
        throw new Error(`Refusing to restore ${paths.bakPath}: backup appears to be patched.`);
    }
    if (isAntigravityRunning(paths.appBundle)) {
        throw new Error('Close Antigravity before running --unpatch.');
    }
    const curVer = fs.existsSync(paths.asarPath) ? readAsarPkgVersion(paths.asarPath) : null;
    const bakVer = readAsarPkgVersion(paths.bakPath);
    if (curVer && bakVer && curVer !== bakVer && !process.argv.includes('--force')) {
        throw new Error(`Version mismatch: app.asar is v${curVer}, backup is v${bakVer}. Re-run with --force only if intentional.`);
    }
    atomicReplaceFile(paths.bakPath, paths.asarPath);
    if (typeof asar.uncache === 'function') asar.uncache(paths.asarPath);
    console.log(`[patcher] Restored clean factory backup -> ${paths.asarPath} (v${bakVer || 'unknown'})`);
    if (isMac) {
        resignMacAppPreserveEntitlements(paths.appBundle);
    }
    const shRes = syncWindowsShortcuts('restore', paths.appBundle);
    if (shRes.updated.length > 0) {
        console.log(`[patcher] Restored original Windows shortcuts (${shRes.updated.length}).`);
    }
}

async function runPatch(paths, options = {}) {
    const isBuildOnly = options.buildOnly !== undefined ? options.buildOnly : process.argv.includes('--build-only');
    const isForceLive = options.forceLive !== undefined ? options.forceLive : process.argv.includes('--force-live');
    const isRestart = options.restart !== undefined ? options.restart : process.argv.includes('--restart');
    const isRelaunch = options.relaunch !== undefined ? options.relaunch : process.argv.includes('--relaunch');
    const noShortcut = options.noShortcut !== undefined ? options.noShortcut : process.argv.includes('--no-shortcut');

    if (!fs.existsSync(paths.asarPath)) {
        throw new Error(`Antigravity app.asar not found at: ${paths.asarPath}. Set AG_APP_DIR (or AG_APP_BUNDLE on macOS).`);
    }
    if (!fs.existsSync(BUNDLE_FILE)) {
        buildBundle();
    }

    const sourcesSha256 = computeSourcesHash();
    const bundleCode = fs.readFileSync(BUNDLE_FILE, 'utf8');
    const bundleSha256 = crypto.createHash('sha256').update(bundleCode, 'utf8').digest('hex');

    const curVer = readAsarPkgVersion(paths.asarPath);
    const curPatched = isAsarPatched(paths.asarPath);
    const bakExists = fs.existsSync(paths.bakPath);
    const bakVer = bakExists ? readAsarPkgVersion(paths.bakPath) : null;
    const bakClean = bakExists && !isAsarPatched(paths.bakPath);

    if (!isBuildOnly && !curPatched && (!bakClean || (curVer && bakVer && curVer !== bakVer))) {
        atomicReplaceFile(paths.asarPath, paths.bakPath);
        console.log(`[patcher] Saved clean factory backup -> ${paths.bakPath} (v${curVer || 'unknown'})`);
    }

    const sourceAsar = (bakClean && (!curVer || !bakVer || bakVer === curVer)) ? paths.bakPath : paths.asarPath;
    const liveUnpackedDir = paths.asarPath + '.unpacked';
    const tempDir = path.join(os.tmpdir(), `antigravity-studio-asar-${process.pid}-${Date.now()}`);

    try {
        fs.mkdirSync(tempDir, { recursive: true });
        extractAsarWithUnpacked(sourceAsar, liveUnpackedDir, tempDir);

        const count = patchExtractedFiles(tempDir, bundleCode, bundleSha256);
        console.log(`[patcher] Patched and syntax-validated ${count} files from ${path.basename(sourceAsar)}.`);

        fs.mkdirSync(DIST_DIR, { recursive: true });
        const stageOut = `${PATCHED_OUT}.${process.pid}.tmp`;
        const stageUnpacked = stageOut + '.unpacked';

        const unpackedDirs = fs.existsSync(liveUnpackedDir)
            ? detectUnpackedDirs(sourceAsar).filter((d) => fs.existsSync(path.join(liveUnpackedDir, d)))
            : [];

        if (unpackedDirs.length > 0 && typeof asar.createPackageWithOptions === 'function') {
            const unpackPattern = unpackedDirs.length === 1 ? unpackedDirs[0] : `{${unpackedDirs.join(',')}}`;
            await asar.createPackageWithOptions(tempDir, stageOut, { unpackDir: unpackPattern });
            if (fs.existsSync(stageUnpacked)) {
                fs.rmSync(stageUnpacked, { recursive: true, force: true });
            }
        } else {
            await asar.createPackage(tempDir, stageOut);
        }

        fs.renameSync(stageOut, PATCHED_OUT);
        console.log(`[patcher] Built patched archive -> ${PATCHED_OUT}`);

        if (isBuildOnly) {
            console.log('[patcher] --build-only set: skipping overwrite of resources/app.asar.');
            return { applied: false, reason: 'build-only' };
        }
        let wasRunning = false;
        if (!isForceLive && isAntigravityRunning(paths.appBundle)) {
            if (isRestart) {
                const stopRes = await stopAntigravity(paths.appBundle);
                wasRunning = stopRes.wasRunning;
                if (!stopRes.stopped) {
                    console.log('[patcher] Could not close Antigravity automatically. Close it (including system tray) and re-run `npm run patch`.');
                    return { applied: false, reason: 'ide-running' };
                }
            } else {
                console.log('[patcher] Antigravity is currently running (check system tray). Close it and re-run `npm run patch`, or use `node patcher.cjs --restart`.');
                return { applied: false, reason: 'ide-running' };
            }
        }

        atomicReplaceFile(PATCHED_OUT, paths.asarPath);
        if (typeof asar.uncache === 'function') asar.uncache(paths.asarPath);
        console.log(`[patcher] Applied Antigravity Studio -> ${paths.asarPath}`);

        if (isMac) {
            resignMacAppPreserveEntitlements(paths.appBundle);
        }

        writePatchState({
            sourcesSha256,
            bundleSha256,
            ideVersion: curVer,
            patchedAsarSha256: fileSha256(paths.asarPath),
            updatedAt: new Date().toISOString()
        });

        if (isWin && !noShortcut) {
            const shRes = syncWindowsShortcuts('hook', paths.appBundle);
            if (shRes.updated.length > 0) {
                console.log(`[patcher] Hooked existing Antigravity shortcut(s) -> launch.vbs (${shRes.updated.length}).`);
            }
        }

        let relaunched = false;
        if (isRestart && (wasRunning || isRelaunch)) {
            if (isWin && wasRunning) {
                await sleepMs(350);
            }
            try {
                const cmd = await launchAntigravityDetached(paths.appBundle);
                console.log(`[patcher] Relaunched Antigravity (${cmd})`);
                relaunched = true;
            } catch (err) {
                console.error('[patcher] Patch applied, but failed to relaunch Antigravity:', err.message);
            }
        }
        return { applied: true, ideVersion: curVer, bundleSha256, relaunched };
    } finally {
        if (fs.existsSync(tempDir)) {
            fs.rmSync(tempDir, { recursive: true, force: true });
        }
    }
}

async function ensurePatched(paths = resolveAppPaths()) {
    if (!fs.existsSync(paths.asarPath)) {
        throw new Error(`Antigravity app.asar not found at: ${paths.asarPath}`);
    }

    const sourcesSha256 = computeSourcesHash();
    const state = readPatchState();

    let bundleSha256;
    if (!fs.existsSync(BUNDLE_FILE) || !state || state.sourcesSha256 !== sourcesSha256) {
        const res = buildBundle();
        bundleSha256 = res.sha256;
    } else {
        bundleSha256 = fileSha256(BUNDLE_FILE);
    }

    const embeddedHash = getEmbeddedBundleHash(paths.asarPath);
    if (embeddedHash && embeddedHash === bundleSha256) {
        console.log(`[patcher] Up to date (bundle ${bundleSha256.slice(0, 12)}) — no repatch needed.`);
        return { action: 'up-to-date', bundleSha256 };
    }

    if (isAntigravityRunning(paths.appBundle)) {
        console.log('[patcher] Update needed, but Antigravity is running — skipping live overwrite.');
        return { action: 'skipped-running', bundleSha256 };
    }

    console.log('[patcher] Detected updated IDE or newer Studio bundle — refreshing patch...');
    const res = await runPatch(paths, { buildOnly: false, forceLive: false });
    return { action: res.applied ? 'patched' : 'skipped', ...res };
}

async function main() {
    if (process.argv.includes('--help') || process.argv.includes('-h')) {
        console.log('Usage: node patcher.cjs [--restart | --no-shortcut | --ensure | --build-only | --unpatch | --status | --doctor | --help]');
        return;
    }
    const paths = resolveAppPaths();
    if (process.argv.includes('--doctor')) {
        const res = runDoctor(paths);
        if (!res.ok) process.exitCode = 1;
        return;
    }
    if (process.argv.includes('--status')) {
        showStatus(paths);
        return;
    }
    if (process.argv.includes('--unpatch')) {
        runUnpatch(paths);
        return;
    }
    if (process.argv.includes('--ensure')) {
        const res = await ensurePatched(paths);
        if (res && res.action === 'skipped-running' && !process.argv.includes('--allow-running')) {
            process.exitCode = EXIT_IDE_RUNNING;
        }
        return;
    }
    const res = await runPatch(paths);
    if (res && !res.applied && res.reason === 'ide-running') {
        process.exitCode = EXIT_IDE_RUNNING;
    }
}

if (require.main === module) {
    main().catch((err) => {
        console.error('[patcher] Error:', err.message);
        process.exit(1);
    });
}

module.exports = {
    EXIT_IDE_RUNNING,
    resolveAppPaths,
    isAntigravityRunning,
    stopAntigravity,
    resolveLaunchCommand,
    launchAntigravityDetached,
    syncWindowsShortcuts,
    buildUpdaterIpcBlock,
    extractAsarWithUnpacked,
    ensurePatched,
    runPatch,
    runUnpatch,
    runDoctor
};
