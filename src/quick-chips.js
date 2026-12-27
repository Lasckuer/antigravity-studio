// Quick Action Chips + Local Prompt Snippets & Scratchpad (Alt+Shift+Q, 100% local, zero network)
// Renders a native, frameless inline chip strip above the visible chat composer and an anchored
// Snippets & Scratchpad popover styled with Antigravity's own design tokens.
// Automatically hides whenever Settings, modals, or other views cover the chat composer.

const AGY_SNIPPETS_STORAGE_KEY = 'antigravity_studio_snippets_v1';
const AGY_SCRATCHPAD_STORAGE_KEY = 'antigravity_studio_scratchpad_v1';

const AGY_DEFAULT_QUICK_CHIPS = Object.freeze([
    { id: 'builtin-continue', labelRu: 'Продолжай', labelEn: 'Continue', textRu: 'Продолжай', textEn: 'Continue' },
    { id: 'builtin-tests', labelRu: 'Прогони тесты', labelEn: 'Run tests', textRu: 'Прогони тесты и убедись, что всё проходит', textEn: 'Run the test suite and verify everything passes' },
    { id: 'builtin-explain', labelRu: 'Объясни проще', labelEn: 'Explain', textRu: 'Объясни максимально кратко и простыми словами', textEn: 'Explain this briefly in plain words' },
    { id: 'builtin-commit', labelRu: 'Сделай коммит', labelEn: 'Commit', textRu: 'Сделай чистый коммит с понятным описанием изменений', textEn: 'Create a clean commit with a concise summary' }
]);

const AGY_CHIPS_EXCLUDED_ANCESTORS =
    '#antigravity-studio-panel, #antigravity-studio-chips-pop, #antigravity-studio-chips-bar, ' +
    '#antigravity-studio-bm-drawer, #antigravity-studio-stats-pop, [data-agy-native-settings="1"], ' +
    '[data-testid="settings-sidebar"], [role="dialog"], [role="search"], .quick-input-box, ' +
    '.monaco-editor, .xterm, .terminal-container, aside, nav';

const agyChipsState = {
    enabled: false,
    popOpen: false,
    activeTab: 'snippets', // 'snippets' | 'scratchpad'
    snippets: [],
    scratchpad: '',
    scratchpadSaveTimer: 0,
    cachedComposer: null,
    cachedCard: null,
    observedCard: null,
    cardResizeObs: null,
    barEl: null,
    popEl: null,
    posTimer: 0,
    posRaf: 0,
    navCheckTimer: 0,
    eventsBound: false,
    resizeBound: false,
    scrollBound: false
};

function makeChipsSvgIcon(viewBox, paths, size) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = typeof document.createElementNS === 'function'
        ? document.createElementNS(ns, 'svg')
        : document.createElement('span');
    if (typeof svg.setAttribute === 'function') {
        svg.setAttribute('width', String(size || 13));
        svg.setAttribute('height', String(size || 13));
        svg.setAttribute('viewBox', viewBox);
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.7');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
    }
    if (typeof document.createElementNS === 'function') {
        const list = Array.isArray(paths) ? paths : [paths];
        for (let i = 0; i < list.length; i++) {
            const p = document.createElementNS(ns, 'path');
            p.setAttribute('d', list[i]);
            svg.appendChild(p);
        }
    }
    return svg;
}

function loadQuickSnippets() {
    try {
        const raw = typeof readPersistentKey === 'function' ? readPersistentKey(AGY_SNIPPETS_STORAGE_KEY) : null;
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
                agyChipsState.snippets = arr
                    .filter((s) => s && typeof s.label === 'string' && typeof s.text === 'string' && s.label.trim() && s.text.trim())
                    .slice(0, 24)
                    .map((s) => ({
                        id: String(s.id || ('sn-' + Math.random().toString(36).slice(2, 8))),
                        label: s.label.trim().slice(0, 32),
                        text: s.text.trim().slice(0, 2000)
                    }));
                return agyChipsState.snippets;
            }
        }
    } catch {}
    agyChipsState.snippets = [];
    return agyChipsState.snippets;
}

function saveQuickSnippets() {
    if (typeof writePersistentKey === 'function') {
        writePersistentKey(AGY_SNIPPETS_STORAGE_KEY, JSON.stringify(agyChipsState.snippets));
    }
}

function loadScratchpadText() {
    const raw = typeof readPersistentKey === 'function' ? readPersistentKey(AGY_SCRATCHPAD_STORAGE_KEY) : '';
    agyChipsState.scratchpad = String(raw || '').slice(0, 12000);
    return agyChipsState.scratchpad;
}

function flushScratchpadPersist() {
    if (agyChipsState.scratchpadSaveTimer) {
        clearTimeout(agyChipsState.scratchpadSaveTimer);
        agyChipsState.scratchpadSaveTimer = 0;
    }
    if (typeof writePersistentKey === 'function') {
        writePersistentKey(AGY_SCRATCHPAD_STORAGE_KEY, agyChipsState.scratchpad);
    }
}

function setScratchpadText(text, persist = true, debounceMs = 0) {
    const prevHas = agyChipsState.scratchpad.trim().length > 0;
    agyChipsState.scratchpad = String(text || '').slice(0, 12000);
    const nextHas = agyChipsState.scratchpad.trim().length > 0;
    if (prevHas !== nextHas && agyChipsState.barEl) {
        syncScratchpadDotOnBar();
    }
    if (!persist || typeof writePersistentKey !== 'function') return agyChipsState.scratchpad;
    if (agyChipsState.scratchpadSaveTimer) {
        clearTimeout(agyChipsState.scratchpadSaveTimer);
        agyChipsState.scratchpadSaveTimer = 0;
    }
    if (debounceMs > 0 && typeof setTimeout === 'function') {
        agyChipsState.scratchpadSaveTimer = setTimeout(() => {
            agyChipsState.scratchpadSaveTimer = 0;
            writePersistentKey(AGY_SCRATCHPAD_STORAGE_KEY, agyChipsState.scratchpad);
        }, debounceMs);
        if (agyChipsState.scratchpadSaveTimer && typeof agyChipsState.scratchpadSaveTimer.unref === 'function') {
            agyChipsState.scratchpadSaveTimer.unref();
        }
    } else {
        writePersistentKey(AGY_SCRATCHPAD_STORAGE_KEY, agyChipsState.scratchpad);
    }
    return agyChipsState.scratchpad;
}

function syncScratchpadDotOnBar() {
    if (!agyChipsState.barEl || typeof agyChipsState.barEl.querySelector !== 'function') return;
    const padBtn = agyChipsState.barEl.querySelector('#agy-studio-chips-scratchpad');
    if (padBtn) {
        padBtn.setAttribute('data-has-note', agyChipsState.scratchpad.trim().length > 0 ? '1' : '0');
    }
}

function addQuickSnippet(label, text) {
    const lbl = String(label || '').trim().slice(0, 32);
    const body = String(text || '').trim().slice(0, 2000);
    if (!lbl || !body) return false;
    agyChipsState.snippets.push({
        id: 'sn-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        label: lbl,
        text: body
    });
    if (agyChipsState.snippets.length > 24) {
        agyChipsState.snippets = agyChipsState.snippets.slice(-24);
    }
    saveQuickSnippets();
    renderQuickChipsBar();
    if (agyChipsState.popOpen) renderQuickChipsPopover();
    return true;
}

function removeQuickSnippet(id) {
    const before = agyChipsState.snippets.length;
    agyChipsState.snippets = agyChipsState.snippets.filter((s) => s.id !== id);
    if (agyChipsState.snippets.length !== before) {
        saveQuickSnippets();
        renderQuickChipsBar();
        if (agyChipsState.popOpen) renderQuickChipsPopover();
        return true;
    }
    return false;
}

function isQuickChipsNodeVisible(el) {
    if (!el || el.nodeType !== 1 || el.isConnected === false) return false;
    let cur = el;
    while (cur && cur.nodeType === 1) {
        if (cur.hidden) return false;
        if (cur.style && (cur.style.display === 'none' || cur.style.visibility === 'hidden' || cur.style.opacity === '0')) {
            return false;
        }
        if (cur.getAttribute) {
            if (cur.getAttribute('aria-hidden') === 'true' || cur.getAttribute('data-state') === 'inactive') {
                return false;
            }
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

function isQuickChipsSettingsOpen() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return false;
    const sidebar = document.querySelector && document.querySelector('[data-testid="settings-sidebar"]');
    if (sidebar && isQuickChipsNodeVisible(sidebar)) return true;
    const navItems = document.querySelectorAll('[data-testid^="settings-nav-item-"]');
    let visibleCount = 0;
    for (let i = 0; i < navItems.length; i++) {
        if (isQuickChipsNodeVisible(navItems[i])) {
            visibleCount++;
            if (visibleCount >= 2) return true;
        }
    }
    return false;
}

function isComposerOccluded(composer, card) {
    if (typeof document === 'undefined' || typeof document.elementFromPoint !== 'function') return false;
    if (!composer || typeof composer.getBoundingClientRect !== 'function') return false;
    try {
        const bodyRect = document.body && document.body.getBoundingClientRect ? document.body.getBoundingClientRect() : null;
        if (!bodyRect || bodyRect.width <= 0) return false;
        const r = composer.getBoundingClientRect();
        if (!r || r.width <= 0 || r.height <= 0) return true;
        const vw = (typeof window !== 'undefined' && window.innerWidth) || 1440;
        const vh = (typeof window !== 'undefined' && window.innerHeight) || 900;
        const cx = Math.min(vw - 2, Math.max(2, Math.round(r.left + r.width * 0.5)));
        const cy = Math.min(vh - 2, Math.max(2, Math.round(r.top + Math.min(r.height * 0.5, 22))));
        const hit = document.elementFromPoint(cx, cy);
        if (!hit) return false;
        if (hit === composer || hit === card) return false;
        if (composer.contains && composer.contains(hit)) return false;
        if (card && card.contains && card.contains(hit)) return false;
        return true;
    } catch {
        return false;
    }
}

function findVisibleChatComposer() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return null;
    if (isQuickChipsSettingsOpen()) return null;

    const isUsable = (el) => {
        if (!el || el.nodeType !== 1) return false;
        if (el.closest && el.closest(AGY_CHIPS_EXCLUDED_ANCESTORS)) return false;
        if (!isQuickChipsNodeVisible(el)) return false;
        return true;
    };

    const active = document.activeElement;
    if (active && (active.tagName === 'TEXTAREA' || active.isContentEditable || (active.getAttribute && active.getAttribute('contenteditable') === 'true')) && isUsable(active)) {
        return active;
    }

    const candidates = document.querySelectorAll('textarea, [contenteditable="true"]');
    let best = null;
    let bestBottom = -1;
    for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (!isUsable(el)) continue;
        if (typeof el.getBoundingClientRect === 'function') {
            const r = el.getBoundingClientRect();
            if (r.width < 140 || r.height < 18) continue;
            if (r.bottom > bestBottom) {
                bestBottom = r.bottom;
                best = el;
            }
        } else if (!best) {
            best = el;
        }
    }
    return best;
}

function insertTextIntoComposer(text, targetOverride) {
    const chunk = String(text || '');
    if (!chunk) return false;
    const el = targetOverride || findVisibleChatComposer();
    if (!el) return false;
    if (typeof writeAgyEditableText === 'function') {
        return writeAgyEditableText(el, chunk, 'append');
    }
    try { if (typeof el.focus === 'function') el.focus(); } catch {}
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
        const prev = String(el.value || '');
        const sep = prev && !/\s$/.test(prev) ? ' ' : '';
        el.value = prev + sep + chunk;
        return true;
    }
    return false;
}

function buildQuickChipsCss() {
    return `
/* Frameless native quick-action strip anchored cleanly above the chat composer */
#antigravity-studio-chips-bar {
    position: fixed;
    z-index: 2147482955;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: min(680px, calc(100vw - 48px));
    overflow-x: auto;
    scrollbar-width: none;
    padding: 0;
    background: transparent;
    border: none;
    box-shadow: none;
    font-family: inherit;
    user-select: none;
    opacity: 0.84;
    transition: opacity 0.16s ease;
}
#antigravity-studio-chips-bar::-webkit-scrollbar { display: none; }
#antigravity-studio-chips-bar[hidden] { display: none !important; }
#antigravity-studio-chips-bar:hover,
#antigravity-studio-chips-bar:focus-within {
    opacity: 1;
}
#antigravity-studio-chips-bar .agy-qc-btn {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 24px;
    padding: 0 9px;
    border-radius: 9999px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.09));
    background: color-mix(in srgb, var(--background, #0c0d10) 76%, transparent);
    color: var(--muted-foreground, #9aa0a6);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 400;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    backdrop-filter: blur(8px);
    transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
#antigravity-studio-chips-bar .agy-qc-btn:hover {
    background: var(--secondary, rgba(255, 255, 255, 0.10));
    border-color: color-mix(in srgb, var(--foreground, #ffffff) 18%, transparent);
    color: var(--foreground, #f1f3f4);
}
#antigravity-studio-chips-bar .agy-qc-btn:active {
    background: color-mix(in srgb, var(--secondary, rgba(255, 255, 255, 0.14)) 130%, transparent);
}
#antigravity-studio-chips-bar .agy-qc-btn:focus-visible {
    outline: 2px solid var(--agy-accent, #8ab4f8);
    outline-offset: 1px;
}
#antigravity-studio-chips-bar .agy-qc-btn[data-active="1"] {
    background: var(--secondary, rgba(255, 255, 255, 0.12));
    border-color: color-mix(in srgb, var(--foreground, #ffffff) 22%, transparent);
    color: var(--foreground, #ffffff);
}
#antigravity-studio-chips-bar .agy-qc-sep {
    width: 1px;
    height: 12px;
    margin: 0 2px;
    flex-shrink: 0;
    background: var(--border, rgba(255, 255, 255, 0.12));
}
#antigravity-studio-chips-bar .agy-qc-tool {
    padding: 0 8px;
}
#antigravity-studio-chips-bar .agy-qc-tool svg {
    flex-shrink: 0;
    opacity: 0.78;
}
#antigravity-studio-chips-bar .agy-qc-tool:hover svg,
#antigravity-studio-chips-bar .agy-qc-tool[data-active="1"] svg {
    opacity: 1;
}
#antigravity-studio-chips-bar .agy-qc-note-dot {
    display: none;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--agy-accent, #8ab4f8);
    flex-shrink: 0;
}
#antigravity-studio-chips-bar .agy-qc-tool[data-has-note="1"] .agy-qc-note-dot {
    display: inline-block;
}
[data-agy-color-scheme="light"] #antigravity-studio-chips-bar .agy-qc-btn {
    border-color: rgba(30, 41, 59, 0.14);
    background: rgba(255, 255, 255, 0.72);
    color: #475569;
}
[data-agy-color-scheme="light"] #antigravity-studio-chips-bar .agy-qc-btn:hover,
[data-agy-color-scheme="light"] #antigravity-studio-chips-bar .agy-qc-btn[data-active="1"] {
    background: rgba(30, 41, 59, 0.08);
    border-color: rgba(30, 41, 59, 0.24);
    color: #0f172a;
}

/* Native Antigravity-matched Snippets & Scratchpad popover */
#antigravity-studio-chips-pop {
    position: fixed;
    right: 20px;
    bottom: 84px;
    z-index: 2147483003;
    width: 356px;
    max-width: calc(100vw - 24px);
    max-height: min(460px, calc(100vh - 96px));
    padding: 13px 14px;
    border-radius: 14px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
    background: var(--popover, var(--agy-panel-bg, rgba(18, 20, 26, 0.96)));
    color: var(--popover-foreground, var(--foreground, #e8eaed));
    font-family: inherit;
    font-size: 12.5px;
    line-height: 1.4;
    backdrop-filter: blur(20px) saturate(145%);
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.48);
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow: hidden;
    overscroll-behavior: contain;
}
#antigravity-studio-chips-pop[hidden] { display: none !important; }
#antigravity-studio-chips-pop .agy-qcp-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}
#antigravity-studio-chips-pop .agy-qcp-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
}
#antigravity-studio-chips-pop .agy-qcp-title {
    font-size: 13px;
    font-weight: 500;
    color: var(--foreground, #f1f3f4);
    white-space: nowrap;
}
#antigravity-studio-chips-pop .agy-qcp-kbd {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 10px;
    padding: 2px 6px;
    border-radius: 6px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.11));
    background: var(--secondary, rgba(255, 255, 255, 0.06));
    color: var(--muted-foreground, #8e9196);
    white-space: nowrap;
}
#antigravity-studio-chips-pop .agy-qcp-close {
    appearance: none;
    width: 24px;
    height: 24px;
    border-radius: 9999px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--muted-foreground, #9aa0a6);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.12s ease, color 0.12s ease;
}
#antigravity-studio-chips-pop .agy-qcp-close:hover {
    background: var(--secondary, rgba(255, 255, 255, 0.10));
    color: var(--foreground, #ffffff);
}
#antigravity-studio-chips-pop .agy-qcp-close:focus-visible {
    outline: 2px solid var(--agy-accent, #8ab4f8);
    outline-offset: 1px;
}
/* Native pill segmented tabs matching Settings & Cockpit */
#antigravity-studio-chips-pop .agy-qcp-tabs {
    display: flex;
    gap: 2px;
    padding: 3px;
    border-radius: 9999px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.11));
    background: transparent;
}
#antigravity-studio-chips-pop .agy-qcp-tab {
    flex: 1;
    appearance: none;
    border: 1px solid transparent;
    border-radius: 9999px;
    background: transparent;
    color: var(--muted-foreground, #9aa0a6);
    font: inherit;
    font-size: 12px;
    font-weight: 400;
    padding: 4px 10px;
    cursor: pointer;
    transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
#antigravity-studio-chips-pop .agy-qcp-tab:hover {
    color: var(--foreground, #f1f3f4);
}
#antigravity-studio-chips-pop .agy-qcp-tab[data-active="1"] {
    background: var(--secondary, rgba(255, 255, 255, 0.12));
    border-color: var(--border, rgba(255, 255, 255, 0.09));
    color: var(--foreground, #ffffff);
    font-weight: 500;
}
#antigravity-studio-chips-pop .agy-qcp-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 172px;
    overflow-y: auto;
}
#antigravity-studio-chips-pop .agy-qcp-empty {
    padding: 12px 10px;
    border-radius: 10px;
    border: 1px dashed var(--border, rgba(255, 255, 255, 0.11));
    color: var(--muted-foreground, #8e9196);
    font-size: 12px;
    text-align: center;
}
#antigravity-studio-chips-pop .agy-qcp-item {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px 6px 10px;
    border-radius: 10px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.08));
    background: transparent;
    transition: background 0.12s ease, border-color 0.12s ease;
}
#antigravity-studio-chips-pop .agy-qcp-item:hover {
    background: var(--secondary, rgba(255, 255, 255, 0.07));
    border-color: color-mix(in srgb, var(--foreground, #ffffff) 16%, transparent);
}
#antigravity-studio-chips-pop .agy-qcp-item-btn {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    padding: 0;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 1px;
}
#antigravity-studio-chips-pop .agy-qcp-item-name {
    font-size: 12.5px;
    font-weight: 500;
    color: var(--foreground, #f1f3f4);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#antigravity-studio-chips-pop .agy-qcp-item-preview {
    font-size: 11px;
    color: var(--muted-foreground, #8e9196);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#antigravity-studio-chips-pop .agy-qcp-del {
    appearance: none;
    width: 22px;
    height: 22px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--muted-foreground, #8e9196);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    opacity: 0.65;
    transition: opacity 0.12s ease, background 0.12s ease, color 0.12s ease;
}
#antigravity-studio-chips-pop .agy-qcp-item:hover .agy-qcp-del {
    opacity: 1;
}
#antigravity-studio-chips-pop .agy-qcp-del:hover {
    background: rgba(248, 113, 113, 0.14);
    color: #f87171;
}
#antigravity-studio-chips-pop .agy-qcp-form {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding-top: 9px;
    border-top: 1px solid var(--border, rgba(255, 255, 255, 0.09));
}
#antigravity-studio-chips-pop .agy-qcp-input,
#antigravity-studio-chips-pop .agy-qcp-textarea {
    width: 100%;
    box-sizing: border-box;
    border-radius: 9px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
    background: var(--secondary, rgba(255, 255, 255, 0.05));
    color: var(--foreground, inherit);
    font-family: inherit;
    font-size: 12.5px;
    line-height: 1.45;
    padding: 7px 10px;
    outline: none;
    resize: vertical;
    transition: border-color 0.14s ease, background 0.14s ease;
}
#antigravity-studio-chips-pop .agy-qcp-input:focus,
#antigravity-studio-chips-pop .agy-qcp-textarea:focus {
    border-color: color-mix(in srgb, var(--foreground, #ffffff) 30%, transparent);
    background: color-mix(in srgb, var(--secondary, rgba(255, 255, 255, 0.08)) 120%, transparent);
}
#antigravity-studio-chips-pop .agy-qcp-input::placeholder,
#antigravity-studio-chips-pop .agy-qcp-textarea::placeholder {
    color: var(--muted-foreground, #8e9196);
    opacity: 0.8;
}
#antigravity-studio-chips-pop .agy-qcp-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: var(--muted-foreground, #8e9196);
    font-variant-numeric: tabular-nums;
}
#antigravity-studio-chips-pop .agy-qcp-actions {
    display: flex;
    align-items: center;
    gap: 7px;
}
#antigravity-studio-chips-pop .agy-qcp-primary {
    flex: 1;
    appearance: none;
    height: 30px;
    padding: 0 14px;
    border-radius: 9999px;
    border: 1px solid color-mix(in srgb, var(--foreground, #ffffff) 16%, transparent);
    background: var(--secondary, rgba(255, 255, 255, 0.12));
    color: var(--foreground, #ffffff);
    font: inherit;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: background 0.14s ease, border-color 0.14s ease, opacity 0.14s ease;
}
#antigravity-studio-chips-pop .agy-qcp-primary:hover:not(:disabled) {
    background: color-mix(in srgb, var(--secondary, rgba(255, 255, 255, 0.18)) 130%, transparent);
    border-color: color-mix(in srgb, var(--foreground, #ffffff) 26%, transparent);
}
#antigravity-studio-chips-pop .agy-qcp-primary:disabled,
#antigravity-studio-chips-pop .agy-qcp-secondary:disabled {
    opacity: 0.42;
    cursor: default;
}
#antigravity-studio-chips-pop .agy-qcp-secondary {
    appearance: none;
    height: 30px;
    padding: 0 13px;
    border-radius: 9999px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
    background: transparent;
    color: var(--muted-foreground, #9aa0a6);
    font: inherit;
    font-size: 12.5px;
    font-weight: 400;
    cursor: pointer;
    transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
#antigravity-studio-chips-pop .agy-qcp-secondary:hover:not(:disabled) {
    background: var(--secondary, rgba(255, 255, 255, 0.08));
    color: var(--foreground, #f1f3f4);
}
@media (prefers-reduced-motion: reduce) {
    #antigravity-studio-chips-bar,
    #antigravity-studio-chips-bar .agy-qc-btn,
    #antigravity-studio-chips-pop .agy-qcp-tab,
    #antigravity-studio-chips-pop .agy-qcp-item {
        transition: none;
    }
}
@media (forced-colors: active) {
    #antigravity-studio-chips-bar .agy-qc-btn,
    #antigravity-studio-chips-pop {
        backdrop-filter: none;
        border: 1px solid CanvasText;
    }
}
`;
}

function hideQuickChipsBar(closePop) {
    const bar = agyChipsState.barEl;
    if (bar) {
        bar.hidden = true;
        bar.setAttribute('hidden', '');
    }
    if (closePop && agyChipsState.popOpen) {
        closeQuickChipsPopover();
    }
}

function disconnectCardResizeObserver() {
    if (agyChipsState.cardResizeObs) {
        try { agyChipsState.cardResizeObs.disconnect(); } catch {}
        agyChipsState.cardResizeObs = null;
    }
    agyChipsState.observedCard = null;
}

function ensureCardResizeObserver(card) {
    if (!card || agyChipsState.observedCard === card) return;
    disconnectCardResizeObserver();
    if (typeof ResizeObserver !== 'function') return;
    try {
        const obs = new ResizeObserver(() => schedulePositionQuickChips());
        obs.observe(card);
        agyChipsState.cardResizeObs = obs;
        agyChipsState.observedCard = card;
    } catch {}
}

function positionQuickChipsPopover() {
    const pop = agyChipsState.popEl;
    if (!pop || !agyChipsState.popOpen) return;
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 800;
    const popW = Math.min(356, vw - 24);
    pop.style.width = `${popW}px`;

    const bar = agyChipsState.barEl;
    const anchorSel = agyChipsState.activeTab === 'scratchpad'
        ? '#agy-studio-chips-scratchpad'
        : '#agy-studio-chips-more';
    const trigger = bar && !bar.hidden && typeof bar.querySelector === 'function'
        ? (bar.querySelector(anchorSel) || bar)
        : null;

    if (trigger && typeof trigger.getBoundingClientRect === 'function') {
        const tr = trigger.getBoundingClientRect();
        if (tr && tr.width > 0 && tr.top > 24 && tr.top < vh) {
            const bottomPx = Math.max(16, Math.round(vh - tr.top + 8));
            const idealLeft = Math.round(tr.right - popW);
            const leftPx = Math.max(12, Math.min(vw - popW - 12, idealLeft));
            pop.style.left = `${leftPx}px`;
            pop.style.right = 'auto';
            pop.style.bottom = `${bottomPx}px`;
            pop.style.top = 'auto';
            return;
        }
    }

    // Fallback centered above bottom composer area when triggered via Alt+Shift+Q with bar hidden
    pop.style.left = 'auto';
    pop.style.right = '20px';
    pop.style.bottom = '84px';
    pop.style.top = 'auto';
}

function positionQuickChipsBar() {
    agyChipsState.posRaf = 0;
    const bar = agyChipsState.barEl;
    if (!bar || !agyChipsState.enabled) return;

    if (isQuickChipsSettingsOpen()) {
        agyChipsState.cachedComposer = null;
        agyChipsState.cachedCard = null;
        disconnectCardResizeObserver();
        hideQuickChipsBar(true);
        return;
    }

    let composer = agyChipsState.cachedComposer;
    let card = agyChipsState.cachedCard;
    if (!composer || !isQuickChipsNodeVisible(composer) || !card || !isQuickChipsNodeVisible(card)) {
        composer = findVisibleChatComposer();
        agyChipsState.cachedComposer = composer || null;
        card = composer ? (typeof resolveComposerCard === 'function' ? resolveComposerCard(composer) : composer) : null;
        agyChipsState.cachedCard = card || null;
    }

    if (!composer || !card || isComposerOccluded(composer, card)) {
        agyChipsState.cachedComposer = null;
        agyChipsState.cachedCard = null;
        disconnectCardResizeObserver();
        hideQuickChipsBar(true);
        return;
    }

    if (typeof card.getBoundingClientRect === 'function') {
        const rect = card.getBoundingClientRect();
        const vh = (typeof window !== 'undefined' && window.innerHeight) || 1000;
        const vw = (typeof window !== 'undefined' && window.innerWidth) || 1440;
        if (!rect || rect.width < 160 || rect.height < 24 || rect.top < 48 || rect.top > vh - 12 || rect.right < 40 || rect.left > vw - 40) {
            agyChipsState.cachedComposer = null;
            agyChipsState.cachedCard = null;
            disconnectCardResizeObserver();
            hideQuickChipsBar(true);
            return;
        }

        // Reveal briefly to measure true rendered height so the strip never touches the composer border
        bar.hidden = false;
        bar.removeAttribute('hidden');
        const barH = Math.max(24, Math.round(bar.offsetHeight || 24));

        let rightReserve = 12;
        const meter = typeof document !== 'undefined' && document.getElementById
            ? document.getElementById('antigravity-studio-token-meter')
            : null;
        if (meter && meter.getAttribute && meter.getAttribute('data-visible') === '1') {
            const mw = typeof meter.getBoundingClientRect === 'function'
                ? Math.round(meter.getBoundingClientRect().width || 160)
                : 160;
            rightReserve = Math.max(150, mw + 16);
        }

        bar.style.left = `${Math.max(12, Math.round(rect.left + 4))}px`;
        bar.style.top = `${Math.max(8, Math.round(rect.top - barH - 8))}px`;
        bar.style.maxWidth = `${Math.max(180, Math.round(rect.width - rightReserve))}px`;
        ensureCardResizeObserver(card);
        if (agyChipsState.popOpen) positionQuickChipsPopover();
        return;
    }

    bar.hidden = false;
    bar.removeAttribute('hidden');
    if (agyChipsState.popOpen) positionQuickChipsPopover();
}

function schedulePositionQuickChips() {
    if (!agyChipsState.enabled) return;
    if (typeof requestAnimationFrame === 'function') {
        if (!agyChipsState.posRaf) {
            agyChipsState.posRaf = requestAnimationFrame(positionQuickChipsBar);
        }
    } else {
        positionQuickChipsBar();
    }
}

function scheduleNavigationRecheck() {
    if (!agyChipsState.enabled) return;
    schedulePositionQuickChips();
    if (agyChipsState.navCheckTimer) clearTimeout(agyChipsState.navCheckTimer);
    if (typeof setTimeout === 'function') {
        agyChipsState.navCheckTimer = setTimeout(() => {
            agyChipsState.navCheckTimer = 0;
            agyChipsState.cachedComposer = null;
            agyChipsState.cachedCard = null;
            positionQuickChipsBar();
        }, 160);
        if (agyChipsState.navCheckTimer && typeof agyChipsState.navCheckTimer.unref === 'function') {
            agyChipsState.navCheckTimer.unref();
        }
    }
}

function syncBarActiveTriggerStates() {
    const bar = agyChipsState.barEl;
    if (!bar || typeof bar.querySelector !== 'function') return;
    const moreBtn = bar.querySelector('#agy-studio-chips-more');
    const padBtn = bar.querySelector('#agy-studio-chips-scratchpad');
    if (moreBtn) {
        const active = agyChipsState.popOpen && agyChipsState.activeTab === 'snippets';
        moreBtn.setAttribute('data-active', active ? '1' : '0');
        moreBtn.setAttribute('aria-expanded', active ? 'true' : 'false');
    }
    if (padBtn) {
        const active = agyChipsState.popOpen && agyChipsState.activeTab === 'scratchpad';
        padBtn.setAttribute('data-active', active ? '1' : '0');
        padBtn.setAttribute('aria-expanded', active ? 'true' : 'false');
    }
}

function renderQuickChipsBar() {
    const bar = agyChipsState.barEl;
    if (!bar || !agyChipsState.enabled) return;
    while (bar.firstChild) {
        if (typeof bar.removeChild === 'function') bar.removeChild(bar.firstChild);
        else break;
    }
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : (typeof isEnglishMode === 'function' ? !isEnglishMode() : true);
    bar.setAttribute('aria-label', isRu ? 'Быстрые промпты и черновик' : 'Quick prompts & scratchpad');

    for (let i = 0; i < AGY_DEFAULT_QUICK_CHIPS.length; i++) {
        const c = AGY_DEFAULT_QUICK_CHIPS[i];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'agy-qc-btn';
        b.textContent = isRu ? c.labelRu : c.labelEn;
        b.title = isRu ? c.textRu : c.textEn;
        b.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            insertTextIntoComposer(isRu ? c.textRu : c.textEn);
        });
        bar.appendChild(b);
    }

    const customShown = agyChipsState.snippets.slice(0, 4);
    for (let i = 0; i < customShown.length; i++) {
        const s = customShown[i];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'agy-qc-btn';
        b.textContent = s.label;
        b.title = s.text;
        b.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            insertTextIntoComposer(s.text);
        });
        bar.appendChild(b);
    }

    const sep = document.createElement('span');
    sep.className = 'agy-qc-sep';
    sep.setAttribute('aria-hidden', 'true');
    bar.appendChild(sep);

    const more = document.createElement('button');
    more.type = 'button';
    more.id = 'agy-studio-chips-more';
    more.className = 'agy-qc-btn agy-qc-tool';
    more.title = isRu ? 'Сниппеты (Alt+Shift+Q)' : 'Prompt Snippets (Alt+Shift+Q)';
    more.appendChild(makeChipsSvgIcon('0 0 16 16', ['M8 3.25v9.5', 'M3.25 8h9.5'], 12));
    const moreLbl = document.createElement('span');
    moreLbl.textContent = isRu ? 'Сниппеты' : 'Snippets';
    more.appendChild(moreLbl);
    more.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openQuickChipsTab('snippets');
    });
    bar.appendChild(more);

    const pad = document.createElement('button');
    pad.type = 'button';
    pad.id = 'agy-studio-chips-scratchpad';
    pad.className = 'agy-qc-btn agy-qc-tool';
    pad.setAttribute('data-has-note', agyChipsState.scratchpad.trim().length > 0 ? '1' : '0');
    pad.title = isRu ? 'Локальный черновик (Alt+Shift+Q)' : 'Local Scratchpad (Alt+Shift+Q)';
    pad.appendChild(makeChipsSvgIcon('0 0 16 16', [
        'M4 2.5h6l2.5 2.5v8.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1Z',
        'M5.5 7.5h5',
        'M5.5 10.5h3.5'
    ], 12));
    const padLbl = document.createElement('span');
    padLbl.textContent = isRu ? 'Черновик' : 'Scratchpad';
    pad.appendChild(padLbl);
    const noteDot = document.createElement('span');
    noteDot.className = 'agy-qc-note-dot';
    noteDot.setAttribute('aria-hidden', 'true');
    pad.appendChild(noteDot);
    pad.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openQuickChipsTab('scratchpad');
    });
    bar.appendChild(pad);

    syncBarActiveTriggerStates();
    positionQuickChipsBar();
}

function closeQuickChipsPopover() {
    if (agyChipsState.scratchpadSaveTimer) flushScratchpadPersist();
    agyChipsState.popOpen = false;
    if (agyChipsState.popEl) {
        agyChipsState.popEl.hidden = true;
        agyChipsState.popEl.setAttribute('hidden', '');
    }
    syncBarActiveTriggerStates();
}

function formatScratchpadMeta(text, isRu) {
    const clean = String(text || '');
    const chars = clean.length;
    if (chars === 0) return isRu ? 'Пусто · автосохранение' : 'Empty · auto-saved';
    const parts = [isRu ? `${chars} симв.` : `${chars} chars`];
    if (typeof estimatePromptTokens === 'function') {
        const est = estimatePromptTokens(clean);
        if (est && est.tokens > 0) {
            parts.push(isRu ? `~${est.tokens} ток.` : `~${est.tokens} tok`);
        }
    }
    return parts.join(' · ');
}

function renderQuickChipsPopover() {
    const pop = agyChipsState.popEl;
    if (!pop) return;
    while (pop.firstChild) {
        if (typeof pop.removeChild === 'function') pop.removeChild(pop.firstChild);
        else break;
    }
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : (typeof isEnglishMode === 'function' ? !isEnglishMode() : true);
    pop.setAttribute('aria-label', isRu ? 'Сниппеты и черновик' : 'Snippets & Scratchpad');

    const head = document.createElement('div');
    head.className = 'agy-qcp-head';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'agy-qcp-title-wrap';
    const title = document.createElement('span');
    title.className = 'agy-qcp-title';
    title.textContent = isRu ? 'Сниппеты и черновик' : 'Snippets & Scratchpad';
    const kbd = document.createElement('span');
    kbd.className = 'agy-qcp-kbd';
    kbd.textContent = 'Alt+Shift+Q';
    titleWrap.appendChild(title);
    titleWrap.appendChild(kbd);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'agy-qcp-close';
    closeBtn.setAttribute('aria-label', isRu ? 'Закрыть' : 'Close');
    closeBtn.appendChild(makeChipsSvgIcon('0 0 16 16', ['M4.5 4.5l7 7', 'M11.5 4.5l-7 7'], 13));
    closeBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        closeQuickChipsPopover();
    });
    head.appendChild(titleWrap);
    head.appendChild(closeBtn);
    pop.appendChild(head);

    const tabs = document.createElement('div');
    tabs.className = 'agy-qcp-tabs';
    tabs.setAttribute('role', 'tablist');
    [
        ['snippets', isRu ? `Сниппеты (${agyChipsState.snippets.length})` : `Snippets (${agyChipsState.snippets.length})`],
        ['scratchpad', isRu ? 'Черновик' : 'Scratchpad']
    ].forEach(([tid, tlbl]) => {
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.className = 'agy-qcp-tab';
        tb.setAttribute('role', 'tab');
        const active = agyChipsState.activeTab === tid;
        tb.setAttribute('data-active', active ? '1' : '0');
        tb.setAttribute('aria-selected', active ? 'true' : 'false');
        tb.textContent = tlbl;
        tb.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            agyChipsState.activeTab = tid;
            renderQuickChipsPopover();
            syncBarActiveTriggerStates();
            positionQuickChipsPopover();
        });
        tabs.appendChild(tb);
    });
    pop.appendChild(tabs);

    if (agyChipsState.activeTab === 'scratchpad') {
        const ta = document.createElement('textarea');
        ta.id = 'agy-studio-scratchpad-input';
        ta.className = 'agy-qcp-textarea';
        ta.rows = 7;
        ta.value = agyChipsState.scratchpad;
        ta.placeholder = isRu
            ? 'Заметки, промпты или фрагменты кода (сохраняются локально)…'
            : 'Notes, draft prompts, or code snippets (saved locally)…';

        const meta = document.createElement('div');
        meta.className = 'agy-qcp-meta';
        const countEl = document.createElement('span');
        countEl.textContent = formatScratchpadMeta(ta.value, isRu);
        const savedEl = document.createElement('span');
        savedEl.textContent = isRu ? 'Локально' : 'Local';
        meta.appendChild(countEl);
        meta.appendChild(savedEl);

        const acts = document.createElement('div');
        acts.className = 'agy-qcp-actions';
        const insBtn = document.createElement('button');
        insBtn.type = 'button';
        insBtn.className = 'agy-qcp-primary';
        insBtn.disabled = !ta.value.trim();
        insBtn.appendChild(makeChipsSvgIcon('0 0 16 16', ['M3 8h10', 'M9 4l4 4-4 4'], 13));
        const insLbl = document.createElement('span');
        insLbl.textContent = isRu ? 'Вставить в чат' : 'Insert into chat';
        insBtn.appendChild(insLbl);

        const clrBtn = document.createElement('button');
        clrBtn.type = 'button';
        clrBtn.className = 'agy-qcp-secondary';
        clrBtn.disabled = ta.value.length === 0;
        clrBtn.textContent = isRu ? 'Очистить' : 'Clear';

        const updatePadControls = () => {
            countEl.textContent = formatScratchpadMeta(ta.value, isRu);
            insBtn.disabled = !ta.value.trim();
            clrBtn.disabled = ta.value.length === 0;
        };

        ta.addEventListener('input', () => {
            setScratchpadText(ta.value, true, 250);
            savedEl.textContent = isRu ? 'Сохранено' : 'Saved';
            updatePadControls();
        });
        ta.addEventListener('keydown', (ev) => {
            if (ev && (ev.ctrlKey || ev.metaKey) && ev.key === 'Enter' && ta.value.trim()) {
                ev.preventDefault();
                ev.stopPropagation();
                insertTextIntoComposer(ta.value.trim());
                closeQuickChipsPopover();
            }
        });

        insBtn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            if (ta.value.trim()) {
                insertTextIntoComposer(ta.value.trim());
                closeQuickChipsPopover();
            }
        });
        clrBtn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            ta.value = '';
            setScratchpadText('', true);
            savedEl.textContent = isRu ? 'Очищено' : 'Cleared';
            updatePadControls();
            try { if (typeof ta.focus === 'function') ta.focus(); } catch {}
        });

        acts.appendChild(insBtn);
        acts.appendChild(clrBtn);
        pop.appendChild(ta);
        pop.appendChild(meta);
        pop.appendChild(acts);
    } else {
        const list = document.createElement('div');
        list.className = 'agy-qcp-list';
        if (agyChipsState.snippets.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'agy-qcp-empty';
            empty.textContent = isRu
                ? 'Добавьте частый промпт — он появится в строке над полем ввода.'
                : 'Add a reusable prompt — it appears right above the composer.';
            list.appendChild(empty);
        } else {
            for (let i = 0; i < agyChipsState.snippets.length; i++) {
                const sn = agyChipsState.snippets[i];
                const row = document.createElement('div');
                row.className = 'agy-qcp-item';

                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'agy-qcp-item-btn';
                btn.title = sn.text;

                const nm = document.createElement('span');
                nm.className = 'agy-qcp-item-name';
                nm.textContent = sn.label;
                const pv = document.createElement('span');
                pv.className = 'agy-qcp-item-preview';
                pv.textContent = sn.text.replace(/\s+/g, ' ').trim();
                btn.appendChild(nm);
                btn.appendChild(pv);

                btn.addEventListener('click', (ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    insertTextIntoComposer(sn.text);
                    closeQuickChipsPopover();
                });

                const del = document.createElement('button');
                del.type = 'button';
                del.className = 'agy-qcp-del';
                del.setAttribute('aria-label', isRu ? 'Удалить' : 'Delete');
                del.title = isRu ? 'Удалить' : 'Delete';
                del.appendChild(makeChipsSvgIcon('0 0 16 16', ['M4.5 4.5l7 7', 'M11.5 4.5l-7 7'], 12));
                del.addEventListener('click', (ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    removeQuickSnippet(sn.id);
                });

                row.appendChild(btn);
                row.appendChild(del);
                list.appendChild(row);
            }
        }
        pop.appendChild(list);

        const form = document.createElement('div');
        form.className = 'agy-qcp-form';

        const lblInput = document.createElement('input');
        lblInput.type = 'text';
        lblInput.className = 'agy-qcp-input';
        lblInput.maxLength = 32;
        lblInput.placeholder = isRu ? 'Название чипа (напр. «Ревью PR»)' : 'Chip label (e.g. "PR Review")';

        const txtInput = document.createElement('textarea');
        txtInput.className = 'agy-qcp-textarea';
        txtInput.rows = 3;
        txtInput.placeholder = isRu ? 'Текст промпта…' : 'Prompt text…';

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'agy-qcp-primary';
        addBtn.disabled = true;
        addBtn.appendChild(makeChipsSvgIcon('0 0 16 16', ['M8 3.25v9.5', 'M3.25 8h9.5'], 13));
        const addLbl = document.createElement('span');
        addLbl.textContent = isRu ? 'Добавить сниппет' : 'Add snippet';
        addBtn.appendChild(addLbl);

        const syncAddDisabled = () => {
            addBtn.disabled = !(lblInput.value.trim() && txtInput.value.trim());
        };
        const submitSnippet = () => {
            if (addQuickSnippet(lblInput.value, txtInput.value)) {
                lblInput.value = '';
                txtInput.value = '';
                syncAddDisabled();
            }
        };

        lblInput.addEventListener('input', syncAddDisabled);
        txtInput.addEventListener('input', syncAddDisabled);
        txtInput.addEventListener('keydown', (ev) => {
            if (ev && (ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
                ev.preventDefault();
                ev.stopPropagation();
                submitSnippet();
            }
        });
        addBtn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            submitSnippet();
        });

        form.appendChild(lblInput);
        form.appendChild(txtInput);
        form.appendChild(addBtn);
        pop.appendChild(form);
    }
}

function openQuickChipsTab(tabId) {
    if (!agyChipsState.enabled || !agyChipsState.popEl) return;
    if (isQuickChipsSettingsOpen()) {
        closeQuickChipsPopover();
        return;
    }
    if (agyChipsState.popOpen && agyChipsState.activeTab === tabId) {
        closeQuickChipsPopover();
        return;
    }
    agyChipsState.activeTab = tabId === 'scratchpad' ? 'scratchpad' : 'snippets';
    agyChipsState.popOpen = true;
    renderQuickChipsPopover();
    agyChipsState.popEl.hidden = false;
    agyChipsState.popEl.removeAttribute('hidden');
    syncBarActiveTriggerStates();
    positionQuickChipsPopover();
    if (agyChipsState.activeTab === 'scratchpad' && typeof document !== 'undefined') {
        const ta = document.getElementById('agy-studio-scratchpad-input');
        if (ta && typeof ta.focus === 'function') {
            try { ta.focus(); } catch {}
        }
    }
}

function toggleQuickChipsPopover() {
    if (!agyChipsState.enabled || !agyChipsState.popEl) return;
    if (agyChipsState.popOpen) {
        closeQuickChipsPopover();
        return;
    }
    openQuickChipsTab(agyChipsState.activeTab || 'snippets');
}

function syncQuickChipsState(enabled) {
    let isTop = true;
    try { isTop = typeof window !== 'undefined' && window.self === window.top; } catch { isTop = false; }
    if (!isTop) return;

    agyChipsState.enabled = Boolean(enabled);
    if (typeof document === 'undefined' || !document.body) return;

    if (!agyChipsState.enabled) {
        if (agyChipsState.scratchpadSaveTimer) flushScratchpadPersist();
        agyChipsState.cachedComposer = null;
        agyChipsState.cachedCard = null;
        disconnectCardResizeObserver();
        if (agyChipsState.posTimer) {
            clearInterval(agyChipsState.posTimer);
            agyChipsState.posTimer = 0;
        }
        if (agyChipsState.navCheckTimer) {
            clearTimeout(agyChipsState.navCheckTimer);
            agyChipsState.navCheckTimer = 0;
        }
        if (agyChipsState.posRaf && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(agyChipsState.posRaf);
            agyChipsState.posRaf = 0;
        }
        if (agyChipsState.resizeBound && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
            window.removeEventListener('resize', schedulePositionQuickChips);
            agyChipsState.resizeBound = false;
        }
        if (agyChipsState.scrollBound && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
            window.removeEventListener('scroll', schedulePositionQuickChips, true);
            agyChipsState.scrollBound = false;
        }
        closeQuickChipsPopover();
        if (agyChipsState.barEl) {
            if (typeof agyChipsState.barEl.remove === 'function') agyChipsState.barEl.remove();
            agyChipsState.barEl = null;
        }
        if (agyChipsState.popEl) {
            if (typeof agyChipsState.popEl.remove === 'function') agyChipsState.popEl.remove();
            agyChipsState.popEl = null;
        }
        const st = document.getElementById('antigravity-studio-chips-style');
        if (st && typeof st.remove === 'function') st.remove();
        return;
    }

    if (!document.getElementById('antigravity-studio-chips-style')) {
        const st = document.createElement('style');
        st.id = 'antigravity-studio-chips-style';
        st.textContent = buildQuickChipsCss();
        (document.head || document.documentElement).appendChild(st);
    }

    if (!agyChipsState.barEl) {
        const bar = document.createElement('div');
        bar.id = 'antigravity-studio-chips-bar';
        bar.setAttribute('role', 'toolbar');
        bar.setAttribute('data-agy-no-translate', '1');
        bar.hidden = true;
        bar.setAttribute('hidden', '');
        document.body.appendChild(bar);
        agyChipsState.barEl = bar;
    }

    if (!agyChipsState.popEl) {
        const pop = document.createElement('div');
        pop.id = 'antigravity-studio-chips-pop';
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('data-agy-no-translate', '1');
        pop.hidden = true;
        pop.setAttribute('hidden', '');
        document.body.appendChild(pop);
        agyChipsState.popEl = pop;
    }

    if (!agyChipsState.eventsBound) {
        agyChipsState.eventsBound = true;
        window.addEventListener('keydown', (ev) => {
            if (!ev) return;
            if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && (ev.code === 'KeyQ' || String(ev.key || '').toLowerCase() === 'q')) {
                if (!agyChipsState.enabled) return;
                ev.preventDefault();
                ev.stopPropagation();
                toggleQuickChipsPopover();
            } else if (ev.key === 'Escape' && agyChipsState.popOpen) {
                closeQuickChipsPopover();
            } else if (agyChipsState.enabled && (ev.ctrlKey || ev.metaKey)) {
                // Re-check immediately after navigation shortcuts like Ctrl+, (Settings)
                scheduleNavigationRecheck();
            }
        }, true);
        document.addEventListener('click', (ev) => {
            const t = ev && ev.target;
            const insideChips = Boolean(t && t.closest && t.closest('#antigravity-studio-chips-pop, #antigravity-studio-chips-bar'));
            if (agyChipsState.popOpen && !insideChips) {
                closeQuickChipsPopover();
            }
            if (agyChipsState.enabled && !insideChips) {
                scheduleNavigationRecheck();
            }
        }, true);
        document.addEventListener('focusin', (ev) => {
            if (!agyChipsState.enabled) return;
            const t = ev && ev.target;
            if (t && t.nodeType === 1 && (t.tagName === 'TEXTAREA' || t.isContentEditable || (t.getAttribute && t.getAttribute('contenteditable') === 'true'))) {
                if (t !== agyChipsState.cachedComposer) {
                    agyChipsState.cachedComposer = null;
                    agyChipsState.cachedCard = null;
                    schedulePositionQuickChips();
                }
            }
        }, true);
    }
    if (!agyChipsState.resizeBound && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        agyChipsState.resizeBound = true;
        window.addEventListener('resize', schedulePositionQuickChips, { passive: true });
    }
    if (!agyChipsState.scrollBound && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        agyChipsState.scrollBound = true;
        window.addEventListener('scroll', schedulePositionQuickChips, true);
    }

    renderQuickChipsBar();
    if (!agyChipsState.posTimer) {
        agyChipsState.posTimer = setInterval(() => {
            if (!agyChipsState.enabled || (typeof document !== 'undefined' && document.hidden)) return;
            positionQuickChipsBar();
        }, 700);
        if (agyChipsState.posTimer && typeof agyChipsState.posTimer.unref === 'function') {
            agyChipsState.posTimer.unref();
        }
    }
}

function mountQuickChips() {
    let isTop = true;
    try { isTop = typeof window !== 'undefined' && window.self === window.top; } catch { isTop = false; }
    if (!isTop) return;
    loadQuickSnippets();
    loadScratchpadText();
    const cfg = typeof getAgySettings === 'function' ? getAgySettings() : {};
    syncQuickChipsState(cfg.quickChips !== false);
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_chips = {
        getSnippets: () => agyChipsState.snippets.slice(),
        addSnippet: addQuickSnippet,
        removeSnippet: removeQuickSnippet,
        getScratchpad: () => agyChipsState.scratchpad,
        setScratchpad: (t) => setScratchpadText(t, true),
        insert: insertTextIntoComposer,
        togglePopover: toggleQuickChipsPopover,
        openTab: openQuickChipsTab,
        sync: renderQuickChipsBar,
        reposition: positionQuickChipsBar
    };
}
