#!/usr/bin/env node
'use strict';

/**
 * Zero-dependency bundler for Antigravity Studio.
 * Assembles src/*.js into dist/antigravity-studio.js and validates syntax via vm.Script.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = __dirname;
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_FILE = path.join(DIST_DIR, 'antigravity-studio.js');
const PKG_FILE = path.join(ROOT, 'package.json');

function readPackageVersion() {
    try {
        const pkg = JSON.parse(fs.readFileSync(PKG_FILE, 'utf8'));
        if (pkg && typeof pkg.version === 'string' && pkg.version.trim()) {
            return pkg.version.trim();
        }
    } catch {}
    return '0.0.0';
}

const MODULES = [
    'settings.js',
    'core.js',
    'zen-ui.js',
    'visual-fx.js',
    'secret-guard.js',
    'neural-pulse.js',
    'prompt-meter.js',
    'privacy-shield.js',
    'sound-fx.js',
    'sidebar-pulse.js',
    'chat-tools.js',
    'session-stats.js',
    'code-preview.js',
    'quick-chips.js',
    'share-card.js',
    'command-palette.js',
    'runtime.js',
    'native-settings.js',
    'boot.js'
];

const REGEX_PRECEDING_KEYWORDS = new Set(['return', 'typeof', 'void', 'delete', 'throw', 'case', 'in', 'instanceof', 'yield', 'await']);

function compactJsModuleForDist(content) {
    // Lexer-safe line compaction: strips leading indentation, blank lines, and pure // comment lines
    // ONLY when a line starts in top-level JS code (never alters multi-line template literals or block comments).
    const lines = content.split('\n');
    const out = [];
    let state = 'CODE'; // 'CODE' | 'BLOCK_COMMENT' | 'TEMPLATE'
    const tplBraceStack = [];

    for (let li = 0; li < lines.length; li++) {
        const rawLine = lines[li];
        let emitLine = rawLine;

        if (state === 'CODE') {
            const trimmedStart = rawLine.trimStart();
            if (!trimmedStart || trimmedStart.startsWith('//')) {
                continue;
            }
            emitLine = trimmedStart;
        }

        let prevSigChar = '';
        let prevWord = '';
        for (let i = 0; i < emitLine.length; i++) {
            const ch = emitLine[i];
            const next = i + 1 < emitLine.length ? emitLine[i + 1] : '';

            if (state === 'BLOCK_COMMENT') {
                if (ch === '*' && next === '/') {
                    state = 'CODE';
                    i++;
                }
                continue;
            }
            if (state === 'TEMPLATE') {
                if (ch === '\\') { i++; continue; }
                if (ch === '`') { state = 'CODE'; prevSigChar = '`'; prevWord = ''; continue; }
                if (ch === '$' && next === '{') {
                    tplBraceStack.push(0);
                    state = 'CODE';
                    prevSigChar = '{';
                    prevWord = '';
                    i++;
                }
                continue;
            }

            if (ch === '/' && next === '/') break;
            if (ch === '/' && next === '*') {
                state = 'BLOCK_COMMENT';
                i++;
                continue;
            }
            if (ch === "'" || ch === '"') {
                const quote = ch;
                i++;
                while (i < emitLine.length) {
                    if (emitLine[i] === '\\') { i += 2; continue; }
                    if (emitLine[i] === quote) break;
                    i++;
                }
                prevSigChar = quote;
                prevWord = '';
                continue;
            }
            if (ch === '`') {
                state = 'TEMPLATE';
                continue;
            }
            if (ch === '/') {
                const isRegexStart = (
                    !prevSigChar ||
                    '([{:;,!&|?+-*%~^<>='.includes(prevSigChar) ||
                    (prevWord && REGEX_PRECEDING_KEYWORDS.has(prevWord))
                );
                if (isRegexStart) {
                    let inCharClass = false;
                    i++;
                    while (i < emitLine.length) {
                        const rc = emitLine[i];
                        if (rc === '\\') { i += 2; continue; }
                        if (rc === '[') inCharClass = true;
                        else if (rc === ']') inCharClass = false;
                        else if (rc === '/' && !inCharClass) break;
                        i++;
                    }
                    prevSigChar = '/';
                    prevWord = '';
                    continue;
                }
            }
            if (ch === '{' && tplBraceStack.length > 0) {
                tplBraceStack[tplBraceStack.length - 1]++;
            } else if (ch === '}' && tplBraceStack.length > 0) {
                if (tplBraceStack[tplBraceStack.length - 1] === 0) {
                    tplBraceStack.pop();
                    state = 'TEMPLATE';
                    continue;
                }
                tplBraceStack[tplBraceStack.length - 1]--;
            }
            if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch === '_' || ch === '$') {
                prevWord += ch;
                prevSigChar = ch;
            } else if (ch !== ' ' && ch !== '\t') {
                prevWord = '';
                prevSigChar = ch;
            }
        }

        out.push(emitLine);
    }
    return out.join('\n');
}

function computeSourcesHash() {
    const hash = crypto.createHash('sha256');
    hash.update('version\0' + readPackageVersion() + '\0');
    for (const mod of MODULES) {
        const modPath = path.join(SRC_DIR, mod);
        hash.update(mod + '\0');
        hash.update(fs.readFileSync(modPath));
        hash.update('\0');
    }
    return hash.digest('hex');
}

function build() {
    const pkgVersion = readPackageVersion();
    const parts = [
        `// Antigravity Studio v${pkgVersion} — themes, telemetry, security & UX suite`,
        '// Auto-generated by build.cjs from src/*.js — do not edit directly.',
        '',
        '(() => {',
        "'use strict';",
        `const AGY_STUDIO_VERSION = ${JSON.stringify(pkgVersion)};`
    ];

    for (const mod of MODULES) {
        const modPath = path.join(SRC_DIR, mod);
        if (!fs.existsSync(modPath)) {
            throw new Error(`Missing source module: src/${mod}`);
        }
        const content = fs.readFileSync(modPath, 'utf8').replace(/\r\n/g, '\n').trim();
        parts.push(compactJsModuleForDist(content));
    }

    parts.push('\n})();\n');

    const bundle = parts.join('\n');

    // Validate JS syntax in memory before writing to disk
    new vm.Script(bundle, { filename: 'antigravity-studio.js' });

    fs.mkdirSync(DIST_DIR, { recursive: true });
    const tmpOut = `${OUT_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmpOut, bundle, 'utf8');
    fs.renameSync(tmpOut, OUT_FILE);

    const sha256 = crypto.createHash('sha256').update(bundle, 'utf8').digest('hex');
    const sizeKb = (Buffer.byteLength(bundle, 'utf8') / 1024).toFixed(1);
    const lineCount = bundle.split('\n').length;
    console.log(`[build] Assembled ${MODULES.length} modules -> dist/antigravity-studio.js (${lineCount} lines, ${sizeKb} KB, sha256=${sha256.slice(0, 12)}) [syntax OK]`);
    return { outFile: OUT_FILE, lineCount, sizeKb, sha256 };
}

if (require.main === module) {
    build();
}

module.exports = { build, computeSourcesHash, MODULES, OUT_FILE };
