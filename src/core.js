// Antigravity Studio lightweight core (auto-adaptive EN/RU mod UI + shared DOM helpers)
// Never translates or mutates Google Antigravity's native UI text.

const AGY_CYRILLIC_RE = /[\u0410-\u044F\u0401\u0451]/;
let agyCachedAutoLang = '';

function detectAntigravityNativeLang() {
    try {
        if (typeof document !== 'undefined') {
            const htmlLang = String((document.documentElement && document.documentElement.lang) || '').trim().toLowerCase();
            if (htmlLang.startsWith('ru')) {
                agyCachedAutoLang = 'ru';
                return 'ru';
            }

            // Inspect official Antigravity chrome markers (excluding Antigravity Studio's own widgets and user chat content)
            if (document.querySelectorAll) {
                const probeSelectors = [
                    '[data-testid="settings-nav-item-General"]',
                    '[data-testid="settings-nav-item-Appearance"]',
                    '[data-testid="settings-sidebar"] button',
                    'aside button, aside a',
                    'textarea[placeholder], [data-placeholder]'
                ];
                let sawCyrillic = false;
                let sawLatin = false;
                for (let s = 0; s < probeSelectors.length; s++) {
                    const nodes = document.querySelectorAll(probeSelectors[s]);
                    const cap = Math.min(nodes.length, 24);
                    for (let i = 0; i < cap; i++) {
                        const el = nodes[i];
                        if (!el || (el.closest && el.closest('[data-agy-native-settings="1"], [id^="antigravity-studio-"], [data-testid="conversation-view"], [data-testid="agent-response"], [data-testid="user-message-content"]'))) continue;
                        const txt = String(
                            (el.getAttribute && (el.getAttribute('placeholder') || el.getAttribute('data-placeholder') || el.getAttribute('aria-label'))) ||
                            el.textContent || ''
                        ).trim();
                        if (!txt || txt.length > 90) continue;
                        if (AGY_CYRILLIC_RE.test(txt)) { sawCyrillic = true; break; }
                        if (/[A-Za-z]{3,}/.test(txt)) sawLatin = true;
                    }
                    if (sawCyrillic) break;
                }
                if (sawCyrillic) {
                    agyCachedAutoLang = 'ru';
                    return 'ru';
                }
                if (sawLatin && htmlLang && !htmlLang.startsWith('ru') && htmlLang !== 'und') {
                    agyCachedAutoLang = 'en';
                    return 'en';
                }
            }

            if (agyCachedAutoLang) return agyCachedAutoLang;
            if (htmlLang && !htmlLang.startsWith('ru') && htmlLang !== 'und') {
                return 'en';
            }
        }
    } catch {}

    try {
        if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
            if (navigator.language.toLowerCase().startsWith('ru')) return 'ru';
        }
    } catch {}

    return 'en';
}

function getSavedUiLang() {
    const cfg = typeof getAgySettings === 'function' ? getAgySettings() : null;
    const pref = cfg && typeof cfg.uiLang === 'string' ? cfg.uiLang : 'auto';
    return (pref === 'en' || pref === 'ru') ? pref : 'auto';
}

function getEffectiveUiLang() {
    const pref = getSavedUiLang();
    if (pref === 'ru' || pref === 'en') return pref;
    return detectAntigravityNativeLang();
}

function isRussianMode() {
    return getEffectiveUiLang() === 'ru';
}

function isEnglishMode() {
    return !isRussianMode();
}

function getSavedLanguage() {
    return getEffectiveUiLang();
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_get_lang = getEffectiveUiLang;
}

// Shared lightweight DOM & Meta Lexical composer helpers across UI modules
function isAgyTopFrame() {
    try {
        return typeof window !== 'undefined' && window.self === window.top;
    } catch {
        return false;
    }
}

function clearAgyNodeChildren(el) {
    if (!el) return;
    while (el.firstChild) {
        if (typeof el.removeChild === 'function') el.removeChild(el.firstChild);
        else break;
    }
}

function writeAgyEditableText(el, rawText, mode) {
    if (!el) return false;
    const chunk = String(rawText == null ? '' : rawText);
    const isAppend = mode === 'append';
    if (isAppend && !chunk) return false;

    try { if (typeof el.focus === 'function') el.focus(); } catch {}

    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
        const prev = String(el.value || '');
        const sep = isAppend && prev && !/\s$/.test(prev) && !/^\s/.test(chunk) ? ' ' : '';
        const nextVal = isAppend ? (prev + sep + chunk) : chunk;
        try {
            const proto = el.tagName === 'TEXTAREA'
                ? (typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null)
                : (typeof HTMLInputElement !== 'undefined' ? HTMLInputElement.prototype : null);
            const desc = proto && Object.getOwnPropertyDescriptor(proto, 'value');
            if (desc && typeof desc.set === 'function') desc.set.call(el, nextVal);
            else el.value = nextVal;
        } catch {
            el.value = nextVal;
        }
        try {
            if (typeof Event === 'function' && typeof el.dispatchEvent === 'function') {
                el.dispatchEvent(new Event('input', { bubbles: true }));
                if (!isAppend) el.dispatchEvent(new Event('change', { bubbles: true }));
            }
        } catch {}
        return true;
    }

    if (el.isContentEditable || (el.getAttribute && el.getAttribute('contenteditable') === 'true')) {
        const prev = String(el.textContent || '');
        const sep = isAppend && prev.trim().length > 0 && !/\s$/.test(prev) && !/^\s/.test(chunk) ? ' ' : '';
        const payload = isAppend ? (sep + chunk) : chunk;

        try {
            if (typeof window !== 'undefined' && typeof window.getSelection === 'function' &&
                typeof document !== 'undefined' && typeof document.createRange === 'function') {
                const range = document.createRange();
                range.selectNodeContents(el);
                if (isAppend) range.collapse(false);
                const sel = window.getSelection();
                if (sel) {
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
            }
        } catch {}

        // Path A: Chromium execCommand('insertText') — Lexical reconciles asynchronously on microtask
        try {
            if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
                if (document.execCommand('insertText', false, payload)) {
                    return true;
                }
            }
        } catch {}

        // Path B: Synthetic ClipboardEvent('paste') — Lexical handles PASTE_COMMAND and calls preventDefault()
        try {
            if (typeof el.dispatchEvent === 'function' && typeof ClipboardEvent === 'function' && typeof DataTransfer === 'function') {
                const dt = new DataTransfer();
                dt.setData('text/plain', payload);
                const pasteEv = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt });
                el.dispatchEvent(pasteEv);
                if (pasteEv.defaultPrevented) {
                    return true;
                }
            }
        } catch {}

        // Path C: Non-Lexical plain contenteditable / mock test DOM fallback
        el.textContent = isAppend ? (prev + payload) : chunk;
        try {
            if (typeof Event === 'function' && typeof el.dispatchEvent === 'function') {
                el.dispatchEvent(new Event('input', { bubbles: true }));
            }
        } catch {}
        return true;
    }
    return false;
}

// ============================================================================
// Core v2 Microkernel: Unified DOM Mutation Bus + Focus/Visibility Scheduler
// Replaces 5-6 independent document.body MutationObservers and scattered timers
// with 1 dynamically-configured MutationObserver and 1 focus-aware tick loop.
// ============================================================================

const agyKernelState = {
    domSubs: new Map(), // id -> { fn, childList, characterData, characterDataOldValue, attributes, attributeFilter, immediate }
    domObserver: null,
    domConfigSig: '',
    pendingMutations: [],
    flushScheduled: false,
    tasks: new Map(), // id -> { intervalMs, fn, runWhenHidden, blurMultiplier, lastRun }
    tickTimer: 0,
    activitySubs: new Map(), // id -> fn(activeState)
    windowFocused: true,
    lowPowerBattery: false,
    lifecycleBound: false
};

function agyIsWindowActive() {
    const hidden = typeof document !== 'undefined' && Boolean(document.hidden);
    return !hidden && agyKernelState.windowFocused;
}

function agyGetActivitySnapshot() {
    const hidden = typeof document !== 'undefined' && Boolean(document.hidden);
    return {
        hidden,
        focused: agyKernelState.windowFocused,
        active: !hidden && agyKernelState.windowFocused,
        lowPower: agyKernelState.lowPowerBattery
    };
}

function agyNotifyActivitySubs() {
    const snap = agyGetActivitySnapshot();
    agyKernelState.activitySubs.forEach((fn) => {
        try { fn(snap); } catch {}
    });
}

function agyEnsureKernelLifecycle() {
    if (agyKernelState.lifecycleBound || typeof document === 'undefined') return;
    agyKernelState.lifecycleBound = true;
    try {
        if (typeof document.hasFocus === 'function') {
            agyKernelState.windowFocused = document.hasFocus() !== false;
        }
    } catch {}
    if (typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', () => agyNotifyActivitySubs());
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('focus', () => {
            if (!agyKernelState.windowFocused) {
                agyKernelState.windowFocused = true;
                agyNotifyActivitySubs();
            }
        }, { passive: true });
        window.addEventListener('blur', () => {
            if (agyKernelState.windowFocused) {
                agyKernelState.windowFocused = false;
                agyNotifyActivitySubs();
            }
        }, { passive: true });
    }
    try {
        if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
            navigator.getBattery().then((bat) => {
                if (!bat) return;
                const syncBat = () => {
                    const nextLow = !bat.charging && typeof bat.level === 'number' && bat.level <= 0.25;
                    if (nextLow !== agyKernelState.lowPowerBattery) {
                        agyKernelState.lowPowerBattery = nextLow;
                        agyNotifyActivitySubs();
                    }
                };
                syncBat();
                if (typeof bat.addEventListener === 'function') {
                    bat.addEventListener('chargingchange', syncBat);
                    bat.addEventListener('levelchange', syncBat);
                }
            }).catch(() => {});
        }
    } catch {}
}

function agySubscribeWindowActivity(id, fn) {
    if (!id || typeof fn !== 'function') return;
    agyEnsureKernelLifecycle();
    agyKernelState.activitySubs.set(String(id), fn);
}

function agyUnsubscribeWindowActivity(id) {
    agyKernelState.activitySubs.delete(String(id));
}

function agyFlushBatchedDomMutations() {
    agyKernelState.flushScheduled = false;
    if (agyKernelState.pendingMutations.length === 0) return;
    const batch = agyKernelState.pendingMutations;
    agyKernelState.pendingMutations = [];
    agyKernelState.domSubs.forEach((sub) => {
        if (sub.immediate) return;
        try { sub.fn(batch); } catch {}
    });
}

function agyReconfigureDomObserver() {
    if (typeof document === 'undefined' || !document.body || typeof MutationObserver !== 'function') return;
    if (agyKernelState.domSubs.size === 0) {
        if (agyKernelState.domObserver) {
            try { agyKernelState.domObserver.disconnect(); } catch {}
            agyKernelState.domObserver = null;
            agyKernelState.domConfigSig = '';
        }
        agyKernelState.pendingMutations = [];
        return;
    }

    let needChildList = false;
    let needCharData = false;
    let needCharDataOld = false;
    let needAttributes = false;
    let wildcardAttrs = false;
    const attrSet = new Set();

    agyKernelState.domSubs.forEach((sub) => {
        if (sub.childList) needChildList = true;
        if (sub.characterData) needCharData = true;
        if (sub.characterDataOldValue) { needCharData = true; needCharDataOld = true; }
        if (sub.attributes) {
            needAttributes = true;
            if (Array.isArray(sub.attributeFilter) && sub.attributeFilter.length > 0) {
                for (let i = 0; i < sub.attributeFilter.length; i++) attrSet.add(sub.attributeFilter[i]);
            } else {
                wildcardAttrs = true;
            }
        }
    });

    if (!needChildList && !needCharData && !needAttributes) needChildList = true;
    const attrList = needAttributes && !wildcardAttrs ? Array.from(attrSet).sort() : null;
    const sig = `${needChildList ? 1 : 0}|${needCharData ? 1 : 0}|${needCharDataOld ? 1 : 0}|${needAttributes ? 1 : 0}|${attrList ? attrList.join(',') : '*'}`;
    if (agyKernelState.domObserver && agyKernelState.domConfigSig === sig) return;

    if (agyKernelState.domObserver) {
        try { agyKernelState.domObserver.disconnect(); } catch {}
    }

    const obsOpts = { subtree: true };
    if (needChildList) obsOpts.childList = true;
    if (needCharData) obsOpts.characterData = true;
    if (needCharDataOld) obsOpts.characterDataOldValue = true;
    if (needAttributes) {
        obsOpts.attributes = true;
        if (attrList && attrList.length > 0) obsOpts.attributeFilter = attrList;
    }

    agyKernelState.domObserver = new MutationObserver((mutations) => {
        if (!mutations || mutations.length === 0) return;
        let hasBatchedSub = false;
        agyKernelState.domSubs.forEach((sub) => {
            if (sub.immediate) {
                try { sub.fn(mutations); } catch {}
            } else {
                hasBatchedSub = true;
            }
        });
        if (!hasBatchedSub) return;
        if (agyKernelState.pendingMutations.length < 400) {
            for (let i = 0; i < mutations.length; i++) {
                agyKernelState.pendingMutations.push(mutations[i]);
                if (agyKernelState.pendingMutations.length >= 400) break;
            }
        }
        if (!agyKernelState.flushScheduled) {
            agyKernelState.flushScheduled = true;
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(agyFlushBatchedDomMutations);
            } else if (typeof setTimeout === 'function') {
                const t = setTimeout(agyFlushBatchedDomMutations, 32);
                if (t && typeof t.unref === 'function') t.unref();
            } else {
                agyFlushBatchedDomMutations();
            }
        }
    });

    try {
        agyKernelState.domObserver.observe(document.body, obsOpts);
        agyKernelState.domConfigSig = sig;
    } catch {
        agyKernelState.domObserver = null;
        agyKernelState.domConfigSig = '';
    }
}

function agySubscribeDom(id, opts, fn) {
    if (!id || typeof fn !== 'function') return false;
    const o = opts && typeof opts === 'object' ? opts : {};
    agyKernelState.domSubs.set(String(id), {
        fn,
        childList: o.childList !== false,
        characterData: Boolean(o.characterData),
        characterDataOldValue: Boolean(o.characterDataOldValue),
        attributes: Boolean(o.attributes),
        attributeFilter: Array.isArray(o.attributeFilter) ? o.attributeFilter.slice() : null,
        immediate: Boolean(o.immediate)
    });
    agyReconfigureDomObserver();
    return true;
}

function agyUnsubscribeDom(id) {
    if (agyKernelState.domSubs.delete(String(id))) {
        agyReconfigureDomObserver();
    }
}

function agyRunSchedulerTick() {
    if (agyKernelState.tasks.size === 0) {
        if (agyKernelState.tickTimer) {
            clearInterval(agyKernelState.tickTimer);
            agyKernelState.tickTimer = 0;
        }
        return;
    }
    const now = Date.now();
    const hidden = typeof document !== 'undefined' && Boolean(document.hidden);
    const focused = agyKernelState.windowFocused;
    agyKernelState.tasks.forEach((task) => {
        if (hidden && !task.runWhenHidden) return;
        const mult = !focused && task.blurMultiplier > 1 ? task.blurMultiplier : 1;
        const due = Math.round(task.intervalMs * mult);
        if ((now - task.lastRun) >= due) {
            task.lastRun = now;
            try { task.fn(now); } catch {}
        }
    });
}

function agyScheduleTask(id, intervalMs, fn, opts) {
    if (!id || typeof fn !== 'function') return false;
    agyEnsureKernelLifecycle();
    const o = opts && typeof opts === 'object' ? opts : {};
    const safeMs = Math.max(250, Number(intervalMs) || 1000);
    agyKernelState.tasks.set(String(id), {
        intervalMs: safeMs,
        fn,
        runWhenHidden: Boolean(o.runWhenHidden),
        blurMultiplier: typeof o.blurMultiplier === 'number' && o.blurMultiplier >= 1 ? o.blurMultiplier : 2.5,
        lastRun: Date.now()
    });
    if (!agyKernelState.tickTimer && typeof setInterval === 'function') {
        agyKernelState.tickTimer = setInterval(agyRunSchedulerTick, 350);
        if (agyKernelState.tickTimer && typeof agyKernelState.tickTimer.unref === 'function') {
            agyKernelState.tickTimer.unref();
        }
    }
    return true;
}

function agyUnscheduleTask(id) {
    agyKernelState.tasks.delete(String(id));
    if (agyKernelState.tasks.size === 0 && agyKernelState.tickTimer) {
        clearInterval(agyKernelState.tickTimer);
        agyKernelState.tickTimer = 0;
    }
}

// ============================================================================
// Customizable Keyboard Shortcuts Engine (layout-independent via ev.code)
// ============================================================================

let agyShortcutRecording = false;

const AGY_KEY_DISPLAY_MAP = Object.freeze({
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Space: 'Space',
    Backquote: '`',
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    Semicolon: ';',
    Quote: "'",
    Comma: ',',
    Period: '.',
    Slash: '/'
});

function setStudioShortcutRecording(active) {
    agyShortcutRecording = Boolean(active);
}

function getStudioShortcut(actionId) {
    const cfg = typeof getAgySettings === 'function' ? getAgySettings() : null;
    if (cfg && cfg.shortcuts && Object.prototype.hasOwnProperty.call(cfg.shortcuts, actionId)) {
        return String(cfg.shortcuts[actionId] || '');
    }
    if (typeof AGY_DEFAULT_SHORTCUTS === 'object' && AGY_DEFAULT_SHORTCUTS && Object.prototype.hasOwnProperty.call(AGY_DEFAULT_SHORTCUTS, actionId)) {
        return AGY_DEFAULT_SHORTCUTS[actionId];
    }
    return '';
}

function formatShortcutParts(comboStr) {
    const raw = String(comboStr || '').trim();
    if (!raw) return [];
    return raw.split('+').filter(Boolean).map((p) => AGY_KEY_DISPLAY_MAP[p] || p);
}

function formatShortcutDisplay(comboStr) {
    const parts = formatShortcutParts(comboStr);
    return parts.length ? parts.join('+') : '';
}

function normalizeEventKeyName(ev) {
    if (!ev) return '';
    const code = String(ev.code || '');
    if (/^Key([A-Z])$/.test(code)) return code.slice(3);
    if (/^Digit([0-9])$/.test(code)) return code.slice(5);
    if (/^F(?:[1-9]|1[0-2])$/.test(code)) return code;
    if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight') return code;
    if (Object.prototype.hasOwnProperty.call(AGY_KEY_DISPLAY_MAP, code)) return code;

    const k = String(ev.key || '');
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') return k;
    if (/^F(?:[1-9]|1[0-2])$/i.test(k)) return k.toUpperCase();
    if (/^[a-zA-Z0-9]$/.test(k)) return k.toUpperCase();
    if (k === ' ') return 'Space';
    if (k === '-' || k === '=' || k === '[' || k === ']' || k === '\\' || k === ';' || k === "'" || k === ',' || k === '.' || k === '/' || k === '`') {
        const rev = { '-': 'Minus', '=': 'Equal', '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash', ';': 'Semicolon', "'": 'Quote', ',': 'Comma', '.': 'Period', '/': 'Slash', '`': 'Backquote' };
        return rev[k] || k;
    }
    return '';
}

function captureShortcutFromEvent(ev) {
    if (!ev) return null;
    const k = String(ev.key || '');
    if (k === 'Control' || k === 'Alt' || k === 'Shift' || k === 'Meta') return null;
    const mainKey = normalizeEventKeyName(ev);
    if (!mainKey) return null;
    const mods = [];
    if (ev.ctrlKey) mods.push('Ctrl');
    if (ev.altKey) mods.push('Alt');
    if (ev.shiftKey) mods.push('Shift');
    if (ev.metaKey) mods.push('Meta');
    const isFn = /^F(?:[1-9]|1[0-2])$/.test(mainKey);
    if (!isFn && !ev.ctrlKey && !ev.altKey && !ev.metaKey) return null;
    return mods.concat(mainKey).join('+');
}

function matchesStudioShortcut(ev, actionId) {
    if (!ev || agyShortcutRecording) return false;
    const combo = getStudioShortcut(actionId);
    if (!combo) return false;
    const parts = combo.split('+').filter(Boolean);
    if (parts.length === 0) return false;
    let reqCtrl = false;
    let reqAlt = false;
    let reqShift = false;
    let reqMeta = false;
    let reqKey = '';
    for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (p === 'Ctrl') reqCtrl = true;
        else if (p === 'Alt') reqAlt = true;
        else if (p === 'Shift') reqShift = true;
        else if (p === 'Meta') reqMeta = true;
        else reqKey = p;
    }
    if (!reqKey) return false;
    if (Boolean(ev.ctrlKey) !== reqCtrl) return false;
    if (Boolean(ev.altKey) !== reqAlt) return false;
    if (Boolean(ev.shiftKey) !== reqShift) return false;
    if (Boolean(ev.metaKey) !== reqMeta) return false;
    const pressed = normalizeEventKeyName(ev);
    return pressed.toLowerCase() === reqKey.toLowerCase();
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_shortcuts = {
        get: getStudioShortcut,
        formatParts: formatShortcutParts,
        formatDisplay: formatShortcutDisplay,
        matches: matchesStudioShortcut,
        capture: captureShortcutFromEvent,
        setRecording: setStudioShortcutRecording
    };
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_kernel = {
        subscribeDom: agySubscribeDom,
        unsubscribeDom: agyUnsubscribeDom,
        scheduleTask: agyScheduleTask,
        unscheduleTask: agyUnscheduleTask,
        subscribeActivity: agySubscribeWindowActivity,
        unsubscribeActivity: agyUnsubscribeWindowActivity,
        isWindowActive: agyIsWindowActive,
        getStats: () => ({
            domSubscribers: agyKernelState.domSubs.size,
            scheduledTasks: agyKernelState.tasks.size,
            activitySubscribers: agyKernelState.activitySubs.size,
            observerActive: Boolean(agyKernelState.domObserver),
            domConfigSig: agyKernelState.domConfigSig,
            windowFocused: agyKernelState.windowFocused,
            lowPowerBattery: agyKernelState.lowPowerBattery
        })
    };
}
