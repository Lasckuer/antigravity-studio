// Lightweight adaptive UI, RAM Saver & Workbench UX tweaks (100% local, pure DOM/CSS):
//   1. RAM Saver: CSS content-visibility:auto on off-screen chat turns + automatic webFrame.clearCache() when hidden
//   2. Hide promotional Upgrade banner (preserves "View usage" & model list)
//   3. Chat font scale (85% / 90% / 100% / 110% / 120%) & code ligatures toggle
//   4. Sticky fold/unfold header for long code blocks (>= 48 lines, manual only — never auto-truncated)
//   5. Turn navigation hotkeys (Alt+ArrowUp / Alt+ArrowDown) between user prompts
// Zero idle observer overhead when all DOM-scanning options are off.

const UPGRADE_CTA_RE = /^(?:upgrade(?:\s+to\s+(?:google\s+)?ai\s+(?:ultra|pro|plus))?|get\s+(?:google\s+)?ai\s+(?:ultra|pro)|see\s+plans|перейти\s+на\s+(?:google\s+)?ai\s+(?:ultra|pro|plus)|обновить\s+до\s+(?:google\s+)?ai\s+(?:ultra|pro|plus)|улучшить\s+тариф|обновить\s+тариф)$/i;

const UPGRADE_PROTECTED_NEIGHBOR_RE = /view\s+usage|просмотр\s+использования|gemini\s+\d|claude\s+|orchestrator|выберите\s+модель|choose\s+model|sign\s+out|выйти\s+из\s+аккаунта/i;
const MIC_BUTTON_RE = /\b(?:voice|dictat(?:e|ion)|microph(?:one)?|speech\s+to\s+text|start\s+voice|audio\s+input)\b|голос|микроф|диктов/i;

const CODE_FOLD_MIN_LINES = 48;
const MEMORY_HIDE_FLUSH_MS = 120 * 1000;

let zenUiObserver = null;
let zenUiScanTimer = null;
let zenUiClickBound = false;
let zenUiClickHandler = null;
let turnNavHotkeyBound = false;
let zenFocusHotkeyBound = false;
let lastTurnNavIndex = -1;
let turnFocusTimer = null;
let memorySaverBound = false;
let memoryHideFlushTimer = null;
let memorySaverEnabled = true;

function flushRendererMemoryCaches() {
    try {
        if (typeof window !== 'undefined' && window.__antigravity_studio_memory && typeof window.__antigravity_studio_memory.clearCache === 'function') {
            window.__antigravity_studio_memory.clearCache();
        }
    } catch {}
    try {
        if (typeof agyFxState !== 'undefined' && agyFxState && agyFxState.spriteCache) {
            agyFxState.spriteCache = Object.create(null);
        }
    } catch {}
}

function syncMemorySaverLifecycle(enabled) {
    memorySaverEnabled = Boolean(enabled);
    if (!memorySaverEnabled && memoryHideFlushTimer) {
        clearTimeout(memoryHideFlushTimer);
        memoryHideFlushTimer = null;
    }
    if (memorySaverBound || typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
    let isTop = true;
    try { isTop = window.self === window.top; } catch { isTop = false; }
    if (!isTop) return;
    memorySaverBound = true;
    document.addEventListener('visibilitychange', () => {
        if (memoryHideFlushTimer) {
            clearTimeout(memoryHideFlushTimer);
            memoryHideFlushTimer = null;
        }
        if (!memorySaverEnabled || !document.hidden) return;
        memoryHideFlushTimer = setTimeout(() => {
            memoryHideFlushTimer = null;
            if (memorySaverEnabled && typeof document !== 'undefined' && document.hidden) {
                flushRendererMemoryCaches();
            }
        }, MEMORY_HIDE_FLUSH_MS);
        if (memoryHideFlushTimer && typeof memoryHideFlushTimer.unref === 'function') {
            memoryHideFlushTimer.unref();
        }
    });
}

function clearUpgradeBannerMarkers() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const marked = document.querySelectorAll('[data-agy-studio-upgrade-hidden="1"]');
    for (let i = 0; i < marked.length; i++) {
        marked[i].removeAttribute('data-agy-studio-upgrade-hidden');
    }
}

function markUpgradeBanners(enabled) {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    if (!enabled) {
        clearUpgradeBannerMarkers();
        return;
    }

    const clickables = document.querySelectorAll('button, a, [role="button"]');
    const toHide = new Set();
    for (let i = 0; i < clickables.length; i++) {
        const el = clickables[i];
        if (!el || el.nodeType !== 1) continue;
        if (el.closest && el.closest('#antigravity-studio-panel, #antigravity-studio-switcher-wrap, #antigravity-studio-collector, #antigravity-studio-secret-banner, [data-agy-studio-upgrade-hidden="1"]')) {
            continue;
        }

        const txt = normalizeText(el.textContent || '');
        const orig = normalizeText((el.getAttribute && el.getAttribute('data-original-text')) || '');
        if (!UPGRADE_CTA_RE.test(txt) && !UPGRADE_CTA_RE.test(orig)) {
            continue;
        }

        // Climb up to the compact promo footer/card containing the Upgrade CTA,
        // stopping strictly before any container that holds "View usage" or the model list.
        let target = el;
        let parent = el.parentElement;
        for (let depth = 0; depth < 4 && parent && parent !== document.body && parent !== document.documentElement; depth++) {
            const pTag = parent.tagName;
            const pRole = parent.getAttribute && parent.getAttribute('role');
            if (pTag === 'MAIN' || pTag === 'NAV' || pTag === 'ASIDE' || pRole === 'menu' || pRole === 'listbox' || pRole === 'dialog') {
                break;
            }
            const pText = normalizeText(parent.textContent || '');
            if (pText.length > 260 || UPGRADE_PROTECTED_NEIGHBOR_RE.test(pText)) {
                break;
            }
            if (typeof parent.getBoundingClientRect === 'function') {
                try {
                    const rect = parent.getBoundingClientRect();
                    if (rect && rect.height > 160) break;
                } catch {}
            }
            target = parent;
            parent = parent.parentElement;
        }

        toHide.add(target);
    }
    toHide.forEach((node) => node.setAttribute('data-agy-studio-upgrade-hidden', '1'));
}

function clearCodeFoldingControls() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const bars = document.querySelectorAll('.agy-studio-code-fold-bar');
    for (let i = 0; i < bars.length; i++) {
        if (bars[i] && typeof bars[i].remove === 'function') bars[i].remove();
    }
    const pres = document.querySelectorAll('[data-agy-studio-code-foldable="1"]');
    for (let i = 0; i < pres.length; i++) {
        pres[i].removeAttribute('data-agy-studio-code-foldable');
        pres[i].removeAttribute('data-agy-studio-code-folded');
    }
}

function countCodeLines(preEl) {
    if (!preEl) return 0;
    const codeEl = (preEl.querySelector && preEl.querySelector('code')) || preEl;
    const text = codeEl.textContent || '';
    if (!text) return 0;
    let lines = 1;
    for (let i = 0; i < text.length; i++) {
        if (text.charCodeAt(i) === 10) lines++;
    }
    if (text.endsWith('\n') && lines > 1) lines--;
    return lines;
}

function updateCodeFoldButtonLabel(btn, folded, lineCount) {
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : (typeof isEnglishMode === 'function' ? !isEnglishMode() : true);
    if (isRu) {
        const unit = typeof pluralizeRu === 'function' ? pluralizeRu(lineCount, 'строка', 'строки', 'строк') : 'строк';
        btn.textContent = folded ? `▸ Развернуть код (${lineCount} ${unit})` : `▾ Свернуть код (${lineCount} ${unit})`;
    } else {
        btn.textContent = folded ? `▸ Expand code (${lineCount} lines)` : `▾ Fold code (${lineCount} lines)`;
    }
}

function enhanceCodeBlocks(enabled) {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    if (!enabled) {
        clearCodeFoldingControls();
        return;
    }

    const pres = document.querySelectorAll('pre');
    for (let i = 0; i < pres.length; i++) {
        const pre = pres[i];
        if (!pre || pre.nodeType !== 1) continue;
        if (pre.closest && pre.closest('#antigravity-studio-panel, #antigravity-studio-switcher-wrap, #antigravity-studio-collector, #antigravity-studio-secret-banner, .monaco-editor, .xterm, .terminal-container, [role="dialog"]')) {
            continue;
        }
        const lineCount = countCodeLines(pre);
        if (lineCount < CODE_FOLD_MIN_LINES) continue;

        if (pre.getAttribute('data-agy-studio-code-foldable') === '1') {
            const existingBtn = pre.querySelector && pre.querySelector('.agy-studio-code-fold-btn');
            if (existingBtn) {
                updateCodeFoldButtonLabel(existingBtn, pre.getAttribute('data-agy-studio-code-folded') === '1', lineCount);
            }
            continue;
        }

        pre.setAttribute('data-agy-studio-code-foldable', '1');
        pre.setAttribute('data-agy-studio-code-folded', '0');

        const bar = document.createElement('div');
        bar.className = 'agy-studio-code-fold-bar';
        bar.setAttribute('data-agy-no-translate', '1');

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agy-studio-code-fold-btn';
        updateCodeFoldButtonLabel(btn, false, lineCount);

        btn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            const nextFolded = pre.getAttribute('data-agy-studio-code-folded') !== '1';
            pre.setAttribute('data-agy-studio-code-folded', nextFolded ? '1' : '0');
            updateCodeFoldButtonLabel(btn, nextFolded, countCodeLines(pre));
        });

        bar.appendChild(btn);
        if (pre.firstChild && typeof pre.insertBefore === 'function') {
            pre.insertBefore(bar, pre.firstChild);
        } else if (typeof pre.appendChild === 'function') {
            pre.appendChild(bar);
        }
    }
}

function getChatTurnElements() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return [];
    const primary = document.querySelectorAll('[data-testid="user-message-content"]');
    if (primary && primary.length > 0) return Array.from(primary);
    const fallback = document.querySelectorAll('[data-bubble-side="user"]');
    return fallback ? Array.from(fallback) : [];
}

function navigateChatTurn(direction) {
    const turns = getChatTurnElements();
    if (!turns.length) return null;

    const dir = direction < 0 ? -1 : 1;
    let nextIdx;

    if (lastTurnNavIndex >= 0 && lastTurnNavIndex < turns.length) {
        nextIdx = Math.max(0, Math.min(turns.length - 1, lastTurnNavIndex + dir));
    } else {
        // Pick relative to viewport middle if available, otherwise start from the latest turn
        let currentIdx = turns.length - 1;
        if (typeof window !== 'undefined' && typeof window.innerHeight === 'number' && window.innerHeight > 0) {
            const mid = window.innerHeight * 0.45;
            let bestDist = Infinity;
            for (let i = 0; i < turns.length; i++) {
                if (typeof turns[i].getBoundingClientRect === 'function') {
                    const rect = turns[i].getBoundingClientRect();
                    const dist = Math.abs(rect.top - mid);
                    if (dist < bestDist) {
                        bestDist = dist;
                        currentIdx = i;
                    }
                }
            }
        }
        nextIdx = Math.max(0, Math.min(turns.length - 1, currentIdx + dir));
    }

    lastTurnNavIndex = nextIdx;
    const target = turns[nextIdx];
    if (!target) return null;

    if (typeof target.scrollIntoView === 'function') {
        try {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch {
            try { target.scrollIntoView(); } catch {}
        }
    }

    if (turnFocusTimer) clearTimeout(turnFocusTimer);
    if (typeof document !== 'undefined' && document.querySelectorAll) {
        const prevFocused = document.querySelectorAll('[data-agy-studio-turn-focus="1"]');
        for (let i = 0; i < prevFocused.length; i++) {
            prevFocused[i].removeAttribute('data-agy-studio-turn-focus');
        }
    }
    target.setAttribute('data-agy-studio-turn-focus', '1');
    turnFocusTimer = setTimeout(() => {
        turnFocusTimer = null;
        try { target.removeAttribute('data-agy-studio-turn-focus'); } catch {}
    }, 900);

    return target;
}

function bindTurnNavHotkey() {
    if (turnNavHotkeyBound || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    turnNavHotkeyBound = true;
    window.addEventListener('keydown', (ev) => {
        if (!ev) return;
        const isPrev = typeof matchesStudioShortcut === 'function'
            ? matchesStudioShortcut(ev, 'prevTurn')
            : (ev.altKey && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && ev.key === 'ArrowUp');
        const isNext = !isPrev && (typeof matchesStudioShortcut === 'function'
            ? matchesStudioShortcut(ev, 'nextTurn')
            : (ev.altKey && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && ev.key === 'ArrowDown'));
        if (!isPrev && !isNext) return;
        const cfg = typeof getAgySettings === 'function' ? getAgySettings() : {};
        if (cfg.turnNav === false) return;
        // Do not hijack turn shortcuts inside Monaco code editor or terminal
        const t = ev.target;
        if (t && t.closest && t.closest('.monaco-editor, .xterm, .terminal-container, [role="menu"], [role="listbox"]')) {
            return;
        }
        const moved = navigateChatTurn(isPrev ? -1 : 1);
        if (moved) {
            ev.preventDefault();
            ev.stopPropagation();
        }
    }, true);
}

function bindZenFocusHotkey() {
    if (zenFocusHotkeyBound || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    zenFocusHotkeyBound = true;
    window.addEventListener('keydown', (ev) => {
        if (!ev) return;
        const matched = typeof matchesStudioShortcut === 'function'
            ? matchesStudioShortcut(ev, 'zenFocus')
            : (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && (ev.code === 'KeyZ' || String(ev.key || '').toLowerCase() === 'z' || String(ev.key || '').toLowerCase() === 'я'));
        if (!matched) return;
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof updateAgySettings === 'function' && typeof getAgySettings === 'function') {
            updateAgySettings({ zenFocus: !getAgySettings().zenFocus }, true);
        }
    }, true);
}

function clearZenSidebarMarkers() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const marked = document.querySelectorAll('[data-agy-zen-sidebar="1"], [data-agy-zen-header-shift="1"]');
    for (let i = 0; i < marked.length; i++) {
        marked[i].removeAttribute('data-agy-zen-sidebar');
        marked[i].removeAttribute('data-agy-zen-header-shift');
    }
}

function isZenSettingsPageOpen() {
    if (typeof document === 'undefined' || !document.querySelector) return false;
    const sb = document.querySelector('[data-testid="settings-sidebar"]');
    if (!sb || sb.hidden) return false;
    if (sb.style && (sb.style.display === 'none' || sb.style.visibility === 'hidden')) return false;
    return true;
}

function markZenSidebarElements(enabled) {
    clearZenSidebarMarkers();
    if (!enabled || typeof document === 'undefined' || !document.body || !document.querySelectorAll) return;
    if (isZenSettingsPageOpen()) return;

    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1440;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 900;

    // 1. Direct semantic sidebar tags (never Settings sidebar)
    const direct = document.querySelectorAll('aside:not([data-testid="settings-sidebar"]), [data-testid="sidebar"], [data-testid="left-sidebar"], [data-testid="conversation-list"]');
    for (let i = 0; i < direct.length; i++) {
        const el = direct[i];
        if (!el || (el.closest && el.closest('[data-testid="settings-sidebar"], [id^="antigravity-studio-"]'))) continue;
        if (el.querySelector && el.querySelector('[data-testid="conversation-view"], [data-testid="settings-sidebar"]')) continue;
        el.setAttribute('data-agy-zen-sidebar', '1');
    }

    // 2. Structural left-rail detection for Antigravity 2.x flex/grid layout (e.g. div wrapping chats + Settings button)
    const anchorBtns = document.querySelectorAll('button, a');
    const maxW = Math.min(440, Math.round(vw * 0.36));
    const cap = Math.min(anchorBtns.length, 240);
    for (let i = 0; i < cap; i++) {
        const btn = anchorBtns[i];
        if (!btn || (btn.closest && btn.closest('[data-agy-zen-sidebar="1"], [data-testid="settings-sidebar"], [id^="antigravity-studio-"], [data-testid="conversation-view"]'))) continue;
        if (typeof btn.getBoundingClientRect !== 'function') continue;
        const br = btn.getBoundingClientRect();
        if (!br || br.width <= 0 || br.height <= 0 || br.left > 48 || br.right > maxW) continue;
        // Walk up to find the full-height left sidebar column that does NOT contain the main chat view or composer
        let cur = btn.parentElement;
        let bestCol = null;
        for (let depth = 0; depth < 12 && cur && cur !== document.body && cur !== document.documentElement; depth++) {
            if (cur.querySelector && cur.querySelector('[data-testid="conversation-view"], [data-testid="settings-sidebar"], textarea, [contenteditable="true"]')) {
                break;
            }
            if (typeof cur.getBoundingClientRect === 'function') {
                const r = cur.getBoundingClientRect();
                if (r && r.left <= 16 && r.width >= 150 && r.width <= maxW && r.height >= vh * 0.55) {
                    bestCol = cur;
                } else if (r && r.width > maxW) {
                    break;
                }
            }
            cur = cur.parentElement;
        }
        if (bestCol) {
            bestCol.setAttribute('data-agy-zen-sidebar', '1');
            break;
        }
    }

    // 3. Measure fixed top-left titlebar controls (logo, sidebar toggle, back/forward, search)
    //    and shift the chat breadcrumb header to the right of them so it never overlaps icons!
    let topLeftControlsRight = 0;
    const allTopBtns = document.querySelectorAll('button, [role="button"], a');
    const bCap = Math.min(allTopBtns.length, 180);
    for (let i = 0; i < bCap; i++) {
        const b = allTopBtns[i];
        if (!b || (b.closest && b.closest('[data-agy-zen-sidebar="1"], [id^="antigravity-studio-"], nav[aria-label*="breadcrumb" i]'))) continue;
        if (typeof b.getBoundingClientRect !== 'function') continue;
        const r = b.getBoundingClientRect();
        if (!r || r.width <= 0 || r.width > 64 || r.height <= 0 || r.height > 44) continue;
        if (r.top >= -2 && r.bottom <= 52 && r.left >= 0 && r.right <= 280) {
            if (r.right > topLeftControlsRight) topLeftControlsRight = r.right;
        }
    }
    const safePadPx = Math.max(184, Math.min(320, Math.round(topLeftControlsRight > 0 ? (topLeftControlsRight + 14) : 204)));
    if (document.documentElement && document.documentElement.style && typeof document.documentElement.style.setProperty === 'function') {
        document.documentElement.style.setProperty('--agy-zen-header-pad', `${safePadPx}px`);
    }

    const headerCands = document.querySelectorAll('header nav, nav[aria-label*="breadcrumb" i], header [class*="breadcrumb"], nav, header');
    for (let i = 0; i < headerCands.length; i++) {
        const el = headerCands[i];
        if (!el || (el.closest && el.closest('[data-agy-zen-sidebar="1"], [id^="antigravity-studio-"], [data-agy-zen-header-shift="1"], [data-testid="settings-sidebar"]'))) continue;
        if (el.tagName === 'HEADER' && el.querySelector && el.querySelector('nav')) continue;
        if (typeof el.getBoundingClientRect === 'function') {
            const r = el.getBoundingClientRect();
            if (!r || r.height <= 0 || r.height > 64 || r.top < -4 || r.top > 56) continue;
            // Skip narrow icon-only button toolbars on the far left; shift only the title/breadcrumb strip
            const txt = String(el.textContent || '').trim();
            if (!txt) continue;
            if (r.left < safePadPx) {
                el.setAttribute('data-agy-zen-header-shift', '1');
            }
        } else {
            el.setAttribute('data-agy-zen-header-shift', '1');
        }
    }
}

function syncZenFocusMode(enabled) {
    if (typeof document === 'undefined' || !document.documentElement) return;
    const isOn = Boolean(enabled);
    const settingsOpen = isZenSettingsPageOpen();
    if (isOn) {
        document.documentElement.setAttribute('data-agy-zen', '1');
    } else if (typeof document.documentElement.removeAttribute === 'function') {
        document.documentElement.removeAttribute('data-agy-zen');
    }
    if (settingsOpen) {
        document.documentElement.setAttribute('data-agy-settings-open', '1');
    } else if (typeof document.documentElement.removeAttribute === 'function') {
        document.documentElement.removeAttribute('data-agy-settings-open');
    }

    markZenSidebarElements(isOn && !settingsOpen);

    let isTop = true;
    try { isTop = window.self === window.top; } catch { isTop = false; }
    if (!isTop || !document.body) return;
    let pill = document.getElementById('antigravity-studio-zen-pill');
    if (!isOn) {
        if (pill) pill.remove();
        return;
    }
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    const scDisp = typeof getStudioShortcut === 'function' && typeof formatShortcutDisplay === 'function'
        ? formatShortcutDisplay(getStudioShortcut('zenFocus'))
        : 'Alt+Shift+Z';
    if (!pill) {
        pill = document.createElement('button');
        pill.type = 'button';
        pill.id = 'antigravity-studio-zen-pill';
        pill.setAttribute('data-agy-no-translate', '1');
        pill.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            if (typeof updateAgySettings === 'function') {
                updateAgySettings({ zenFocus: false }, true);
            }
        });
        document.body.appendChild(pill);
    }
    pill.hidden = settingsOpen;
    if (settingsOpen) pill.setAttribute('hidden', '');
    else pill.removeAttribute('hidden');
    pill.textContent = scDisp ? `Zen · ${scDisp}` : 'Zen';
    pill.title = isRu
        ? `Выйти из режима фокуса${scDisp ? ` (${scDisp})` : ''}`
        : `Exit Zen Focus Mode${scDisp ? ` (${scDisp})` : ''}`;
}

function clearMicButtonMarkers() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const marked = document.querySelectorAll('[data-agy-studio-mic-hidden="1"]');
    for (let i = 0; i < marked.length; i++) {
        marked[i].removeAttribute('data-agy-studio-mic-hidden');
    }
}

function markMicButtons(enabled) {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    if (!enabled) {
        clearMicButtonMarkers();
        return;
    }
    const buttons = document.querySelectorAll('button, [role="button"]');
    for (let i = 0; i < buttons.length; i++) {
        const btn = buttons[i];
        if (!btn || btn.nodeType !== 1) continue;
        if (btn.closest && btn.closest('#antigravity-studio-panel, #antigravity-studio-switcher-wrap, [role="dialog"], [role="menu"]')) {
            continue;
        }
        const label = [
            btn.getAttribute && btn.getAttribute('aria-label'),
            btn.getAttribute && btn.getAttribute('title'),
            btn.getAttribute && btn.getAttribute('data-testid'),
            btn.textContent && btn.textContent.length < 32 ? btn.textContent : ''
        ].filter(Boolean).join(' ');
        if (!MIC_BUTTON_RE.test(label)) continue;
        // Restrict to buttons inside or adjacent to a chat composer container
        let inComposer = false;
        let cur = btn.parentElement;
        for (let d = 0; d < 6 && cur && cur !== document.body; d++) {
            if (cur.tagName === 'FORM' || (cur.querySelector && cur.querySelector('textarea, [contenteditable="true"]'))) {
                inComposer = true;
                break;
            }
            cur = cur.parentElement;
        }
        if (inComposer) {
            btn.setAttribute('data-agy-studio-mic-hidden', '1');
        }
    }
}

function runZenUiDomPass(cfg) {
    const settings = cfg || (typeof getAgySettings === 'function' ? getAgySettings() : {});
    const hideUpgradeOn = Boolean(settings.hideUpgradeBanner);
    const hideMicOn = Boolean(settings.hideMicButton);
    const codeFoldingOn = settings.codeFolding !== false;
    markUpgradeBanners(hideUpgradeOn);
    markMicButtons(hideMicOn);
    enhanceCodeBlocks(codeFoldingOn);
    if (settings.zenFocus) {
        syncZenFocusMode(true);
    }
}

function scheduleZenUiPass(delayMs) {
    if (zenUiScanTimer) clearTimeout(zenUiScanTimer);
    zenUiScanTimer = setTimeout(() => {
        zenUiScanTimer = null;
        runZenUiDomPass();
    }, typeof delayMs === 'number' ? delayMs : 120);
}

function syncZenUiObserver(needsObserver) {
    if (typeof document === 'undefined' || !document.body) return;

    if (!needsObserver) {
        if (typeof agyUnsubscribeDom === 'function') {
            agyUnsubscribeDom('zen-ui');
        }
        if (zenUiObserver) {
            try { zenUiObserver.disconnect(); } catch {}
            zenUiObserver = null;
        }
        if (zenUiScanTimer) {
            clearTimeout(zenUiScanTimer);
            zenUiScanTimer = null;
        }
        if (zenUiClickBound && zenUiClickHandler && typeof document.removeEventListener === 'function') {
            document.removeEventListener('click', zenUiClickHandler, true);
            zenUiClickBound = false;
        }
        return;
    }

    if (!zenUiClickBound) {
        zenUiClickBound = true;
        if (!zenUiClickHandler) {
            zenUiClickHandler = () => {
                const cfg = typeof getAgySettings === 'function' ? getAgySettings() : {};
                if (cfg.hideUpgradeBanner || cfg.codeFolding !== false) {
                    scheduleZenUiPass(60);
                }
            };
        }
        document.addEventListener('click', zenUiClickHandler, true);
    }

    const onMutations = (mutations) => {
        for (let i = 0; i < mutations.length; i++) {
            if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
                scheduleZenUiPass(100);
                return;
            }
        }
    };

    if (typeof agySubscribeDom === 'function') {
        agySubscribeDom('zen-ui', { childList: true }, onMutations);
    } else if (!zenUiObserver && typeof MutationObserver !== 'undefined') {
        zenUiObserver = new MutationObserver(onMutations);
        try {
            zenUiObserver.observe(document.body, { childList: true, subtree: true });
        } catch {}
    }
}

function applyZenUiStyles(settings) {
    if (typeof document === 'undefined') return;
    bindTurnNavHotkey();
    bindZenFocusHotkey();

    const cfg = settings || (typeof getAgySettings === 'function' ? getAgySettings() : {});
    const styleId = 'antigravity-studio-zen-style';
    let style = document.getElementById(styleId);

    const memorySaverOn = cfg.memorySaver !== false;
    const zenFocusOn = Boolean(cfg.zenFocus);
    const calmDiffsOn = cfg.calmDiffs !== false;
    const hideUpgradeOn = Boolean(cfg.hideUpgradeBanner);
    const hideMicOn = Boolean(cfg.hideMicButton);
    const fontScale = cfg.chatFontScale && cfg.chatFontScale !== '100' ? String(cfg.chatFontScale) : '';
    const uiFont = cfg.uiFont && cfg.uiFont !== 'default' ? String(cfg.uiFont) : '';
    const codeFont = cfg.codeFont && cfg.codeFont !== 'default' ? String(cfg.codeFont) : '';
    const disableLigatures = cfg.codeLigatures === false;
    const codeFoldingOn = cfg.codeFolding !== false;
    const turnNavOn = cfg.turnNav !== false;
    const rules = [];

    syncMemorySaverLifecycle(memorySaverOn);
    syncZenFocusMode(zenFocusOn);

    if (zenFocusOn) {
        rules.push(`
/* Antigravity Studio: Zen Focus Mode (auto-yields when Settings is open) */
html[data-agy-zen="1"]:not([data-agy-settings-open="1"]) [data-agy-zen-sidebar="1"],
html[data-agy-zen="1"]:not([data-agy-settings-open="1"]) aside:not([data-testid="settings-sidebar"]),
html[data-agy-zen="1"]:not([data-agy-settings-open="1"]) [data-testid="sidebar"],
html[data-agy-zen="1"]:not([data-agy-settings-open="1"]) [data-testid="left-sidebar"],
html[data-agy-zen="1"]:not([data-agy-settings-open="1"]) #antigravity-studio-chips-bar,
html[data-agy-zen="1"]:not([data-agy-settings-open="1"]) #antigravity-studio-bm-fab {
    display: none !important;
}
html[data-agy-zen="1"]:not([data-agy-settings-open="1"]) [data-agy-zen-header-shift="1"] {
    padding-left: var(--agy-zen-header-pad, 204px) !important;
    box-sizing: border-box !important;
}
#antigravity-studio-zen-pill {
    position: fixed;
    right: 16px;
    bottom: 14px;
    z-index: 2147482995;
    padding: 5px 12px;
    border-radius: 9999px;
    border: 1px solid var(--border, rgba(var(--agy-accent-rgb, 138, 180, 248), 0.35));
    background: var(--secondary, rgba(14, 17, 26, 0.84));
    color: var(--foreground, #e2e8f0);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
    opacity: 0.62;
    transition: opacity 0.16s ease, border-color 0.16s ease;
}
#antigravity-studio-zen-pill[hidden] { display: none !important; }
#antigravity-studio-zen-pill:hover {
    opacity: 1;
    border-color: var(--agy-accent, #8ab4f8);
}
`);
    }

    if (calmDiffsOn) {
        rules.push(`
/* Antigravity Studio: Calm Inline Diffs (softer pastel diff tints) */
[data-testid="agent-response"] [data-diff-type="added"],
[data-testid="agent-response"] .diff-added,
[data-testid="agent-response"] .hljs-addition {
    background-color: rgba(52, 211, 153, 0.11) !important;
    border-left: 2px solid rgba(52, 211, 153, 0.52) !important;
}
[data-testid="agent-response"] [data-diff-type="removed"],
[data-testid="agent-response"] .diff-removed,
[data-testid="agent-response"] .hljs-deletion {
    background-color: rgba(248, 113, 113, 0.11) !important;
    border-left: 2px solid rgba(248, 113, 113, 0.52) !important;
}
`);
    }

    if (memorySaverOn) {
        rules.push(`
/* Antigravity Studio: RAM & GPU paint optimization for off-screen messages in long conversations */
[data-testid="conversation-view"] [data-testid="agent-response"],
[data-testid="conversation-view"] [data-bubble-side="user"],
[data-testid="conversation-view"] [data-bubble-side="agent"] {
    content-visibility: auto;
    contain-intrinsic-size: auto 180px;
}
`);
    }

    if (hideUpgradeOn) {
        rules.push(`
/* Antigravity Studio: hide promotional Upgrade banners (keeps View usage & model list intact) */
[data-agy-studio-upgrade-hidden="1"],
[data-testid="upgrade-banner"],
[data-testid="upgrade-cta"],
[data-testid="plan-upgrade-banner"] {
    display: none !important;
}
`);
    }

    if (hideMicOn) {
        rules.push(`
/* Antigravity Studio: hide voice/microphone button in composer */
[data-agy-studio-mic-hidden="1"] {
    display: none !important;
}
`);
    }

    if (uiFont) {
        rules.push(`
/* Antigravity Studio: custom local UI font */
body, button, input, textarea, [data-testid="agent-response"], [data-testid="user-message-content"], .prose {
    font-family: "${uiFont}", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
}
`);
    }

    if (codeFont) {
        rules.push(`
/* Antigravity Studio: custom local code font */
code, pre, .code-block, .monaco-editor .view-lines {
    font-family: "${codeFont}", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important;
}
`);
    }

    if (fontScale) {
        rules.push(`
/* Antigravity Studio: chat typography scale */
[data-testid="agent-response"],
[data-testid="user-message-content"],
[data-bubble-side="agent"],
[data-bubble-side="user"],
.prose {
    font-size: ${fontScale}% !important;
}
`);
    }

    if (disableLigatures) {
        rules.push(`
/* Antigravity Studio: disable code ligatures */
code, pre, .code-block, .monaco-editor {
    font-variant-ligatures: none !important;
    font-feature-settings: "liga" 0, "calt" 0 !important;
}
`);
    }

    if (codeFoldingOn) {
        rules.push(`
/* Antigravity Studio: sticky header & manual folding for long code blocks (>= ${CODE_FOLD_MIN_LINES} lines) */
pre[data-agy-studio-code-foldable="1"] {
    position: relative;
}
pre[data-agy-studio-code-folded="1"] {
    max-height: 220px !important;
    overflow: hidden !important;
}
pre[data-agy-studio-code-folded="1"]::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 44px;
    pointer-events: none;
    background: linear-gradient(to bottom, transparent, rgba(16, 17, 22, 0.92));
}
.agy-studio-code-fold-bar {
    position: sticky;
    top: 0;
    z-index: 3;
    display: flex;
    justify-content: flex-end;
    padding: 3px 6px;
    margin-bottom: 4px;
    background: rgba(24, 25, 30, 0.84);
    backdrop-filter: blur(6px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 6px 6px 0 0;
}
.agy-studio-code-fold-btn {
    border: 1px solid rgba(138, 180, 248, 0.35);
    background: rgba(255, 255, 255, 0.06);
    color: #d2e3fc;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 5px;
    cursor: pointer;
}
.agy-studio-code-fold-btn:hover {
    background: rgba(138, 180, 248, 0.2);
}
`);
    }

    if (turnNavOn) {
        rules.push(`
/* Antigravity Studio: turn navigation highlight */
[data-agy-studio-turn-focus="1"] {
    outline: 2px solid rgba(138, 180, 248, 0.85) !important;
    outline-offset: 3px !important;
    border-radius: 8px;
    transition: outline-color 0.25s ease;
}
`);
    }

    const needsDomObserver = hideUpgradeOn || hideMicOn || codeFoldingOn || zenFocusOn;

    if (rules.length === 0) {
        if (style) style.remove();
        clearUpgradeBannerMarkers();
        clearMicButtonMarkers();
        clearCodeFoldingControls();
        syncZenUiObserver(false);
        return;
    }

    if (!style) {
        style = document.createElement('style');
        style.id = styleId;
        (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = rules.join('\n');

    if (needsDomObserver) {
        runZenUiDomPass(cfg);
        syncZenUiObserver(true);
    } else {
        clearUpgradeBannerMarkers();
        clearMicButtonMarkers();
        clearCodeFoldingControls();
        syncZenUiObserver(false);
    }
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_workbench = {
        navigateTurn: navigateChatTurn,
        enhanceCodeBlocks,
        resetTurnNavIndex: () => { lastTurnNavIndex = -1; },
        toggleZen: () => {
            if (typeof updateAgySettings === 'function' && typeof getAgySettings === 'function') {
                return updateAgySettings({ zenFocus: !getAgySettings().zenFocus }, true).zenFocus;
            }
            return false;
        }
    };
}
