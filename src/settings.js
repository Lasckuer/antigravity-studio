// Local settings store for Antigravity Studio (100% local, zero network)
// 3-tier persistence:
//   1. Electron native app_storage.json (via allowlisted window.__antigravity_studio_storage in preload.js)
//   2. Host-scoped document.cookie (survives Antigravity's random localhost:<port> changes)
//   3. localStorage (same-origin cache & cross-window sync)

const AGY_SETTINGS_STORAGE_KEY = 'antigravity_studio_settings_v1';
const AGY_CUSTOM_CSS_STORAGE_KEY = 'antigravity_studio_custom_css_v1';
const AGY_UI_LANG_STORAGE_KEY = 'antigravity_studio_ui_lang';

const AGY_DEFAULT_SHORTCUTS = Object.freeze({
    commandPalette: 'Alt+Shift+K',
    zenFocus: 'Alt+Shift+Z',
    privacyCurtain: 'Alt+Shift+H',
    quickChips: 'Alt+Shift+Q',
    bookmarks: 'Alt+Shift+B',
    exportMarkdown: 'Alt+Shift+M',
    prevTurn: 'Alt+ArrowUp',
    nextTurn: 'Alt+ArrowDown'
});

const AGY_DEFAULT_SETTINGS = Object.freeze({
    uiLang: 'auto', // 'auto' | 'en' | 'ru' (UI language for Antigravity Studio's own controls only)
    secretGuard: true,
    customSecretWords: '',
    memorySaver: true,
    pauseFxOnBlur: true,
    zenFocus: false,
    calmDiffs: true,
    filmGrain: false,
    completionSound: 'off', // 'off' | 'glass' | 'zen' | 'radar'
    soundSmartOnly: true,
    hideUpgradeBanner: false,
    hideMicButton: false,
    chatFontScale: '100', // '85' | '90' | '100' | '110' | '120'
    uiFont: 'default', // 'default' | local font family name
    codeFont: 'default', // 'default' | local monospace font family name
    codeLigatures: true,
    codeFolding: true,
    codePreview: true,
    turnNav: true,
    quickChips: true,
    theme: 'default',
    customBg: '#12151f',
    customSurface: '#1a1f2e',
    customAccent: '#38bdf8',
    customIsLight: false,
    accent: 'blue', // 'blue' | 'violet' | 'emerald' | 'amber' | 'rose' | 'cyan'
    wallpaper: 'none',
    wallpaperOpacity: '35', // '20' | '35' | '50' | '65'
    wallpaperBlur: '0', // '0' | '4' | '10' | '18'
    ambientFx: 'none', // 'none' | 'fireflies' | 'stardust' | 'constellation' | 'sakura' | 'aurora'
    ambientIntensity: 'medium', // 'subtle' | 'medium' | 'vivid'
    composerFx: 'off', // 'off' | 'prism-spin' | 'liquid-refract' | 'cyber-scan' | 'ember-trace' | 'ink-breathe'
    composerGlow: false,
    specularGlass: false,
    crtBloom: 'off', // 'off' | 'neon-bloom' | 'crt-retro'
    cursorGlow: false,
    typingSparks: false,
    promptTokens: true,
    commandShield: true,
    privacyCurtain: false,
    sidebarBeam: true,
    timeOfDayTheme: false,
    chatBookmarks: true,
    sessionStats: true,
    dailyTokenBudget: 'off', // 'off' | '1m' | '3m' | '5m' | '10m' | '25m'
    shortcuts: AGY_DEFAULT_SHORTCUTS,
    autoCheckUpdates: true
});

const VALID_UI_LANGS = new Set(['auto', 'en', 'ru']);
const VALID_DAILY_BUDGETS = new Set(['off', '1m', '3m', '5m', '10m', '25m']);
const VALID_FONT_SCALES = new Set(['85', '90', '100', '110', '120']);
const VALID_THEMES = new Set([
    'default', 'liquid-glass', 'vesper', 'kanagawa', 'catppuccin-mocha', 'rose-pine', 'tokyo-night',
    'obsidian-glass', 'midnight-nebula', 'emerald-terminal', 'warm-night',
    'gruvbox-material', 'everforest', 'nord', 'dracula', 'ayu-mirage', 'poimandres',
    'warm-paper', 'frost-light', 'catppuccin-latte', 'rose-pine-dawn', 'kanagawa-lotus',
    'custom'
]);
const VALID_ACCENTS = new Set(['blue', 'violet', 'emerald', 'amber', 'rose', 'cyan']);
const VALID_WALLPAPERS = new Set([
    'none', 'aether-cipher', 'optical-prism', 'neural-matrix', 'hyperspace-warp',
    'kyoto-rain', 'deep-biolume',
    'prism-waves', 'deep-nebula', 'synth-grid', 'custom'
]);
const VALID_WALLPAPER_OPACITIES = new Set(['20', '35', '50', '65']);
const VALID_WALLPAPER_BLURS = new Set(['0', '4', '10', '18']);
const VALID_AMBIENT_FX = new Set(['none', 'fireflies', 'stardust', 'constellation', 'sakura', 'aurora']);
const VALID_AMBIENT_INTENSITIES = new Set(['subtle', 'medium', 'vivid']);
const VALID_COMPOSER_FX = new Set(['off', 'prism-spin', 'liquid-refract', 'cyber-scan', 'ember-trace', 'ink-breathe']);
const VALID_CRT_BLOOM = new Set(['off', 'neon-bloom', 'crt-retro']);
const VALID_COMPLETION_SOUNDS = new Set(['off', 'glass', 'zen', 'radar']);

function sanitizeHexColor(raw, fallback) {
    if (typeof raw !== 'string') return fallback;
    const clean = raw.trim();
    return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : fallback;
}

function sanitizeCustomSecretWords(raw) {
    if (typeof raw !== 'string') return '';
    return raw.replace(/\r\n/g, '\n').replace(/\0/g, '').slice(0, 512).trim();
}

function sanitizeShortcutCombo(raw, fallback) {
    if (raw === '') return '';
    if (typeof raw !== 'string') return fallback;
    const clean = raw.replace(/\s+/g, '').slice(0, 40);
    if (!clean) return '';
    const parts = clean.split('+').filter(Boolean);
    if (parts.length === 0 || parts.length > 5) return fallback;
    const mods = [];
    let mainKey = '';
    for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const low = p.toLowerCase();
        if (low === 'ctrl' || low === 'control') { if (!mods.includes('Ctrl')) mods.push('Ctrl'); }
        else if (low === 'alt' || low === 'option') { if (!mods.includes('Alt')) mods.push('Alt'); }
        else if (low === 'shift') { if (!mods.includes('Shift')) mods.push('Shift'); }
        else if (low === 'meta' || low === 'cmd' || low === 'command' || low === 'win') { if (!mods.includes('Meta')) mods.push('Meta'); }
        else if (!mainKey && /^[A-Za-z0-9\[\]\\;',./`=-]{1,16}$/.test(p)) {
            mainKey = p.length === 1 ? p.toUpperCase() : p;
        } else {
            return fallback;
        }
    }
    if (!mainKey) return fallback;
    const isFn = /^F(?:[1-9]|1[0-2])$/i.test(mainKey);
    const hasPrimaryMod = mods.includes('Ctrl') || mods.includes('Alt') || mods.includes('Meta');
    if (!isFn && !hasPrimaryMod) return fallback;
    const orderedMods = ['Ctrl', 'Alt', 'Shift', 'Meta'].filter((m) => mods.includes(m));
    return orderedMods.concat(isFn ? mainKey.toUpperCase() : mainKey).join('+');
}

function sanitizeShortcutsMap(raw) {
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const out = {};
    const keys = Object.keys(AGY_DEFAULT_SHORTCUTS);
    for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        out[k] = Object.prototype.hasOwnProperty.call(src, k)
            ? sanitizeShortcutCombo(src[k], AGY_DEFAULT_SHORTCUTS[k])
            : AGY_DEFAULT_SHORTCUTS[k];
    }
    return out;
}

const AGY_UI_FONT_PRESETS = Object.freeze([
    { id: 'default', label: 'Стандарт', labelEn: 'Default' },
    { id: 'Inter', label: 'Inter', labelEn: 'Inter' },
    { id: 'Geist', label: 'Geist', labelEn: 'Geist' },
    { id: 'Segoe UI', label: 'Segoe UI', labelEn: 'Segoe UI' },
    { id: 'IBM Plex Sans', label: 'IBM Plex Sans', labelEn: 'IBM Plex Sans' }
]);

const AGY_CODE_FONT_PRESETS = Object.freeze([
    { id: 'default', label: 'Стандарт', labelEn: 'Default' },
    { id: 'JetBrains Mono', label: 'JetBrains Mono', labelEn: 'JetBrains Mono' },
    { id: 'Fira Code', label: 'Fira Code', labelEn: 'Fira Code' },
    { id: 'Cascadia Code', label: 'Cascadia Code', labelEn: 'Cascadia Code' },
    { id: 'Geist Mono', label: 'Geist Mono', labelEn: 'Geist Mono' }
]);

function sanitizeLocalFontName(raw) {
    if (typeof raw !== 'string') return 'default';
    const clean = raw.trim().replace(/\s+/g, ' ');
    if (!clean || clean.toLowerCase() === 'default') return 'default';
    if (!/^[A-Za-z0-9 _.-]{1,48}$/.test(clean)) return 'default';
    return clean;
}

function decodeCssEscapes(str) {
    if (typeof str !== 'string' || !str.includes('\\')) return str || '';
    return str
        .replace(/\\\r?\n/g, '')
        .replace(/\\([0-9a-fA-F]{1,6})(?:\r\n|[ \t\r\n\f])?/g, (_, hex) => {
            const cp = parseInt(hex, 16);
            if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return '\ufffd';
            return String.fromCodePoint(cp);
        })
        .replace(/\\([^\r\n0-9a-fA-F])/g, '$1');
}

function findCssBalancedEnd(str, startIdx, openChar, closeChar) {
    let depth = 1;
    let quote = '';
    for (let i = startIdx; i < str.length; i++) {
        const ch = str[i];
        if (ch === '\\') {
            i++;
            continue;
        }
        if (quote) {
            if (ch === quote) quote = '';
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
        } else if (ch === openChar) {
            depth++;
        } else if (ch === closeChar) {
            depth--;
            if (depth === 0) return i;
        }
    }
    return str.length;
}

function findCssAtRuleEnd(str, startIdx) {
    let parenDepth = 0;
    let quote = '';
    for (let i = startIdx; i < str.length; i++) {
        const ch = str[i];
        if (ch === '\\') {
            i++;
            continue;
        }
        if (quote) {
            if (ch === quote) quote = '';
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
        } else if (ch === '(') {
            parenDepth++;
        } else if (ch === ')') {
            if (parenDepth > 0) parenDepth--;
        } else if (parenDepth === 0 && ch === ';') {
            return i + 1;
        } else if (parenDepth === 0 && ch === '{') {
            const blockEnd = findCssBalancedEnd(str, i + 1, '{', '}');
            return Math.min(str.length, blockEnd + 1);
        }
    }
    return str.length;
}

const AGY_SAFE_CSS_DATA_URI_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const AGY_CSS_AT_RULE_RE = /(?:@|\\0*40(?:\r\n|[ \t\r\n\f])?|\\@)((?:\\[0-9a-fA-F]{1,6}(?:\r\n|[ \t\r\n\f])?|\\[^\r\n]|[A-Za-z0-9_-])+)/g;
const AGY_CSS_FUNC_RE = /((?:\\[0-9a-fA-F]{1,6}(?:\r\n|[ \t\r\n\f])?|\\[^\r\n]|[A-Za-z0-9_-])+)\s*\(/g;

function sanitizeCustomCss(raw) {
    if (typeof raw !== 'string') return '';
    let css = raw.replace(/\r\n/g, '\n').replace(/\0/g, '').slice(0, 16384);
    css = css.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, '');
    css = css.replace(/<\s*\/?\s*style[^>]*>?/gi, '');

    let out = '';
    let cursor = 0;
    AGY_CSS_AT_RULE_RE.lastIndex = 0;
    let m;
    while ((m = AGY_CSS_AT_RULE_RE.exec(css)) !== null) {
        if (m.index < cursor) continue;
        const atName = decodeCssEscapes(m[1]).toLowerCase();
        if (atName === 'import' || atName === 'charset' || atName === 'namespace') {
            out += css.slice(cursor, m.index);
            cursor = findCssAtRuleEnd(css, m.index + m[0].length);
            AGY_CSS_AT_RULE_RE.lastIndex = cursor;
        }
    }
    out += css.slice(cursor);
    css = out;

    out = '';
    cursor = 0;
    AGY_CSS_FUNC_RE.lastIndex = 0;
    while ((m = AGY_CSS_FUNC_RE.exec(css)) !== null) {
        if (m.index < cursor) continue;
        const fnName = decodeCssEscapes(m[1]).trim().toLowerCase();
        if (fnName === 'image-set' || fnName === '-webkit-image-set' || fnName === 'expression' || fnName === 'src') {
            const openEnd = m.index + m[0].length;
            const closeIdx = findCssBalancedEnd(css, openEnd, '(', ')');
            out += css.slice(cursor, m.index) + 'none';
            cursor = Math.min(css.length, closeIdx + 1);
            AGY_CSS_FUNC_RE.lastIndex = cursor;
        } else if (fnName === 'url') {
            const openEnd = m.index + m[0].length;
            const closeIdx = findCssBalancedEnd(css, openEnd, '(', ')');
            let inner = css.slice(openEnd, closeIdx).trim();
            if ((inner.startsWith('"') && inner.endsWith('"')) || (inner.startsWith("'") && inner.endsWith("'"))) {
                inner = inner.slice(1, -1);
            }
            const decodedUri = decodeCssEscapes(inner).replace(/\s+/g, '');
            if (AGY_SAFE_CSS_DATA_URI_RE.test(decodedUri)) {
                out += css.slice(cursor, Math.min(css.length, closeIdx + 1));
            } else {
                out += css.slice(cursor, m.index) + 'url(about:invalid)';
            }
            cursor = Math.min(css.length, closeIdx + 1);
            AGY_CSS_FUNC_RE.lastIndex = cursor;
        }
    }
    out += css.slice(cursor);
    css = out;

    css = css.replace(/(?:^|[;\s{}])(?:-moz-binding|behavior)\s*:[^;{}]*/gi, '');
    css = css.replace(/<\s*\/?\s*style[^>]*>?/gi, '');
    return css.trim();
}

function readCookieValue(name) {
    try {
        if (typeof document === 'undefined' || typeof document.cookie !== 'string' || !document.cookie) return null;
        const prefix = name + '=';
        const parts = document.cookie.split(';');
        for (let i = 0; i < parts.length; i++) {
            const p = parts[i].trim();
            if (p.startsWith(prefix)) {
                return decodeURIComponent(p.slice(prefix.length));
            }
        }
    } catch {}
    return null;
}

function writeCookieValue(name, value) {
    try {
        if (typeof document !== 'undefined') {
            document.cookie = `${name}=${encodeURIComponent(String(value))}; path=/; max-age=31536000; SameSite=Lax`;
            return true;
        }
    } catch {}
    return false;
}

function readPersistentKey(key) {
    try {
        if (typeof window !== 'undefined' && window.__antigravity_studio_storage && typeof window.__antigravity_studio_storage.getItemSync === 'function') {
            const v = window.__antigravity_studio_storage.getItemSync(key);
            if (v !== null && v !== undefined && v !== '') return String(v);
        }
    } catch {}

    const fromCookie = readCookieValue(key);
    if (fromCookie !== null && fromCookie !== '') return fromCookie;

    try {
        if (typeof localStorage !== 'undefined') {
            const v = localStorage.getItem(key);
            if (v !== null && v !== '') return v;
        }
    } catch {}

    return null;
}

const AGY_COOKIE_MIRROR_KEYS = new Set([AGY_UI_LANG_STORAGE_KEY, AGY_SETTINGS_STORAGE_KEY]);

function writePersistentKey(key, value) {
    const strVal = String(value);
    try {
        if (typeof window !== 'undefined' && window.__antigravity_studio_storage && typeof window.__antigravity_studio_storage.setItem === 'function') {
            window.__antigravity_studio_storage.setItem(key, strVal);
        }
    } catch {}

    if (AGY_COOKIE_MIRROR_KEYS.has(key) && strVal.length <= 3500) {
        writeCookieValue(key, strVal);
    }

    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(key, strVal);
        }
    } catch {}
}

function sanitizeAgySettings(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const uiLang = typeof src.uiLang === 'string' && VALID_UI_LANGS.has(src.uiLang) ? src.uiLang : 'auto';
    const rawScale = src.chatFontScale !== undefined && src.chatFontScale !== null ? String(src.chatFontScale) : '100';
    const fontScale = VALID_FONT_SCALES.has(rawScale) ? rawScale : '100';
    const theme = typeof src.theme === 'string' && VALID_THEMES.has(src.theme) ? src.theme : 'default';
    const accent = typeof src.accent === 'string' && VALID_ACCENTS.has(src.accent) ? src.accent : 'blue';
    const wallpaper = typeof src.wallpaper === 'string' && VALID_WALLPAPERS.has(src.wallpaper) ? src.wallpaper : 'none';
    const rawWpOp = src.wallpaperOpacity !== undefined && src.wallpaperOpacity !== null ? String(src.wallpaperOpacity) : '35';
    const wallpaperOpacity = VALID_WALLPAPER_OPACITIES.has(rawWpOp) ? rawWpOp : '35';
    const rawWpBlur = src.wallpaperBlur !== undefined && src.wallpaperBlur !== null ? String(src.wallpaperBlur) : '0';
    const wallpaperBlur = VALID_WALLPAPER_BLURS.has(rawWpBlur) ? rawWpBlur : '0';
    const ambientFx = typeof src.ambientFx === 'string' && VALID_AMBIENT_FX.has(src.ambientFx) ? src.ambientFx : 'none';
    const ambientIntensity = typeof src.ambientIntensity === 'string' && VALID_AMBIENT_INTENSITIES.has(src.ambientIntensity)
        ? src.ambientIntensity
        : 'medium';
    const dailyTokenBudget = typeof src.dailyTokenBudget === 'string' && VALID_DAILY_BUDGETS.has(src.dailyTokenBudget)
        ? src.dailyTokenBudget
        : 'off';
    const crtBloom = typeof src.crtBloom === 'string' && VALID_CRT_BLOOM.has(src.crtBloom)
        ? src.crtBloom
        : 'off';
    const completionSound = typeof src.completionSound === 'string' && VALID_COMPLETION_SOUNDS.has(src.completionSound)
        ? src.completionSound
        : 'off';
    let composerFx = typeof src.composerFx === 'string' && VALID_COMPOSER_FX.has(src.composerFx)
        ? src.composerFx
        : (src.composerGlow ? 'prism-spin' : 'off');
    if (src.composerFx === undefined && src.composerGlow === false) {
        composerFx = 'off';
    }
    return {
        uiLang,
        secretGuard: src.secretGuard === undefined ? true : Boolean(src.secretGuard),
        customSecretWords: sanitizeCustomSecretWords(src.customSecretWords),
        memorySaver: src.memorySaver === undefined ? true : Boolean(src.memorySaver),
        pauseFxOnBlur: src.pauseFxOnBlur === undefined ? true : Boolean(src.pauseFxOnBlur),
        zenFocus: Boolean(src.zenFocus),
        calmDiffs: src.calmDiffs === undefined ? true : Boolean(src.calmDiffs),
        filmGrain: Boolean(src.filmGrain),
        completionSound,
        soundSmartOnly: src.soundSmartOnly === undefined ? true : Boolean(src.soundSmartOnly),
        hideUpgradeBanner: Boolean(src.hideUpgradeBanner),
        hideMicButton: Boolean(src.hideMicButton),
        chatFontScale: fontScale,
        uiFont: sanitizeLocalFontName(src.uiFont),
        codeFont: sanitizeLocalFontName(src.codeFont),
        codeLigatures: src.codeLigatures === undefined ? true : Boolean(src.codeLigatures),
        codeFolding: src.codeFolding === undefined ? true : Boolean(src.codeFolding),
        codePreview: src.codePreview === undefined ? true : Boolean(src.codePreview),
        turnNav: src.turnNav === undefined ? true : Boolean(src.turnNav),
        quickChips: src.quickChips === undefined ? true : Boolean(src.quickChips),
        theme,
        customBg: sanitizeHexColor(src.customBg, AGY_DEFAULT_SETTINGS.customBg),
        customSurface: sanitizeHexColor(src.customSurface, AGY_DEFAULT_SETTINGS.customSurface),
        customAccent: sanitizeHexColor(src.customAccent, AGY_DEFAULT_SETTINGS.customAccent),
        customIsLight: Boolean(src.customIsLight),
        accent,
        wallpaper,
        wallpaperOpacity,
        wallpaperBlur,
        ambientFx,
        ambientIntensity,
        composerFx,
        composerGlow: composerFx !== 'off',
        specularGlass: Boolean(src.specularGlass),
        crtBloom,
        cursorGlow: Boolean(src.cursorGlow),
        typingSparks: Boolean(src.typingSparks),
        promptTokens: src.promptTokens === undefined ? true : Boolean(src.promptTokens),
        commandShield: src.commandShield === undefined ? true : Boolean(src.commandShield),
        privacyCurtain: Boolean(src.privacyCurtain),
        sidebarBeam: src.sidebarBeam === undefined ? true : Boolean(src.sidebarBeam),
        timeOfDayTheme: Boolean(src.timeOfDayTheme),
        chatBookmarks: src.chatBookmarks === undefined ? true : Boolean(src.chatBookmarks),
        sessionStats: src.sessionStats === undefined ? true : Boolean(src.sessionStats),
        dailyTokenBudget,
        shortcuts: sanitizeShortcutsMap(src.shortcuts),
        autoCheckUpdates: src.autoCheckUpdates === undefined ? true : Boolean(src.autoCheckUpdates)
    };
}

let currentAgySettings = sanitizeAgySettings(AGY_DEFAULT_SETTINGS);

function loadAgySettings() {
    try {
        const raw = readPersistentKey(AGY_SETTINGS_STORAGE_KEY);
        if (raw) {
            currentAgySettings = sanitizeAgySettings(JSON.parse(raw));
            return currentAgySettings;
        }
    } catch {}
    currentAgySettings = sanitizeAgySettings(AGY_DEFAULT_SETTINGS);
    return currentAgySettings;
}

loadAgySettings();

function getAgySettings() {
    return Object.assign({}, currentAgySettings);
}

function updateAgySettings(patch, persist = true) {
    const prev = currentAgySettings;
    const merged = Object.assign({}, prev, patch || {});
    if (patch && patch.shortcuts && typeof patch.shortcuts === 'object') {
        merged.shortcuts = Object.assign({}, prev.shortcuts || AGY_DEFAULT_SHORTCUTS, patch.shortcuts);
    }
    currentAgySettings = sanitizeAgySettings(merged);

    if (persist) {
        writePersistentKey(AGY_SETTINGS_STORAGE_KEY, JSON.stringify(currentAgySettings));
        if (prev.uiLang !== currentAgySettings.uiLang) {
            writePersistentKey(AGY_UI_LANG_STORAGE_KEY, currentAgySettings.uiLang);
        }
        if (typeof broadcastSettingsToSubframes === 'function') {
            broadcastSettingsToSubframes(currentAgySettings);
        }
    }

    if (prev.uiLang !== currentAgySettings.uiLang && typeof refreshStudioLanguageUi === 'function') {
        refreshStudioLanguageUi();
    }
    if (typeof applyZenUiStyles === 'function') {
        applyZenUiStyles(currentAgySettings);
    }
    if (typeof applyVisualSuite === 'function') {
        applyVisualSuite(currentAgySettings);
    }
    if (typeof syncSecretGuardState === 'function') {
        syncSecretGuardState(currentAgySettings.secretGuard);
    }
    if (typeof syncNeuralPulseState === 'function') {
        syncNeuralPulseState(currentAgySettings.wallpaper === 'neural-matrix' || currentAgySettings.wallpaper === 'hyperspace-warp');
    }
    if (typeof syncPromptMeterState === 'function') {
        syncPromptMeterState(currentAgySettings.promptTokens !== false);
    }
    if (typeof syncPrivacyShieldState === 'function') {
        syncPrivacyShieldState(currentAgySettings.commandShield !== false, Boolean(currentAgySettings.privacyCurtain));
    }
    if (typeof syncSidebarPulseState === 'function') {
        syncSidebarPulseState(currentAgySettings.sidebarBeam !== false);
    }
    if (typeof syncChatToolsState === 'function') {
        syncChatToolsState(currentAgySettings.chatBookmarks !== false);
    }
    if (typeof syncSessionStatsState === 'function') {
        syncSessionStatsState(currentAgySettings.sessionStats !== false);
    }
    if (typeof syncCodePreviewState === 'function') {
        syncCodePreviewState(currentAgySettings.codePreview !== false);
    }
    if (typeof syncQuickChipsState === 'function') {
        syncQuickChipsState(currentAgySettings.quickChips !== false);
    }
    if (typeof syncSoundFxState === 'function') {
        syncSoundFxState(currentAgySettings.completionSound || 'off', currentAgySettings.soundSmartOnly !== false);
    }
    if (typeof syncAgyUpdatePolling === 'function') {
        syncAgyUpdatePolling(currentAgySettings.autoCheckUpdates !== false);
    }
    if (typeof syncNativeSettingsPage === 'function') {
        syncNativeSettingsPage(true);
    }

    return getAgySettings();
}

function exportAgySettingsJson() {
    const payload = {
        format: 'antigravity-studio-settings',
        schema: 1,
        version: typeof AGY_STUDIO_VERSION === 'string' ? AGY_STUDIO_VERSION : '',
        settings: getAgySettings()
    };
    return JSON.stringify(payload, null, 2);
}

function importAgySettingsJson(rawText) {
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    try {
        const parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return { ok: false, error: isRu ? 'Некорректный JSON настроек' : 'Invalid settings JSON' };
        }
        const cfgObj = parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)
            ? parsed.settings
            : parsed;
        const nextSettings = updateAgySettings(sanitizeAgySettings(cfgObj), true);
        return { ok: true, settings: nextSettings };
    } catch (e) {
        return { ok: false, error: (e && e.message) || (isRu ? 'Ошибка разбора JSON' : 'JSON parse error') };
    }
}

const AGY_STYLE_CODE_PREFIX = 'AGY-STYLE:';
const AGY_STYLE_CODE_KEYS = [
    'theme', 'customBg', 'customSurface', 'customAccent', 'customIsLight',
    'accent', 'wallpaper', 'wallpaperOpacity', 'wallpaperBlur',
    'ambientFx', 'ambientIntensity', 'composerFx', 'composerGlow', 'specularGlass', 'crtBloom',
    'filmGrain', 'calmDiffs', 'cursorGlow', 'typingSparks',
    'timeOfDayTheme', 'chatFontScale', 'uiFont', 'codeFont',
    'codeLigatures', 'hideMicButton'
];

let currentAgyCustomCss = '';

function loadCustomCss() {
    const raw = readPersistentKey(AGY_CUSTOM_CSS_STORAGE_KEY);
    currentAgyCustomCss = sanitizeCustomCss(raw || '');
    return currentAgyCustomCss;
}
loadCustomCss();

function getCustomCss() {
    return currentAgyCustomCss;
}

function setCustomCss(rawCss, persist = true) {
    currentAgyCustomCss = sanitizeCustomCss(rawCss || '');
    if (persist) {
        writePersistentKey(AGY_CUSTOM_CSS_STORAGE_KEY, currentAgyCustomCss);
    }
    if (typeof applyCustomCssStyle === 'function') {
        applyCustomCssStyle(currentAgyCustomCss);
    }
    return currentAgyCustomCss;
}

function agyBase64UrlEncode(str) {
    const utf8 = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    let out = '';
    for (let i = 0; i < utf8.length; i += 3) {
        const b0 = utf8.charCodeAt(i);
        const has1 = i + 1 < utf8.length;
        const has2 = i + 2 < utf8.length;
        const b1 = has1 ? utf8.charCodeAt(i + 1) : 0;
        const b2 = has2 ? utf8.charCodeAt(i + 2) : 0;
        const n = (b0 << 16) | (b1 << 8) | b2;
        out += chars[(n >> 18) & 63];
        out += chars[(n >> 12) & 63];
        if (has1) out += chars[(n >> 6) & 63];
        if (has2) out += chars[n & 63];
    }
    return out;
}

function agyBase64UrlDecode(b64) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const clean = String(b64 || '').replace(/[^A-Za-z0-9\-_]/g, '');
    if (!clean) return '';
    let bin = '';
    for (let i = 0; i < clean.length; i += 4) {
        const c0 = chars.indexOf(clean[i]);
        const c1 = i + 1 < clean.length ? chars.indexOf(clean[i + 1]) : -1;
        const c2 = i + 2 < clean.length ? chars.indexOf(clean[i + 2]) : -1;
        const c3 = i + 3 < clean.length ? chars.indexOf(clean[i + 3]) : -1;
        if (c0 < 0 || c1 < 0) break;
        bin += String.fromCharCode(((c0 << 2) | (c1 >> 4)) & 255);
        if (c2 >= 0) bin += String.fromCharCode((((c1 & 15) << 4) | (c2 >> 2)) & 255);
        if (c3 >= 0) bin += String.fromCharCode((((c2 & 3) << 6) | c3) & 255);
    }
    let pct = '';
    for (let i = 0; i < bin.length; i++) {
        pct += '%' + bin.charCodeAt(i).toString(16).padStart(2, '0');
    }
    return decodeURIComponent(pct);
}

function encodeStyleCode(settingsOverride, includeCss = true) {
    const cfg = settingsOverride ? sanitizeAgySettings(settingsOverride) : getAgySettings();
    const compact = {};
    for (let i = 0; i < AGY_STYLE_CODE_KEYS.length; i++) {
        const k = AGY_STYLE_CODE_KEYS[i];
        if (cfg[k] !== AGY_DEFAULT_SETTINGS[k]) {
            compact[k] = cfg[k];
        }
    }
    const payload = { v: 2, s: compact };
    if (includeCss) {
        const css = getCustomCss();
        if (css && css.length <= 4096) payload.css = css;
    }
    return AGY_STYLE_CODE_PREFIX + agyBase64UrlEncode(JSON.stringify(payload));
}

function decodeStyleCode(rawCode) {
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    try {
        const trimmed = String(rawCode || '').trim();
        if (!trimmed.startsWith(AGY_STYLE_CODE_PREFIX)) {
            return { ok: false, error: isRu ? 'Код стиля должен начинаться с AGY-STYLE:' : 'Style code must start with AGY-STYLE:' };
        }
        const jsonStr = agyBase64UrlDecode(trimmed.slice(AGY_STYLE_CODE_PREFIX.length));
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== 'object' || typeof parsed.s !== 'object' || Array.isArray(parsed.s)) {
            return { ok: false, error: isRu ? 'Некорректный формат кода стиля' : 'Invalid style code format' };
        }
        const patch = {};
        for (let i = 0; i < AGY_STYLE_CODE_KEYS.length; i++) {
            const k = AGY_STYLE_CODE_KEYS[i];
            patch[k] = Object.prototype.hasOwnProperty.call(parsed.s, k) ? parsed.s[k] : AGY_DEFAULT_SETTINGS[k];
        }
        const sanitized = sanitizeAgySettings(patch);
        const css = typeof parsed.css === 'string' ? sanitizeCustomCss(parsed.css) : '';
        return {
            ok: true,
            patch: sanitized,
            rawFields: Object.keys(parsed.s),
            css,
            hasCustomCss: Boolean(css)
        };
    } catch (e) {
        return { ok: false, error: (e && e.message) || (isRu ? 'Ошибка декодирования кода стиля' : 'Failed to decode style code') };
    }
}

function applyStyleCode(rawCode) {
    const decoded = decodeStyleCode(rawCode);
    if (!decoded.ok) return decoded;
    const patch = {};
    for (let i = 0; i < AGY_STYLE_CODE_KEYS.length; i++) {
        const k = AGY_STYLE_CODE_KEYS[i];
        patch[k] = decoded.patch[k];
    }
    const next = updateAgySettings(patch, true);
    if (decoded.hasCustomCss) {
        setCustomCss(decoded.css, true);
    }
    return { ok: true, settings: next, hasCustomCss: decoded.hasCustomCss };
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_settings = {
        get: getAgySettings,
        update: (patch) => updateAgySettings(patch, true),
        reset: () => {
            setCustomCss('', true);
            return updateAgySettings(AGY_DEFAULT_SETTINGS, true);
        },
        exportJson: exportAgySettingsJson,
        importJson: importAgySettingsJson,
        encodeStyleCode,
        decodeStyleCode,
        applyStyleCode,
        getCustomCss,
        setCustomCss: (css) => setCustomCss(css, true)
    };
}
