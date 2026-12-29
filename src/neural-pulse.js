// "Нейро-матрица" — Agent-Reactive Optical Matrix Wallpaper (MIT, 100% local, zero network)
// Activated strictly when wallpaper === 'neural-matrix' (zero CPU/DOM overhead on all other wallpapers).
// Built directly for Antigravity 2.0's real DOM:
//   - Zero floating top HUD pills (pure living background + subtle peripheral edge glow on active states)
//   - Detects Antigravity 2.0 native streamed word spans (<span style="animation: fade-in ...">) with 0 false positives
//   - Detects live code/text streaming inside the active [data-testid="agent-response"] / [data-bubble-side="agent"]
//   - Relays live state signals from child iframes to top window automatically
//   - Rejects project/chat history mounts & sidebar navigation clicks cleanly
//   - Smooth continuous state blending (0 <-> 1 over ~1.4s, integrated phase, zero jumps)

const AGY_PULSE_THEMES = Object.freeze({
    idle: Object.freeze({
        hex: '#8ab4f8',
        c1: null, // dynamically uses user's selected accent palette
        c2: null,
        glow: null,
        speedMul: 0.72
    }),
    thinking: Object.freeze({
        hex: '#c4b5fd',
        c1: [148, 112, 252],
        c2: [129, 140, 248],
        glow: [220, 194, 255],
        speedMul: 1.05
    }),
    streaming: Object.freeze({
        hex: '#34d399',
        c1: [20, 212, 152],
        c2: [34, 211, 238],
        glow: [176, 255, 228],
        speedMul: 1.32
    }),
    tool: Object.freeze({
        hex: '#fcd34d',
        c1: [245, 174, 34],
        c2: [251, 146, 60],
        glow: [254, 240, 158],
        speedMul: 1.12
    }),
    attention: Object.freeze({
        hex: '#fda4af',
        c1: [244, 72, 104],
        c2: [251, 113, 133],
        glow: [255, 206, 214],
        speedMul: 1.18
    })
});

const AGY_MATRIX_RAIN_GLYPHS = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ░▒:+·';

const PULSE_STOP_BTN_RE = /^(?:(?:stop|interrupt|abort|остановить|прервать)(?:\s+(?:generating|generation|response|turn|agent|run|task|execution|генерацию|ответ|агента|выполнение))?|(?:cancel|отменить)\s+(?:generating|generation|response|turn|agent|run|task|request|генерацию|ответ|агента|запрос))$/i;
const PULSE_COMPOSER_CANCEL_RE = /^(?:stop|cancel|abort|interrupt|остановить|отмена|отменить|прервать)\b/i;
const PULSE_COMPOSER_QUEUE_RE = /\b(?:queue|enqueue|add\s+to\s+queue|send\s+next|steer)\b|в\s+очеред|добавить\s+в\s+очеред/i;
const PULSE_APPROVAL_BTN_RE = /^(?:allow once|always allow|allow this command|run command|approve command|разрешить один раз|всегда разрешать|выполнить команду|подтвердить выполнение)$/i;
const PULSE_TOOL_TEXT_RE = /\b(?:running|executing|reading|read\s|analyzing|analysing|exploring|searching|scanning|inspecting|editing|writing|updating|viewing|checking|listing|grepping|finding|command|tool\s|file\s)\b|(?:выполн|запуск|чтени|читает|читаю|анализ|изуча|поиск|ищет|просмотр|редактир|изменя|проверя|обновля|запис|команд|инструмент)/i;
const PULSE_THINK_TEXT_RE = /\b(?:thinking|thought\s+for|reasoning|planning|working|generating)\b|(?:думает|обдумыв|размышля|планиру|генериру|в\s+работе)/i;
const PULSE_ERROR_TEXT_RE = /\b(?:quota exceeded|rate limit exceeded|request failed)\b|(?:лимит исчерпан|превышен лимит запросов)/i;

const PULSE_HYSTERESIS_HOLD_MS = 1000;
const PULSE_STREAM_GRACE_MS = 1800;
const PULSE_NAV_COOLDOWN_MS = 1800;

const agyPulseState = {
    enabled: false,
    isTopFrame: true,
    state: 'idle',
    stateChangedAt: 0,
    manualOverride: false,
    lastActiveAt: 0,
    lastStreamAt: 0,
    navCooldownUntil: 0,
    streamTicks: [], // Array<{ ts: number, chars: number }>
    tokPerSec: 0,
    observer: null,
    onNavClick: null,
    onSubframeMsg: null,
    scanTimer: 0,
    tickTimer: 0,
    edgeEl: null,
    // Smooth continuous matrix physics (interpolated inside renderNeuralMatrixFrame)
    lastFrameTs: 0,
    phase: 0,
    curSpeed: 0.72,
    curC1: [138, 180, 248],
    curC2: [34, 211, 238],
    curGlow: [186, 214, 255],
    colorInitialized: false,
    mixThink: 0,
    mixRain: 0,
    mixTool: 0,
    mixAttention: 0,
    rainCols: [],
    rainColCount: 0,
    rainRowCount: 0
};

function isPulseIgnoredNode(node) {
    if (!node) return true;
    const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || !el.closest) return false;
    return !!el.closest(
        '[id^="antigravity-studio-"], [data-agy-native-settings="1"], #agy-ns-dropdown-popover, ' +
        '[data-testid="settings-sidebar"], [data-testid^="settings-nav-item-"], ' +
        '.monaco-editor, .xterm, .terminal-container'
    );
}

function isPulseElVisible(el) {
    if (!el || el.nodeType !== 1 || el.isConnected === false) return false;
    let cur = el;
    while (cur && cur.nodeType === 1) {
        if (cur.hidden) return false;
        if (cur.style && (cur.style.display === 'none' || cur.style.visibility === 'hidden' || cur.style.opacity === '0')) {
            return false;
        }
        if (cur.getAttribute && (cur.getAttribute('aria-hidden') === 'true' || cur.getAttribute('data-state') === 'inactive')) {
            return false;
        }
        const cls = String(cur.className || '');
        if (/(?:^|\s)hidden(?:\s|$)/.test(cls)) return false;
        cur = cur.parentElement;
    }
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && typeof el.getBoundingClientRect === 'function') {
        try {
            const bodyRect = document.body && document.body.getBoundingClientRect ? document.body.getBoundingClientRect() : null;
            if (bodyRect && bodyRect.width > 0) {
                const cs = window.getComputedStyle(el);
                if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0)) return false;
                const r = el.getBoundingClientRect();
                if (!r || r.width <= 0 || r.height <= 0) return false;
            }
        } catch {}
    }
    return true;
}

function isPulseSettingsOpen() {
    if (typeof document === 'undefined' || !document.querySelector) return false;
    const sb = document.querySelector('[data-testid="settings-sidebar"]');
    if (sb && isPulseElVisible(sb)) return true;
    return false;
}

function hasFadeInWordSpan(node) {
    if (!node || node.nodeType !== 1) return false;
    if (node.tagName === 'SPAN') {
        const animStyle = (node.style && node.style.animation) ||
            (typeof node.getAttribute === 'function' && node.getAttribute('style')) || '';
        if (animStyle && animStyle.includes('fade-in')) return true;
    }
    if (typeof node.querySelector === 'function') {
        try {
            if (node.querySelector('span[style*="fade-in"]')) return true;
        } catch {}
    }
    return false;
}

function classifyHistoryMountNode(node) {
    if (!node || node.nodeType !== 1) return { isBulkHistory: false, isTurnNode: false };
    if (typeof node.getAttribute === 'function') {
        const tid = node.getAttribute('data-testid') || '';
        if (tid === 'conversation-view') return { isBulkHistory: true, isTurnNode: true };
        if (tid === 'user-message-content' || tid === 'agent-response') return { isBulkHistory: false, isTurnNode: true };
        const side = node.getAttribute('data-bubble-side') || '';
        if (side === 'user' || side === 'agent') return { isBulkHistory: false, isTurnNode: true };
    }
    if (typeof node.querySelectorAll === 'function') {
        try {
            const turns = node.querySelectorAll('[data-testid="user-message-content"], [data-testid="agent-response"], [data-bubble-side="agent"]');
            if (turns && turns.length >= 2) return { isBulkHistory: true, isTurnNode: true };
            if (turns && turns.length === 1) return { isBulkHistory: false, isTurnNode: true };
        } catch {}
    }
    return { isBulkHistory: false, isTurnNode: false };
}

function isInsideComposerInput(node) {
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!el) return false;
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' || el.isContentEditable) return true;
    return !!(el.closest && el.closest('textarea, input, [contenteditable="true"]'));
}

function isInsideAgentResponse(node) {
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!el || !el.closest) return false;
    if (isPulseIgnoredNode(el)) return false;
    const tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SCRIPT' || tag === 'STYLE' || el.isContentEditable) return false;
    if (el.closest('textarea, input, [contenteditable="true"], [data-testid="user-message-content"], [data-bubble-side="user"], [role="menu"], [role="listbox"], [role="tree"], [role="tablist"], [role="dialog"], aside, nav, header, footer')) {
        return false;
    }
    return !!el.closest('[data-testid="agent-response"], [data-bubble-side="agent"]');
}

function parseRgbTuple(rgbStr, fallback) {
    if (typeof rgbStr !== 'string') return fallback;
    const m = rgbStr.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : fallback;
}

function hexToRgbTuple(hex, fallback) {
    if (typeof hex !== 'string') return fallback;
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return fallback;
    const n = parseInt(clean, 16);
    if (Number.isNaN(n)) return fallback;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbTupleToCss(arr) {
    return `${Math.round(arr[0])}, ${Math.round(arr[1])}, ${Math.round(arr[2])}`;
}

function rgbTupleToHex(arr) {
    const h2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return `#${h2(arr[0])}${h2(arr[1])}${h2(arr[2])}`;
}

function lerpTuple3(cur, target, k) {
    cur[0] += (target[0] - cur[0]) * k;
    cur[1] += (target[1] - cur[1]) * k;
    cur[2] += (target[2] - cur[2]) * k;
}

function ensureRainColumns(cols, rows) {
    if (agyPulseState.rainColCount === cols && agyPulseState.rainRowCount === rows && agyPulseState.rainCols.length === cols) {
        return agyPulseState.rainCols;
    }
    agyPulseState.rainColCount = cols;
    agyPulseState.rainRowCount = rows;
    const out = [];
    for (let c = 0; c < cols; c++) {
        const seed = Math.sin(c * 127.1 + 311.7) * 43758.5453;
        const f1 = seed - Math.floor(seed);
        const seed2 = Math.sin(c * 269.5 + 183.3) * 43758.5453;
        const f2 = seed2 - Math.floor(seed2);
        out.push({
            head: f1 * (rows + 10) - 6,
            speed: 6.2 + f2 * 9.8,
            tailLen: 9 + Math.floor(f1 * 15),
            glyphOffset: Math.floor(f2 * AGY_MATRIX_RAIN_GLYPHS.length),
            activeBias: 0.70 + f1 * 0.30
        });
    }
    agyPulseState.rainCols = out;
    return out;
}

// Main live Canvas2D renderer called from visual-fx.js when wallpaper === 'neural-matrix'
function renderNeuralMatrixFrame(ctx, w, h, nowMs, wpState, basePal) {
    if (!ctx) return;
    const prevTs = agyPulseState.lastFrameTs || nowMs || 0;
    const dt = Math.min(0.08, Math.max(0.001, ((nowMs || 0) - prevTs) * 0.001));
    agyPulseState.lastFrameTs = nowMs || 0;

    const st = agyPulseState.enabled ? agyPulseState.state : 'idle';
    const theme = AGY_PULSE_THEMES[st] || AGY_PULSE_THEMES.idle;

    const palC1 = parseRgbTuple(basePal && basePal.rgb, [138, 180, 248]);
    const palGlow = parseRgbTuple(basePal && basePal.glowRgb, [186, 214, 255]);
    const palC2 = hexToRgbTuple(basePal && basePal.prismB, [34, 211, 238]);

    const targetC1 = theme.c1 || palC1;
    const targetC2 = theme.c2 || palC2;
    const targetGlow = theme.glow || palGlow;

    const colorK = 1 - Math.exp(-dt * 1.35);
    const blendK = 1 - Math.exp(-dt * 1.85);
    const fastK = 1 - Math.exp(-dt * 2.2);

    if (!agyPulseState.colorInitialized) {
        agyPulseState.curC1 = targetC1.slice();
        agyPulseState.curC2 = targetC2.slice();
        agyPulseState.curGlow = targetGlow.slice();
        agyPulseState.colorInitialized = true;
    } else {
        lerpTuple3(agyPulseState.curC1, targetC1, colorK);
        lerpTuple3(agyPulseState.curC2, targetC2, colorK);
        lerpTuple3(agyPulseState.curGlow, targetGlow, colorK);
    }

    const streamBoost = st === 'streaming' ? Math.min(0.65, agyPulseState.tokPerSec / 65) : 0;
    const targetSpeed = theme.speedMul + streamBoost;
    agyPulseState.curSpeed += (targetSpeed - agyPulseState.curSpeed) * fastK;
    agyPulseState.phase += dt * agyPulseState.curSpeed;

    agyPulseState.mixThink += ((st === 'thinking' ? 1 : 0) - agyPulseState.mixThink) * blendK;
    agyPulseState.mixRain += ((st === 'streaming' ? 1 : 0) - agyPulseState.mixRain) * blendK;
    agyPulseState.mixTool += ((st === 'tool' ? 1 : 0) - agyPulseState.mixTool) * blendK;
    agyPulseState.mixAttention += ((st === 'attention' ? 1 : 0) - agyPulseState.mixAttention) * blendK;

    const t = agyPulseState.phase;
    const mThink = agyPulseState.mixThink;
    const mRain = agyPulseState.mixRain;
    const mTool = agyPulseState.mixTool;
    const mAttn = agyPulseState.mixAttention;

    const c1Css = rgbTupleToCss(agyPulseState.curC1);
    const c2Css = rgbTupleToCss(agyPulseState.curC2);
    const glowCss = rgbTupleToCss(agyPulseState.curGlow);

    ctx.clearRect(0, 0, w, h);

    // 1. Subtle Volumetric Bottom Optical Aurora Pool
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const swayA = Math.sin(t * 0.34) * w * 0.055;
    const swayB = Math.cos(t * 0.27) * w * 0.06;
    const lobes = [
        { x: w * 0.42 + swayA, y: h * 0.93, rx: w * 0.36, ry: h * 0.40, c0: `rgba(${c1Css}, 0.42)`, c1: `rgba(${c1Css}, 0.12)` },
        { x: w * 0.58 + swayB, y: h * 0.94, rx: w * 0.32, ry: h * 0.36, c0: `rgba(${c2Css}, 0.30)`, c1: `rgba(${glowCss}, 0.08)` },
        { x: w * 0.50, y: h * 0.10, rx: w * 0.30, ry: h * 0.22, c0: `rgba(${c1Css}, ${(0.08 + (mThink + mRain + mTool + mAttn) * 0.08).toFixed(3)})`, c1: 'rgba(0,0,0,0)' }
    ];
    for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        ctx.save();
        ctx.translate(lb.x, lb.y);
        ctx.scale(1, lb.ry / lb.rx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, lb.rx);
        g.addColorStop(0, lb.c0);
        g.addColorStop(0.55, lb.c1);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, lb.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 2. Classic Falling Matrix Digital Rain (ALWAYS active; AI states smoothly morph color, speed, waves & scanner)
    const stepX = 16;
    const stepY = 18;
    const cols = Math.ceil(w / stepX);
    const rows = Math.ceil(h / stepY);
    const rainCols = ensureRainColumns(cols, rows);

    const rainSpeedScale = 0.42 + mThink * 0.42 + mTool * 0.52 + mRain * (0.85 + streamBoost) + mAttn * 0.16;
    const tailScale = 0.85 + mRain * 0.32 + mTool * 0.16 + mThink * 0.12;
    const rainIntensity = 0.72 + Math.max(mRain * 0.32, mTool * 0.22, mThink * 0.18, mAttn * 0.20);
    for (let c = 0; c < cols; c++) {
        const rc = rainCols[c];
        rc.head += rc.speed * dt * rainSpeedScale;
        if (rc.head - rc.tailLen * tailScale > rows + 2) {
            rc.head = -Math.random() * 8 - 1;
            rc.glyphOffset = (rc.glyphOffset + 7) % AGY_MATRIX_RAIN_GLYPHS.length;
        }
    }

    const ripples = (wpState && wpState.ripples) || [];
    for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.age = ((nowMs || 0) - rp.born) * 0.001;
        if (rp.age > 1.8) ripples.splice(r, 1);
    }

    ctx.font = '600 11.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const invW = 1 / w;
    const invH = 1 / h;
    const hasMouse = Boolean(wpState && wpState.mouseActive);
    const mx = wpState ? wpState.mouseX : -9999;
    const my = wpState ? wpState.mouseY : -9999;

    const radarCx = w * 0.50;
    const radarCy = h * 0.52;
    const radarMaxR = Math.hypot(w * 0.58, h * 0.58);
    const radarR1 = ((t * 0.24) % 1) * radarMaxR;
    const radarR2 = (((t * 0.24) + 0.5) % 1) * radarMaxR;
    const scanY = ((t * 0.28) % 1) * h;

    const glyphTick = Math.floor(t * (5.2 + mRain * 4.5 + mThink * 2.5));
    const rainLen = AGY_MATRIX_RAIN_GLYPHS.length;

    for (let row = 0; row < rows; row++) {
        const y = 9 + row * stepY;
        const ny = y * invH;

        let toolRowGlow = 0;
        if (mTool > 0.02) {
            const dyScan = Math.abs(y - scanY);
            if (dyScan < 68) {
                const band = 1 - dyScan / 68;
                toolRowGlow = band * band * mTool * 0.82;
            }
        }

        for (let col = 0; col < cols; col++) {
            const x = 8 + col * stepX;
            const nx = x * invW;

            // Safe Reading Zone mask: softens center chat corridor so text & code remain razor-sharp
            const centerX = Math.max(0, 1 - Math.abs(nx - 0.50) / 0.32);
            const centerY = ny > 0.06 && ny < 0.80
                ? Math.min(1, Math.sin(((ny - 0.06) / 0.74) * Math.PI) * 1.35)
                : 0;
            const inReadingZone = centerX * centerY;
            const textSafeScale = 1 - inReadingZone * 0.68;

            const rc = rainCols[col];
            const effTail = rc.tailLen * tailScale;
            const distFromHead = rc.head - row;

            let lum = 0;
            let isRainHead = false;
            let rainBoost = 0;

            if (distFromHead >= 0 && distFromHead <= effTail) {
                const tailNorm = 1 - distFromHead / effTail;
                const shaped = Math.pow(tailNorm, 1.25) * rc.activeBias;
                rainBoost = shaped * rainIntensity * textSafeScale;
                if (rainBoost > 0.05) {
                    isRainHead = distFromHead < 1.35;
                    lum = rainBoost * (isRainHead ? 1.22 : 0.94);
                }
            }

            // Thinking: concentric violet radar rings illuminating Matrix glyphs as they sweep outward
            if (mThink > 0.02) {
                const distR = Math.hypot(x - radarCx, y - radarCy);
                const d1 = Math.abs(distR - radarR1);
                const d2 = Math.abs(distR - radarR2);
                const ringWidth = 58;
                let ringEnergy = 0;
                if (d1 < ringWidth) ringEnergy = Math.max(ringEnergy, 1 - d1 / ringWidth);
                if (d2 < ringWidth) ringEnergy = Math.max(ringEnergy, 1 - d2 / ringWidth);
                lum += ringEnergy * ringEnergy * mThink * 0.78 * (0.40 + 0.60 * textSafeScale);
            }

            // Tool / file analysis: amber horizontal scan beam lighting up Matrix rows
            if (toolRowGlow > 0.02) {
                lum += toolRowGlow * (0.38 + 0.62 * textSafeScale);
            }

            // Attention: gentle breathing coral pulse along viewport edges
            if (mAttn > 0.02) {
                const edgeDist = Math.min(nx, 1 - nx, ny, 1 - ny);
                if (edgeDist < 0.22) {
                    const edgeGlow = (1 - edgeDist / 0.22);
                    const beat = 0.65 + 0.35 * Math.sin(t * 3.8);
                    lum += edgeGlow * edgeGlow * mAttn * beat * 0.85;
                }
            }

            if (hasMouse) {
                const mdx = x - mx;
                const mdy = y - my;
                const md2 = mdx * mdx + mdy * mdy;
                if (md2 < 36100) {
                    const mFalloff = 1 - Math.sqrt(md2) / 190;
                    lum += mFalloff * mFalloff * 0.38;
                }
            }

            for (let r = 0; r < ripples.length; r++) {
                const rp = ripples[r];
                const waveR = rp.age * 280;
                const dist = Math.hypot(x - rp.x, y - rp.y);
                const band = Math.abs(dist - waveR);
                if (band < 52) {
                    const fade = Math.max(0, 1 - rp.age / 1.8);
                    lum += (1 - band / 52) * fade * 0.72;
                }
            }

            if (lum < 0.11) continue;

            const clamped = Math.min(lum, 1.0);
            const gIdx = Math.abs(rc.glyphOffset + row * 3 + col * 5 + (isRainHead ? glyphTick : Math.floor(glyphTick * 0.25))) % rainLen;
            const ch = AGY_MATRIX_RAIN_GLYPHS.charAt(gIdx);

            const alpha = Math.min(0.92, (clamped - 0.07) * 0.96);
            if (isRainHead || clamped > 0.78) {
                ctx.fillStyle = `rgba(${glowCss}, ${alpha.toFixed(2)})`;
            } else if (rainBoost > 0.34) {
                ctx.fillStyle = `rgba(${c2Css}, ${alpha.toFixed(2)})`;
            } else {
                ctx.fillStyle = `rgba(${c1Css}, ${alpha.toFixed(2)})`;
            }
            ctx.fillText(ch, x, y);
        }
    }

    ctx.restore();
}

function buildNeuralPulseCss() {
    return `
@property --agy-pulse-c1 {
    syntax: '<color>';
    initial-value: #8ab4f8;
    inherits: true;
}
@property --agy-pulse-c2 {
    syntax: '<color>';
    initial-value: #22d3ee;
    inherits: true;
}
:root {
    --agy-pulse-c1: #8ab4f8;
    --agy-pulse-c2: #22d3ee;
    transition: --agy-pulse-c1 1.2s cubic-bezier(0.22, 1, 0.36, 1),
                --agy-pulse-c2 1.2s cubic-bezier(0.22, 1, 0.36, 1);
}
#antigravity-studio-pulse-edge {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 2147482906;
    opacity: 0;
    transition: opacity 0.65s ease;
}
#antigravity-studio-pulse-edge[data-active="1"] {
    opacity: 1;
}
#antigravity-studio-pulse-edge .agy-pulse-beam {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(
        90deg,
        transparent 0%,
        color-mix(in srgb, var(--agy-pulse-c2) 30%, transparent) 18%,
        var(--agy-pulse-c1) 50%,
        color-mix(in srgb, var(--agy-pulse-c2) 30%, transparent) 82%,
        transparent 100%
    );
    box-shadow: 0 0 16px color-mix(in srgb, var(--agy-pulse-c1) 68%, transparent);
    transform-origin: center;
}
#antigravity-studio-pulse-edge .agy-pulse-halo {
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--agy-pulse-c1) 18%, transparent),
                inset 0 0 36px color-mix(in srgb, var(--agy-pulse-c1) 7%, transparent);
    transition: box-shadow 0.85s ease;
}
#antigravity-studio-pulse-edge[data-state="attention"] .agy-pulse-halo {
    box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--agy-pulse-c1) 56%, transparent),
                inset 0 0 68px color-mix(in srgb, var(--agy-pulse-c1) 22%, transparent);
}
@media (prefers-reduced-motion: no-preference) {
    @keyframes agy-pulse-sweep {
        0%, 100% { transform: scaleX(0.45); opacity: 0.56; }
        50% { transform: scaleX(1); opacity: 1; }
    }
    @keyframes agy-pulse-alert-halo {
        0%, 100% { opacity: 0.65; }
        50% { opacity: 1; }
    }
    #antigravity-studio-pulse-edge[data-active="1"] .agy-pulse-beam {
        animation: agy-pulse-sweep 2.8s ease-in-out infinite;
    }
    #antigravity-studio-pulse-edge[data-state="attention"] .agy-pulse-halo {
        animation: agy-pulse-alert-halo 1.8s ease-in-out infinite;
    }
}
`;
}

function updatePulseDom() {
    if (typeof document === 'undefined' || !agyPulseState.isTopFrame) return;
    const state = agyPulseState.enabled ? agyPulseState.state : 'idle';
    const theme = AGY_PULSE_THEMES[state] || AGY_PULSE_THEMES.idle;
    const active = agyPulseState.enabled && state !== 'idle';

    const root = document.documentElement;
    if (root && typeof root.setAttribute === 'function') {
        if (root.style && typeof root.style.setProperty === 'function') {
            const c2Hex = theme.c2 ? rgbTupleToHex(theme.c2) : '#22d3ee';
            root.style.setProperty('--agy-pulse-c1', theme.hex);
            root.style.setProperty('--agy-pulse-c2', c2Hex);
        }
        if (active) {
            root.setAttribute('data-agy-pulse', state);
        } else if (typeof root.removeAttribute === 'function') {
            root.removeAttribute('data-agy-pulse');
        }
    }

    if (agyPulseState.edgeEl) {
        agyPulseState.edgeEl.setAttribute('data-active', active ? '1' : '0');
        agyPulseState.edgeEl.setAttribute('data-state', state);
    }
}

function relayStateToTopFrame(state, tokPerSec) {
    if (agyPulseState.isTopFrame || typeof window === 'undefined') return;
    try {
        if (window.top && window.top !== window && typeof window.top.postMessage === 'function') {
            window.top.postMessage({
                type: 'ANTIGRAVITY_STUDIO_PULSE_SIGNAL',
                state,
                tokPerSec: tokPerSec || 0
            }, '*');
        }
    } catch {}
}

function setNeuralPulseState(nextState, meta) {
    if (!AGY_PULSE_THEMES[nextState]) nextState = 'idle';
    const prev = agyPulseState.state;
    const now = Date.now();
    const opts = meta && typeof meta === 'object' ? meta : {};

    if (nextState !== 'idle') {
        agyPulseState.lastActiveAt = now;
    }
    if (nextState !== prev) {
        agyPulseState.stateChangedAt = now;
    }

    if (typeof opts.tokPerSec === 'number') {
        const incoming = Math.max(0, opts.tokPerSec);
        agyPulseState.tokPerSec = opts.manual || agyPulseState.tokPerSec === 0
            ? incoming
            : agyPulseState.tokPerSec * 0.65 + incoming * 0.35;
    }
    agyPulseState.manualOverride = Boolean(opts.manual);
    agyPulseState.state = nextState;

    if (opts.instantColor) {
        const theme = AGY_PULSE_THEMES[nextState] || AGY_PULSE_THEMES.idle;
        if (theme.c1) agyPulseState.curC1 = theme.c1.slice();
        if (theme.c2) agyPulseState.curC2 = theme.c2.slice();
        if (theme.glow) agyPulseState.curGlow = theme.glow.slice();
        agyPulseState.mixThink = nextState === 'thinking' ? 1 : 0;
        agyPulseState.mixRain = nextState === 'streaming' ? 1 : 0;
        agyPulseState.mixTool = nextState === 'tool' ? 1 : 0;
        agyPulseState.mixAttention = nextState === 'attention' ? 1 : 0;
    }

    if (nextState === 'idle') {
        agyPulseState.tokPerSec = 0;
        agyPulseState.streamTicks = [];
        agyPulseState.manualOverride = false;
    }

    if (agyPulseState.isTopFrame) {
        updatePulseDom();
    } else if (nextState !== prev || nextState === 'streaming') {
        relayStateToTopFrame(nextState, agyPulseState.tokPerSec);
    }
    return agyPulseState.state;
}

// Records either a native Antigravity fade-in word-stream burst (immediate=true) or an incremental code/text delta
function recordStreamTick(chars, now, immediate) {
    if (chars <= 0) return false;
    if (now < agyPulseState.navCooldownUntil) return false;

    const ticks = agyPulseState.streamTicks;
    if (immediate) {
        if (chars > 120) return false;
        // Antigravity 2.0 native <span style="animation: fade-in ..."> word stream
        ticks.push({ ts: now, chars, native: true });
        agyPulseState.lastStreamAt = now;
        agyPulseState.lastActiveAt = now;
        return true;
    }

    // For non-fade-in streaming (e.g. code blocks), reject huge single-frame history dumps
    if (chars > 240) return false;
    if (ticks.length > 0 && now - ticks[ticks.length - 1].ts < 30) {
        ticks[ticks.length - 1].chars += chars;
        if (ticks[ticks.length - 1].chars > 300) {
            ticks.pop();
            return false;
        }
        return true;
    }
    ticks.push({ ts: now, chars, native: false });
    agyPulseState.lastStreamAt = now;
    agyPulseState.lastActiveAt = now;
    return true;
}

function evaluateLiveStream(now) {
    const cutoff = now - 2000;
    const ticks = agyPulseState.streamTicks;
    while (ticks.length > 0 && ticks[0].ts < cutoff) ticks.shift();
    if (ticks.length === 0) return { isStreaming: false, tokPerSec: 0 };

    let hasNativeFade = false;
    let sumChars = 0;
    for (let i = 0; i < ticks.length; i++) {
        if (ticks[i].native) hasNativeFade = true;
        sumChars += ticks[i].chars;
    }

    const recent = (now - agyPulseState.lastStreamAt) < PULSE_STREAM_GRACE_MS;
    if (!recent) return { isStreaming: false, tokPerSec: 0 };

    // Native fade-in word spans are an unambiguous ground-truth streaming signal (no 4-tick wait needed!)
    if (hasNativeFade) {
        const spanSec = ticks.length > 1 ? Math.max(0.35, (ticks[ticks.length - 1].ts - ticks[0].ts) / 1000) : 0.4;
        return { isStreaming: true, tokPerSec: (sumChars / spanSec) / 3.2 };
    }

    // Fallback incremental streaming (code blocks / plain text): require >=3 distinct ticks across >=220ms
    if (ticks.length < 3) return { isStreaming: false, tokPerSec: 0 };
    const spanMs = ticks[ticks.length - 1].ts - ticks[0].ts;
    if (spanMs < 220) return { isStreaming: false, tokPerSec: 0 };
    const charsPerSec = sumChars / Math.max(0.35, spanMs / 1000);
    return { isStreaming: charsPerSec >= 6, tokPerSec: charsPerSec / 3.2 };
}

function readButtonLabelSignals(btn) {
    const parts = [];
    const txt = (btn.textContent || '').trim();
    if (txt && txt.length <= 48) parts.push(txt);
    if (typeof btn.getAttribute === 'function') {
        const aria = (btn.getAttribute('aria-label') || '').trim();
        const title = (btn.getAttribute('title') || '').trim();
        const orig = (btn.getAttribute('data-original-text') || '').trim();
        const tid = (btn.getAttribute('data-testid') || '').trim();
        if (aria && aria.length <= 56) parts.push(aria);
        if (title && title.length <= 56) parts.push(title);
        if (orig && orig.length <= 48) parts.push(orig);
        if (tid && tid.length <= 56) parts.push(tid);
    }
    return parts;
}

function detectActiveChatSignals() {
    let hasStopBtn = false;
    let hasApprovalBtn = false;
    let hasErrorAlert = false;
    let hasSpinner = false;
    let hasLiveActivity = false;
    let hasToolActivity = false;
    let hasThinkingText = false;
    let hasComposerDraft = false;

    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') {
        return { hasStopBtn, hasApprovalBtn, hasErrorAlert, hasSpinner, hasLiveActivity, hasToolActivity, hasThinkingText, hasComposerDraft };
    }

    const composerCard = typeof resolveComposerCard === 'function' ? resolveComposerCard(null) : null;
    if (composerCard && typeof composerCard.querySelector === 'function') {
        try {
            const ed = composerCard.querySelector('textarea, [contenteditable="true"]');
            if (ed) {
                const draftVal = ed.tagName === 'TEXTAREA' ? String(ed.value || '') : String(ed.textContent || '');
                if (draftVal.trim().length > 0) hasComposerDraft = true;
            }
        } catch {}
    }

    const buttons = document.querySelectorAll('button, [role="button"]');
    const limit = Math.min(buttons.length, 240);
    for (let i = 0; i < limit; i++) {
        const btn = buttons[i];
        if (!btn || isPulseIgnoredNode(btn) || !isPulseElVisible(btn)) continue;
        if (btn.disabled || (typeof btn.getAttribute === 'function' && btn.getAttribute('aria-disabled') === 'true')) continue;
        if (btn.closest && btn.closest('nav, aside, header, [role="tablist"], [role="menubar"], [role="dialog"]')) continue;
        const inComposer = Boolean(composerCard && composerCard.contains && composerCard.contains(btn));
        const signals = readButtonLabelSignals(btn);
        for (let s = 0; s < signals.length; s++) {
            const sig = signals[s];
            if (PULSE_APPROVAL_BTN_RE.test(sig)) {
                hasApprovalBtn = true;
            } else if (
                PULSE_STOP_BTN_RE.test(sig) ||
                (inComposer && (PULSE_COMPOSER_CANCEL_RE.test(sig) || PULSE_COMPOSER_QUEUE_RE.test(sig) || /\b(?:stop|cancel|abort)\b/i.test(sig)))
            ) {
                hasStopBtn = true;
            }
        }
    }

    const alerts = document.querySelectorAll('[role="alert"]');
    for (let i = 0; i < alerts.length; i++) {
        const al = alerts[i];
        if (!al || isPulseIgnoredNode(al) || !isPulseElVisible(al)) continue;
        const t = (al.textContent || '').trim();
        if (t && PULSE_ERROR_TEXT_RE.test(t)) {
            hasErrorAlert = true;
            break;
        }
    }

    // Active conversation spinners, thinking rows, shimmer bars, and file-reading / tool progress indicators
    const convView = document.querySelector && document.querySelector('[data-testid="conversation-view"]');
    const scope = (convView && isPulseElVisible(convView)) ? convView : document.body;
    if (scope && typeof scope.querySelectorAll === 'function') {
        const liveNodes = scope.querySelectorAll(
            '.animate-spin, .animate-pulse, [class*="shimmer"], [role="progressbar"], [aria-busy="true"], [role="status"], ' +
            '[data-testid*="tool"], [data-testid*="thinking"], [data-testid*="reasoning"], [data-status="running"], [data-state="running"]'
        );
        const slim = Math.min(liveNodes.length, 60);
        for (let i = 0; i < slim; i++) {
            const node = liveNodes[i];
            if (!node || isPulseIgnoredNode(node) || !isPulseElVisible(node)) continue;
            if (node.closest && node.closest('aside, nav, header, [role="dialog"]')) continue;

            const cls = String(node.className || '');
            const role = (node.getAttribute && node.getAttribute('role')) || '';
            const busy = node.getAttribute && node.getAttribute('aria-busy') === 'true';
            const stAttr = (node.getAttribute && (node.getAttribute('data-status') || node.getAttribute('data-state'))) || '';
            const isSpinOrBusy = /\banimate-spin\b/.test(cls) || role === 'progressbar' || busy || stAttr === 'running';
            const isPulseOrShimmer = /\banimate-pulse\b/.test(cls) || /shimmer/i.test(cls);
            if (isSpinOrBusy) hasSpinner = true;

            const ctxEl = (node.parentElement && !isPulseIgnoredNode(node.parentElement)) ? node.parentElement : node;
            const txt = String(ctxEl.textContent || node.textContent || '').slice(0, 160);
            if (txt) {
                if (PULSE_TOOL_TEXT_RE.test(txt)) {
                    hasToolActivity = true;
                    if (isSpinOrBusy || isPulseOrShimmer) hasLiveActivity = true;
                } else if (PULSE_THINK_TEXT_RE.test(txt)) {
                    hasThinkingText = true;
                    if (isSpinOrBusy || isPulseOrShimmer) hasLiveActivity = true;
                }
            }
        }
    }

    // Active selected chat row in sidebar running indicator (works even when user is typing in composer)
    if (!hasStopBtn && !hasSpinner && document.querySelectorAll) {
        const runningRows = document.querySelectorAll(
            '[data-agy-sidebar-beam="running"], aside [data-status="running"], aside [aria-busy="true"], nav [data-status="running"]'
        );
        for (let i = 0; i < runningRows.length; i++) {
            const row = runningRows[i];
            if (!row || !isPulseElVisible(row)) continue;
            const isActiveRow =
                (typeof isSidebarRowActive === 'function' && isSidebarRowActive(row)) ||
                (row.getAttribute && (
                    row.getAttribute('aria-current') === 'page' ||
                    row.getAttribute('aria-selected') === 'true' ||
                    row.getAttribute('data-active') === 'true'
                )) ||
                /\b(?:bg-sidebar-accent|bg-accent|active|selected)\b/i.test(String(row.className || ''));
            if (isActiveRow) {
                hasSpinner = true;
                break;
            }
        }
    }

    return { hasStopBtn, hasApprovalBtn, hasErrorAlert, hasSpinner, hasLiveActivity, hasToolActivity, hasThinkingText, hasComposerDraft };
}

function detectAgentDomState() {
    if (!agyPulseState.enabled || agyPulseState.manualOverride || typeof document === 'undefined' || !document.body) {
        return agyPulseState.state;
    }
    const now = Date.now();
    const curState = agyPulseState.state;
    const heldMs = now - agyPulseState.stateChangedAt;

    if (isPulseSettingsOpen() || now < agyPulseState.navCooldownUntil) {
        agyPulseState.streamTicks = [];
        if (curState !== 'idle') return setNeuralPulseState('idle');
        return 'idle';
    }

    const sig = detectActiveChatSignals();

    if (sig.hasApprovalBtn || sig.hasErrorAlert) {
        return setNeuralPulseState('attention');
    }

    // Ground-truth live text streaming stays active even if typing in the composer hides the Stop button
    const stream = evaluateLiveStream(now);
    if (stream.isStreaming) {
        return setNeuralPulseState('streaming', { tokPerSec: stream.tokPerSec });
    }

    const isActiveRun = sig.hasStopBtn || sig.hasSpinner || sig.hasLiveActivity;
    if (isActiveRun) {
        agyPulseState.lastActiveAt = now;
        if (sig.hasToolActivity) {
            if (curState === 'streaming' && heldMs < PULSE_HYSTERESIS_HOLD_MS) return curState;
            return setNeuralPulseState('tool');
        }
        if ((curState === 'streaming' || curState === 'tool') && heldMs < PULSE_HYSTERESIS_HOLD_MS) {
            return curState;
        }
        return setNeuralPulseState('thinking');
    }

    // When the user types a follow-up prompt mid-turn, Antigravity may swap the Stop button for Send/Queue.
    // Keep a gentle grace hold so active thinking/streaming backdrops don't abruptly drop on keystrokes.
    const dropGraceMs = sig.hasComposerDraft ? 4200 : 900;
    if (curState !== 'idle' && now - agyPulseState.lastActiveAt < dropGraceMs) {
        return curState;
    }

    agyPulseState.streamTicks = [];
    if (curState !== 'idle') {
        return setNeuralPulseState('idle');
    }

    return agyPulseState.state;
}

function schedulePulseScan(delayMs) {
    if (!agyPulseState.enabled || agyPulseState.manualOverride) return;
    if (agyPulseState.scanTimer) return;
    agyPulseState.scanTimer = setTimeout(() => {
        agyPulseState.scanTimer = 0;
        detectAgentDomState();
    }, typeof delayMs === 'number' ? delayMs : 140);
}

function destroyNeuralPulse() {
    agyPulseState.enabled = false;
    agyPulseState.manualOverride = false;
    agyPulseState.state = 'idle';
    agyPulseState.mixThink = 0;
    agyPulseState.mixRain = 0;
    agyPulseState.mixTool = 0;
    agyPulseState.mixAttention = 0;
    agyPulseState.colorInitialized = false;
    agyPulseState.lastFrameTs = 0;
    agyPulseState.streamTicks = [];

    if (agyPulseState.observer) {
        try { agyPulseState.observer.disconnect(); } catch {}
        agyPulseState.observer = null;
    }
    if (agyPulseState.scanTimer) {
        clearTimeout(agyPulseState.scanTimer);
        agyPulseState.scanTimer = 0;
    }
    if (agyPulseState.tickTimer) {
        clearInterval(agyPulseState.tickTimer);
        agyPulseState.tickTimer = 0;
    }
    if (typeof window !== 'undefined' && agyPulseState.onSubframeMsg) {
        window.removeEventListener('message', agyPulseState.onSubframeMsg);
    }
    if (typeof document !== 'undefined') {
        if (agyPulseState.onNavClick) {
            document.removeEventListener('click', agyPulseState.onNavClick, true);
        }
        const edge = document.getElementById('antigravity-studio-pulse-edge');
        if (edge) edge.remove();
        const style = document.getElementById('antigravity-studio-pulse-style');
        if (style) style.remove();
        if (document.documentElement && typeof document.documentElement.removeAttribute === 'function') {
            document.documentElement.removeAttribute('data-agy-pulse');
        }
    }
    agyPulseState.onNavClick = null;
    agyPulseState.onSubframeMsg = null;
    agyPulseState.edgeEl = null;
}

function syncNeuralPulseState(enabled) {
    if (typeof document === 'undefined' || !document.body) return;
    let isTop = true;
    try { isTop = window.self === window.top; } catch { isTop = false; }

    if (!enabled) {
        destroyNeuralPulse();
        return;
    }

    if (agyPulseState.enabled && (!isTop || document.getElementById('antigravity-studio-pulse-edge'))) {
        if (isTop) updatePulseDom();
        return;
    }

    destroyNeuralPulse();
    agyPulseState.enabled = true;
    agyPulseState.isTopFrame = isTop;

    if (isTop) {
        const style = document.createElement('style');
        style.id = 'antigravity-studio-pulse-style';
        style.textContent = buildNeuralPulseCss();
        (document.head || document.documentElement).appendChild(style);

        const edge = document.createElement('div');
        edge.id = 'antigravity-studio-pulse-edge';
        edge.setAttribute('aria-hidden', 'true');
        edge.setAttribute('data-active', '0');
        edge.setAttribute('data-state', 'idle');
        const halo = document.createElement('div');
        halo.className = 'agy-pulse-halo';
        const beam = document.createElement('div');
        beam.className = 'agy-pulse-beam';
        edge.appendChild(halo);
        edge.appendChild(beam);
        document.body.appendChild(edge);
        agyPulseState.edgeEl = edge;

        // Accept state relays from same-window child iframes where Antigravity chat may be hosted
        agyPulseState.onSubframeMsg = (ev) => {
            if (!ev || !ev.data || ev.data.type !== 'ANTIGRAVITY_STUDIO_PULSE_SIGNAL') return;
            if (!agyPulseState.enabled || agyPulseState.manualOverride) return;
            const st = ev.data.state;
            if (typeof st === 'string' && Object.prototype.hasOwnProperty.call(AGY_PULSE_THEMES, st)) {
                const rawTps = Number(ev.data.tokPerSec);
                const safeTps = Number.isFinite(rawTps) && rawTps >= 0 && rawTps <= 10000 ? rawTps : 0;
                setNeuralPulseState(st, { tokPerSec: safeTps });
            }
        };
        if (typeof window !== 'undefined') {
            window.addEventListener('message', agyPulseState.onSubframeMsg);
        }
    }

    agyPulseState.onNavClick = (ev) => {
        const t = ev && ev.target;
        if (!t || !t.closest) return;
        if (t.closest('aside, nav, [role="tree"], [role="tablist"], [role="tab"], [role="listitem"], [data-testid="settings-sidebar"], [data-testid^="settings-nav-item-"], [data-agy-native-settings="1"]')) {
            agyPulseState.navCooldownUntil = Date.now() + PULSE_NAV_COOLDOWN_MS;
            agyPulseState.streamTicks = [];
            if (agyPulseState.state !== 'idle' && !agyPulseState.manualOverride) {
                setNeuralPulseState('idle');
            }
        }
    };
    document.addEventListener('click', agyPulseState.onNavClick, true);

    if (typeof MutationObserver !== 'undefined') {
        agyPulseState.observer = new MutationObserver((mutations) => {
            if (!agyPulseState.enabled || agyPulseState.manualOverride) return;
            const now = Date.now();
            if (isPulseSettingsOpen()) {
                agyPulseState.streamTicks = [];
                if (agyPulseState.state !== 'idle') setNeuralPulseState('idle');
                return;
            }
            let nativeFadeChars = 0;
            let fallbackChars = 0;
            let mountedBulkHistory = false;
            let mountedTurnNodes = 0;
            let sawRelevant = false;

            for (let i = 0; i < mutations.length; i++) {
                const m = mutations[i];
                if (!m || isPulseIgnoredNode(m.target) || isInsideComposerInput(m.target)) continue;
                sawRelevant = true;

                if (m.type === 'characterData' && isInsideAgentResponse(m.target)) {
                    const prevLen = m.oldValue ? m.oldValue.length : 0;
                    const curLen = m.target.nodeValue ? m.target.nodeValue.length : 0;
                    if (curLen > prevLen) fallbackChars += (curLen - prevLen);
                } else if (m.type === 'childList' && m.addedNodes && m.addedNodes.length > 0) {
                    const targetInAgent = isInsideAgentResponse(m.target);
                    for (let j = 0; j < m.addedNodes.length; j++) {
                        const n = m.addedNodes[j];
                        if (!n || isPulseIgnoredNode(n)) continue;
                        // 1. Check bulk chat history / conversation switch FIRST so switching chats NEVER triggers streaming,
                        //    while mounting a single new user prompt or agent response in the active chat does NOT block pulse.
                        if (n.nodeType === 1) {
                            const hm = classifyHistoryMountNode(n);
                            if (hm.isBulkHistory) {
                                mountedBulkHistory = true;
                                continue;
                            }
                            if (hm.isTurnNode) {
                                mountedTurnNodes++;
                                continue;
                            }
                        }
                        if (!targetInAgent) continue;
                        // 2. Ground-truth Antigravity 2.0 streamed word spans strictly inside an already-mounted agent response
                        if (n.nodeType === 1 && hasFadeInWordSpan(n)) {
                            const txt = (n.textContent || '').trim();
                            if (txt.length > 0 && txt.length <= 80) {
                                nativeFadeChars += Math.max(4, txt.length);
                            }
                            continue;
                        }
                        // 3. Fallback incremental streaming inside an already-mounted agent response (e.g. code blocks)
                        const txt = n.textContent || '';
                        if (txt.length > 0 && txt.length <= 160) fallbackChars += txt.length;
                    }
                }
            }

            // Mounting a conversation view or >=2 historical turns = switching projects/chats -> cooldown & drop to idle
            if (mountedBulkHistory || mountedTurnNodes >= 2) {
                agyPulseState.navCooldownUntil = now + PULSE_NAV_COOLDOWN_MS;
                agyPulseState.streamTicks = [];
                if (agyPulseState.state !== 'idle') setNeuralPulseState('idle');
                return;
            }

            if (now < agyPulseState.navCooldownUntil) return;

            if (nativeFadeChars > 0) {
                recordStreamTick(nativeFadeChars, now, true);
                detectAgentDomState();
                return;
            }

            if (fallbackChars > 0) {
                recordStreamTick(fallbackChars, now, false);
            }
            if (sawRelevant) {
                schedulePulseScan(150);
            }
        });
        try {
            agyPulseState.observer.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true,
                characterDataOldValue: true
            });
        } catch {}
    }

    agyPulseState.tickTimer = setInterval(() => {
        if (!agyPulseState.enabled || agyPulseState.manualOverride) return;
        if (typeof document !== 'undefined' && document.hidden) return;
        detectAgentDomState();
    }, 750);

    if (isTop) updatePulseDom();
}

function mountNeuralPulse() {
    const wp = typeof getAgySettings === 'function' ? getAgySettings().wallpaper : 'none';
    syncNeuralPulseState(wp === 'neural-matrix' || wp === 'hyperspace-warp');
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_pulse = {
        getState: () => ({
            enabled: agyPulseState.enabled,
            state: agyPulseState.state,
            mixRain: Math.round(agyPulseState.mixRain * 100) / 100,
            mixThink: Math.round(agyPulseState.mixThink * 100) / 100,
            tokPerSec: Math.round(agyPulseState.tokPerSec * 10) / 10
        }),
        setState: (state, meta) => setNeuralPulseState(state, Object.assign({ manual: state !== 'idle' }, meta || {})),
        recordStreamTick,
        hasFadeInWordSpan,
        sync: () => detectAgentDomState(),
        destroy: destroyNeuralPulse,
        STATES: Object.keys(AGY_PULSE_THEMES)
    };
}
