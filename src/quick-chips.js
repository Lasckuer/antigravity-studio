// Quick Action Chips + Local Prompt Snippets & Scratchpad (Alt+Shift+Q, 100% local, zero network)
// Renders a native, frameless inline chip strip above the visible chat composer and an anchored
// Snippets & Scratchpad popover styled with Antigravity's own design tokens.
// Automatically hides whenever Settings, modals, or other views cover the chat composer.

const AGY_SNIPPETS_STORAGE_KEY = 'antigravity_studio_snippets_v1';
const AGY_SCRATCHPAD_STORAGE_KEY = 'antigravity_studio_scratchpad_v1';
const AGY_QUEUE_STORAGE_KEY = 'antigravity_studio_queue_v1';

const AGY_QUEUE_STOP_BTN_RE = /^(?:stop|cancel|interrupt|abort|остановить|отменить|прервать)(?:\s+(?:generating|generation|response|turn|agent|run|task|генерацию|ответ|агента))?$/i;
const AGY_QUEUE_APPROVAL_BTN_RE = /^(?:allow once|always allow|allow this command|run command|approve command|разрешить один раз|всегда разрешать|выполнить команду|подтвердить выполнение)$/i;
const AGY_QUEUE_ERROR_RE = /\b(?:quota exceeded|rate limit exceeded|request failed)\b|(?:лимит исчерпан|превышен лимит запросов)/i;
const AGY_QUEUE_SEND_BTN_RE = /\b(?:send|submit)\b|отправ/i;
const AGY_QUEUE_NON_SEND_RE = /\b(?:stop|cancel|attach|upload|mic|voice|dictat|record)\b|останов|отмен|прикреп|микроф|голос/i;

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
    activeTab: 'snippets', // 'snippets' | 'scratchpad' | 'queue'
    snippets: [],
    scratchpad: '',
    scratchpadSaveTimer: 0,
    queue: [],
    queueAutoRun: false,
    queuePauseReason: '',
    queueLastSentAt: 0,
    queueIdleSince: 0,
    queueTimer: 0,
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

function loadPromptQueue() {
    try {
        const raw = typeof readPersistentKey === 'function' ? readPersistentKey(AGY_QUEUE_STORAGE_KEY) : null;
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
                agyChipsState.queue = arr
                    .filter((item) => item && typeof item.text === 'string' && item.text.trim())
                    .slice(0, 20)
                    .map((item) => ({
                        id: String(item.id || ('q-' + Math.random().toString(36).slice(2, 8))),
                        text: item.text.trim().slice(0, 4000),
                        createdAt: Number(item.createdAt) || Date.now()
                    }));
                return agyChipsState.queue;
            }
        }
    } catch {}
    agyChipsState.queue = [];
    return agyChipsState.queue;
}

function savePromptQueue() {
    if (typeof writePersistentKey === 'function') {
        writePersistentKey(AGY_QUEUE_STORAGE_KEY, JSON.stringify(agyChipsState.queue));
    }
}

function stopPromptQueueTimer() {
    if (agyChipsState.queueTimer) {
        clearInterval(agyChipsState.queueTimer);
        agyChipsState.queueTimer = 0;
    }
}

function syncPromptQueueTimer() {
    if (agyChipsState.enabled && agyChipsState.queueAutoRun && agyChipsState.queue.length > 0) {
        if (!agyChipsState.queueTimer && typeof setInterval === 'function') {
            agyChipsState.queueTimer = setInterval(() => {
                if (typeof document !== 'undefined' && document.hidden) return;
                tickPromptQueue();
            }, 900);
            if (agyChipsState.queueTimer && typeof agyChipsState.queueTimer.unref === 'function') {
                agyChipsState.queueTimer.unref();
            }
        }
    } else {
        stopPromptQueueTimer();
    }
}

function syncQueueButtonOnBar() {
    if (!agyChipsState.barEl || typeof agyChipsState.barEl.querySelector !== 'function') return;
    const qBtn = agyChipsState.barEl.querySelector('#agy-studio-chips-queue');
    if (!qBtn) return;
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : (typeof isEnglishMode === 'function' ? !isEnglishMode() : true);
    const cnt = agyChipsState.queue.length;
    const lbl = qBtn.querySelector('.agy-qc-queue-lbl');
    if (lbl) {
        lbl.textContent = cnt > 0
            ? (isRu ? `Очередь (${cnt})` : `Queue (${cnt})`)
            : (isRu ? 'Очередь' : 'Queue');
    }
    const qState = agyChipsState.queueAutoRun && cnt > 0
        ? 'running'
        : (agyChipsState.queuePauseReason ? 'attention' : (cnt > 0 ? 'queued' : 'idle'));
    qBtn.setAttribute('data-queue-state', qState);
}

function addPromptToQueue(text) {
    const body = String(text || '').trim().slice(0, 4000);
    if (!body) return false;
    agyChipsState.queue.push({
        id: 'q-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        text: body,
        createdAt: Date.now()
    });
    if (agyChipsState.queue.length > 20) {
        agyChipsState.queue = agyChipsState.queue.slice(-20);
    }
    savePromptQueue();
    syncQueueButtonOnBar();
    syncPromptQueueTimer();
    if (agyChipsState.popOpen) renderQuickChipsPopover();
    return true;
}

function removePromptFromQueue(id) {
    const before = agyChipsState.queue.length;
    agyChipsState.queue = agyChipsState.queue.filter((item) => item.id !== id);
    if (agyChipsState.queue.length !== before) {
        if (agyChipsState.queue.length === 0) {
            agyChipsState.queueAutoRun = false;
            agyChipsState.queuePauseReason = '';
            agyChipsState.queueIdleSince = 0;
        }
        savePromptQueue();
        syncQueueButtonOnBar();
        syncPromptQueueTimer();
        if (agyChipsState.popOpen) renderQuickChipsPopover();
        return true;
    }
    return false;
}

function movePromptInQueue(id, delta) {
    const idx = agyChipsState.queue.findIndex((item) => item.id === id);
    if (idx < 0) return false;
    const nextIdx = Math.max(0, Math.min(agyChipsState.queue.length - 1, idx + delta));
    if (nextIdx === idx) return false;
    const [moved] = agyChipsState.queue.splice(idx, 1);
    agyChipsState.queue.splice(nextIdx, 0, moved);
    savePromptQueue();
    if (agyChipsState.popOpen) renderQuickChipsPopover();
    return true;
}

function clearPromptQueue() {
    agyChipsState.queue = [];
    agyChipsState.queueAutoRun = false;
    agyChipsState.queuePauseReason = '';
    agyChipsState.queueIdleSince = 0;
    savePromptQueue();
    syncQueueButtonOnBar();
    syncPromptQueueTimer();
    if (agyChipsState.popOpen) renderQuickChipsPopover();
}

function setPromptQueueAutoRun(active) {
    const next = Boolean(active) && agyChipsState.queue.length > 0;
    agyChipsState.queueAutoRun = next;
    if (next) {
        agyChipsState.queuePauseReason = '';
        agyChipsState.queueIdleSince = 0;
    }
    syncQueueButtonOnBar();
    syncPromptQueueTimer();
    if (agyChipsState.popOpen) renderQuickChipsPopover();
    return agyChipsState.queueAutoRun;
}

function readComposerPlainText(el) {
    if (!el) return '';
    if (typeof readEditableText === 'function') return String(readEditableText(el) || '');
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return String(el.value || '');
    return String(el.textContent || '');
}

function findComposerSendButton(card) {
    if (!card || typeof card.querySelectorAll !== 'function') return null;
    const btns = card.querySelectorAll('button, [role="button"]');
    for (let i = btns.length - 1; i >= 0; i--) {
        const b = btns[i];
        if (!b || b.disabled) continue;
        if (b.getAttribute && b.getAttribute('aria-disabled') === 'true') continue;
        if (!isQuickChipsNodeVisible(b)) continue;
        const type = String((b.getAttribute && b.getAttribute('type')) || '').toLowerCase();
        const sig = [
            b.getAttribute && b.getAttribute('aria-label'),
            b.getAttribute && b.getAttribute('title'),
            b.getAttribute && b.getAttribute('data-testid'),
            b.textContent && b.textContent.length < 28 ? b.textContent : ''
        ].filter(Boolean).join(' ');
        if (AGY_QUEUE_NON_SEND_RE.test(sig)) continue;
        if (type === 'submit' || AGY_QUEUE_SEND_BTN_RE.test(sig)) return b;
    }
    return null;
}

function submitPromptToComposer(text, targetOverride) {
    const chunk = String(text || '').trim();
    if (!chunk) return false;
    const composer = targetOverride || findVisibleChatComposer();
    if (!composer) return false;
    if (!insertTextIntoComposer(chunk, composer)) return false;

    const card = (typeof resolveComposerCard === 'function' ? resolveComposerCard(composer) : composer.parentElement) || composer;
    const fireSubmit = () => {
        const sendBtn = findComposerSendButton(card);
        if (sendBtn && typeof sendBtn.click === 'function') {
            try { sendBtn.click(); return true; } catch {}
        }
        try {
            if (typeof composer.dispatchEvent === 'function') {
                const ev = typeof KeyboardEvent === 'function'
                    ? new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true })
                    : { type: 'keydown', key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true, cancelable: true };
                composer.dispatchEvent(ev);
                return true;
            }
        } catch {}
        return false;
    };

    if (typeof setTimeout === 'function' && typeof window !== 'undefined' && typeof window.KeyboardEvent === 'function') {
        const t = setTimeout(fireSubmit, 90);
        if (t && typeof t.unref === 'function') t.unref();
    } else {
        fireSubmit();
    }
    return true;
}

function detectQueueAgentState() {
    if (typeof agyPulseState !== 'undefined' && agyPulseState && agyPulseState.enabled) {
        if (agyPulseState.state === 'attention') return 'attention';
        if (agyPulseState.state === 'thinking' || agyPulseState.state === 'streaming' || agyPulseState.state === 'tool') {
            return 'busy';
        }
    }
    if (typeof document === 'undefined' || !document.querySelectorAll) return 'idle';

    const alerts = document.querySelectorAll('[role="alert"]');
    for (let i = 0; i < alerts.length; i++) {
        const al = alerts[i];
        if (!al || !isQuickChipsNodeVisible(al)) continue;
        if (al.closest && al.closest(AGY_CHIPS_EXCLUDED_ANCESTORS)) continue;
        if (AGY_QUEUE_ERROR_RE.test(String(al.textContent || ''))) return 'attention';
    }

    let hasStop = false;
    const buttons = document.querySelectorAll('button, [role="button"]');
    const limit = Math.min(buttons.length, 220);
    for (let i = 0; i < limit; i++) {
        const btn = buttons[i];
        if (!btn || btn.disabled || !isQuickChipsNodeVisible(btn)) continue;
        if (btn.getAttribute && btn.getAttribute('aria-disabled') === 'true') continue;
        if (btn.closest && btn.closest('nav, aside, header, [role="tablist"], [role="menubar"], [role="dialog"], #antigravity-studio-chips-bar, #antigravity-studio-chips-pop')) continue;
        const sigs = [
            (btn.textContent || '').trim(),
            (btn.getAttribute && btn.getAttribute('aria-label')) || '',
            (btn.getAttribute && btn.getAttribute('title')) || ''
        ];
        for (let s = 0; s < sigs.length; s++) {
            const sig = sigs[s];
            if (!sig || sig.length > 56) continue;
            if (AGY_QUEUE_APPROVAL_BTN_RE.test(sig)) return 'attention';
            if (AGY_QUEUE_STOP_BTN_RE.test(sig)) hasStop = true;
        }
    }
    if (hasStop) return 'busy';

    const busyNode = document.querySelector && document.querySelector('[data-testid="conversation-view"] [aria-busy="true"]');
    if (busyNode && isQuickChipsNodeVisible(busyNode)) return 'busy';

    return 'idle';
}

function sendQueuedPromptNow(id) {
    const idx = agyChipsState.queue.findIndex((item) => item.id === id);
    if (idx < 0) return false;
    const item = agyChipsState.queue[idx];
    const composer = findVisibleChatComposer();
    if (!composer) return false;
    if (!submitPromptToComposer(item.text, composer)) return false;
    agyChipsState.queue.splice(idx, 1);
    agyChipsState.queueLastSentAt = Date.now();
    agyChipsState.queueIdleSince = 0;
    if (agyChipsState.queue.length === 0) {
        agyChipsState.queueAutoRun = false;
        agyChipsState.queuePauseReason = '';
    }
    savePromptQueue();
    syncQueueButtonOnBar();
    syncPromptQueueTimer();
    if (agyChipsState.popOpen) renderQuickChipsPopover();
    return true;
}

function tickPromptQueue(nowOverride) {
    const now = typeof nowOverride === 'number' ? nowOverride : Date.now();
    if (!agyChipsState.enabled || !agyChipsState.queueAutoRun || agyChipsState.queue.length === 0) {
        if (agyChipsState.queue.length === 0 && agyChipsState.queueAutoRun) {
            agyChipsState.queueAutoRun = false;
        }
        stopPromptQueueTimer();
        syncQueueButtonOnBar();
        return 'stopped';
    }

    if (isQuickChipsSettingsOpen()) {
        agyChipsState.queueIdleSince = 0;
        return 'waiting-settings';
    }

    const agentState = detectQueueAgentState();
    if (agentState === 'attention') {
        agyChipsState.queueAutoRun = false;
        agyChipsState.queuePauseReason = 'attention';
        agyChipsState.queueIdleSince = 0;
        stopPromptQueueTimer();
        syncQueueButtonOnBar();
        if (agyChipsState.popOpen) renderQuickChipsPopover();
        return 'paused-attention';
    }
    if (agentState === 'busy') {
        agyChipsState.queueIdleSince = 0;
        return 'waiting-busy';
    }

    if (agyChipsState.queueLastSentAt && (now - agyChipsState.queueLastSentAt) < 2500) {
        return 'cooldown';
    }

    const composer = findVisibleChatComposer();
    if (!composer) {
        agyChipsState.queueIdleSince = 0;
        return 'waiting-composer';
    }
    if (readComposerPlainText(composer).trim().length > 0) {
        agyChipsState.queueIdleSince = 0;
        return 'waiting-composer';
    }

    if (!agyChipsState.queueIdleSince) {
        agyChipsState.queueIdleSince = now;
        return 'arming';
    }
    if ((now - agyChipsState.queueIdleSince) < 1800) {
        return 'arming';
    }

    const nextItem = agyChipsState.queue[0];
    const cfg = typeof getAgySettings === 'function' ? getAgySettings() : {};
    if (cfg.secretGuard !== false && typeof scanSecrets === 'function') {
        const secrets = scanSecrets(nextItem.text);
        if (Array.isArray(secrets) && secrets.length > 0) {
            agyChipsState.queueAutoRun = false;
            agyChipsState.queuePauseReason = 'secret';
            agyChipsState.queueIdleSince = 0;
            stopPromptQueueTimer();
            syncQueueButtonOnBar();
            if (agyChipsState.popOpen) renderQuickChipsPopover();
            return 'paused-secret';
        }
    }

    if (!submitPromptToComposer(nextItem.text, composer)) {
        return 'waiting-composer';
    }

    agyChipsState.queue.shift();
    agyChipsState.queueLastSentAt = now;
    agyChipsState.queueIdleSince = 0;
    if (agyChipsState.queue.length === 0) {
        agyChipsState.queueAutoRun = false;
        agyChipsState.queuePauseReason = '';
    }
    savePromptQueue();
    syncQueueButtonOnBar();
    syncPromptQueueTimer();
    if (agyChipsState.popOpen) renderQuickChipsPopover();
    return 'sent';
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

function expandPromptTemplateSync(rawText, clipboardText) {
    const src = String(rawText || '');
    if (!src.includes('{{')) return src;
    const now = new Date();
    const pad2 = (n) => String(n).padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
    const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const chatTitle = (typeof document !== 'undefined' && document.title)
        ? String(document.title).replace(/^\(\d+\)\s+/, '').trim()
        : 'Antigravity';
    return src
        .replace(/\{\{\s*date\s*\}\}/gi, dateStr)
        .replace(/\{\{\s*time\s*\}\}/gi, timeStr)
        .replace(/\{\{\s*chat\s*\}\}/gi, chatTitle)
        .replace(/\{\{\s*clipboard\s*\}\}/gi, typeof clipboardText === 'string' ? clipboardText : '');
}

function insertTextIntoComposer(text, targetOverride) {
    const rawChunk = String(text || '');
    if (!rawChunk) return false;
    const el = targetOverride || findVisibleChatComposer();
    if (!el) return false;

    const doWrite = (finalChunk) => {
        if (!finalChunk) return false;
        if (typeof writeAgyEditableText === 'function') {
            return writeAgyEditableText(el, finalChunk, 'append');
        }
        try { if (typeof el.focus === 'function') el.focus(); } catch {}
        if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
            const prev = String(el.value || '');
            const sep = prev && !/\s$/.test(prev) ? ' ' : '';
            el.value = prev + sep + finalChunk;
            return true;
        }
        return false;
    };

    if (/\{\{\s*clipboard\s*\}\}/i.test(rawChunk) && typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        navigator.clipboard.readText().then((clip) => {
            doWrite(expandPromptTemplateSync(rawChunk, String(clip || '').slice(0, 8000)));
        }).catch(() => {
            doWrite(expandPromptTemplateSync(rawChunk, ''));
        });
        return true;
    }

    return doWrite(expandPromptTemplateSync(rawChunk, ''));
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
#antigravity-studio-chips-bar .agy-qc-queue-dot {
    display: none;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    flex-shrink: 0;
}
#antigravity-studio-chips-bar .agy-qc-tool[data-queue-state="queued"] .agy-qc-queue-dot {
    display: inline-block;
    background: var(--agy-accent, #8ab4f8);
}
#antigravity-studio-chips-bar .agy-qc-tool[data-queue-state="running"] .agy-qc-queue-dot {
    display: inline-block;
    background: #34d399;
    box-shadow: 0 0 6px rgba(52, 211, 153, 0.75);
}
#antigravity-studio-chips-bar .agy-qc-tool[data-queue-state="attention"] .agy-qc-queue-dot {
    display: inline-block;
    background: #fbbf24;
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
#antigravity-studio-chips-pop .agy-qcp-queue-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 9px;
    border-radius: 10px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.09));
    background: var(--secondary, rgba(255, 255, 255, 0.04));
    font-size: 11.5px;
}
#antigravity-studio-chips-pop .agy-qcp-queue-bar[data-state="running"] {
    border-color: rgba(52, 211, 153, 0.35);
    background: rgba(16, 185, 129, 0.08);
}
#antigravity-studio-chips-pop .agy-qcp-queue-bar[data-state="attention"] {
    border-color: rgba(251, 191, 36, 0.42);
    background: rgba(245, 158, 11, 0.09);
    color: #fde68a;
}
#antigravity-studio-chips-pop .agy-qcp-queue-idx {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 10.5px;
    color: var(--muted-foreground, #8e9196);
    flex-shrink: 0;
}
#antigravity-studio-chips-pop .agy-qcp-queue-text {
    flex: 1;
    min-width: 0;
    font-size: 12px;
    color: var(--foreground, #f1f3f4);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#antigravity-studio-chips-pop .agy-qcp-mini-acts {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
}
#antigravity-studio-chips-pop .agy-qcp-mini-btn {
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
    transition: background 0.12s ease, color 0.12s ease;
}
#antigravity-studio-chips-pop .agy-qcp-mini-btn:hover {
    background: var(--secondary, rgba(255, 255, 255, 0.10));
    color: var(--foreground, #ffffff);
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
        : (agyChipsState.activeTab === 'queue' ? '#agy-studio-chips-queue' : '#agy-studio-chips-more');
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
    const queueBtn = bar.querySelector('#agy-studio-chips-queue');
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
    if (queueBtn) {
        const active = agyChipsState.popOpen && agyChipsState.activeTab === 'queue';
        queueBtn.setAttribute('data-active', active ? '1' : '0');
        queueBtn.setAttribute('aria-expanded', active ? 'true' : 'false');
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

    const qBtn = document.createElement('button');
    qBtn.type = 'button';
    qBtn.id = 'agy-studio-chips-queue';
    qBtn.className = 'agy-qc-btn agy-qc-tool';
    qBtn.title = isRu ? 'Очередь промптов (автоподача после ответа)' : 'Prompt Queue (auto-send next step)';
    qBtn.appendChild(makeChipsSvgIcon('0 0 16 16', [
        'M3 4.5h7.5',
        'M3 8h6',
        'M3 11.5h5',
        'M11.5 9l2.5 2-2.5 2V9Z'
    ], 12));
    const qLbl = document.createElement('span');
    qLbl.className = 'agy-qc-queue-lbl';
    qLbl.textContent = isRu ? 'Очередь' : 'Queue';
    qBtn.appendChild(qLbl);
    const qDot = document.createElement('span');
    qDot.className = 'agy-qc-queue-dot';
    qDot.setAttribute('aria-hidden', 'true');
    qBtn.appendChild(qDot);
    qBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openQuickChipsTab('queue');
    });
    bar.appendChild(qBtn);

    syncQueueButtonOnBar();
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
        ['scratchpad', isRu ? 'Черновик' : 'Scratchpad'],
        ['queue', isRu ? `Очередь (${agyChipsState.queue.length})` : `Queue (${agyChipsState.queue.length})`]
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
    } else if (agyChipsState.activeTab === 'queue') {
        const qStatusBar = document.createElement('div');
        qStatusBar.className = 'agy-qcp-queue-bar';
        const qState = agyChipsState.queueAutoRun && agyChipsState.queue.length > 0
            ? 'running'
            : (agyChipsState.queuePauseReason ? 'attention' : 'paused');
        qStatusBar.setAttribute('data-state', qState);

        const qStatusTxt = document.createElement('span');
        if (qState === 'running') {
            qStatusTxt.textContent = isRu
                ? 'Автоподача активна · ждём ответ…'
                : 'Auto-run active · waiting for idle…';
        } else if (agyChipsState.queuePauseReason === 'attention') {
            qStatusTxt.textContent = isRu
                ? 'Пауза: агент ждёт подтверждения'
                : 'Paused: agent needs attention';
        } else if (agyChipsState.queuePauseReason === 'secret') {
            qStatusTxt.textContent = isRu
                ? 'Пауза: Секрет-щит обнаружил ключ'
                : 'Paused: Secret Guard flagged a key';
        } else {
            qStatusTxt.textContent = isRu
                ? 'На паузе · шаги отправляются по очереди'
                : 'Paused · prompts send sequentially';
        }
        qStatusBar.appendChild(qStatusTxt);
        pop.appendChild(qStatusBar);

        const qActs = document.createElement('div');
        qActs.className = 'agy-qcp-actions';
        const runBtn = document.createElement('button');
        runBtn.type = 'button';
        runBtn.id = 'agy-studio-queue-toggle-btn';
        runBtn.className = 'agy-qcp-primary';
        runBtn.disabled = agyChipsState.queue.length === 0;
        runBtn.appendChild(makeChipsSvgIcon(
            '0 0 16 16',
            agyChipsState.queueAutoRun ? ['M5.5 3.5v9', 'M10.5 3.5v9'] : ['M5 3.5l7 4.5-7 4.5v-9Z'],
            12
        ));
        const runLbl = document.createElement('span');
        runLbl.textContent = agyChipsState.queueAutoRun
            ? (isRu ? 'Пауза' : 'Pause')
            : (isRu ? 'Запустить автоподачу' : 'Start auto-run');
        runBtn.appendChild(runLbl);
        runBtn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            setPromptQueueAutoRun(!agyChipsState.queueAutoRun);
        });

        const clrQBtn = document.createElement('button');
        clrQBtn.type = 'button';
        clrQBtn.className = 'agy-qcp-secondary';
        clrQBtn.disabled = agyChipsState.queue.length === 0;
        clrQBtn.textContent = isRu ? 'Очистить' : 'Clear';
        clrQBtn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            clearPromptQueue();
        });
        qActs.appendChild(runBtn);
        qActs.appendChild(clrQBtn);
        pop.appendChild(qActs);

        const qList = document.createElement('div');
        qList.className = 'agy-qcp-list';
        if (agyChipsState.queue.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'agy-qcp-empty';
            empty.textContent = isRu
                ? 'Добавьте следующие шаги — они уйдут автоматически, когда агент освободится.'
                : 'Queue follow-up prompts — they send automatically once the agent finishes.';
            qList.appendChild(empty);
        } else {
            for (let i = 0; i < agyChipsState.queue.length; i++) {
                const item = agyChipsState.queue[i];
                const row = document.createElement('div');
                row.className = 'agy-qcp-item';

                const idxSpan = document.createElement('span');
                idxSpan.className = 'agy-qcp-queue-idx';
                idxSpan.textContent = `#${i + 1}`;

                const txtSpan = document.createElement('span');
                txtSpan.className = 'agy-qcp-queue-text';
                txtSpan.textContent = item.text.replace(/\s+/g, ' ').trim();
                txtSpan.title = item.text;

                const mini = document.createElement('div');
                mini.className = 'agy-qcp-mini-acts';

                const sendNow = document.createElement('button');
                sendNow.type = 'button';
                sendNow.className = 'agy-qcp-mini-btn';
                sendNow.title = isRu ? 'Отправить сейчас' : 'Send now';
                sendNow.setAttribute('aria-label', sendNow.title);
                sendNow.appendChild(makeChipsSvgIcon('0 0 16 16', ['M3 8h10', 'M9 4l4 4-4 4'], 12));
                sendNow.addEventListener('click', (ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    sendQueuedPromptNow(item.id);
                });
                mini.appendChild(sendNow);

                if (i > 0) {
                    const upBtn = document.createElement('button');
                    upBtn.type = 'button';
                    upBtn.className = 'agy-qcp-mini-btn';
                    upBtn.title = isRu ? 'Поднять выше' : 'Move up';
                    upBtn.setAttribute('aria-label', upBtn.title);
                    upBtn.appendChild(makeChipsSvgIcon('0 0 16 16', ['M8 12.5v-9', 'M4.5 7L8 3.5 11.5 7'], 12));
                    upBtn.addEventListener('click', (ev) => {
                        ev.preventDefault();
                        ev.stopPropagation();
                        movePromptInQueue(item.id, -1);
                    });
                    mini.appendChild(upBtn);
                }

                const delBtn = document.createElement('button');
                delBtn.type = 'button';
                delBtn.className = 'agy-qcp-del';
                delBtn.title = isRu ? 'Удалить' : 'Remove';
                delBtn.setAttribute('aria-label', delBtn.title);
                delBtn.appendChild(makeChipsSvgIcon('0 0 16 16', ['M4.5 4.5l7 7', 'M11.5 4.5l-7 7'], 12));
                delBtn.addEventListener('click', (ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    removePromptFromQueue(item.id);
                });
                mini.appendChild(delBtn);

                row.appendChild(idxSpan);
                row.appendChild(txtSpan);
                row.appendChild(mini);
                qList.appendChild(row);
            }
        }
        pop.appendChild(qList);

        const qForm = document.createElement('div');
        qForm.className = 'agy-qcp-form';
        const qInput = document.createElement('textarea');
        qInput.id = 'agy-studio-queue-input';
        qInput.className = 'agy-qcp-textarea';
        qInput.rows = 2;
        qInput.placeholder = isRu ? 'Следующий промпт в очередь (Ctrl+Enter)…' : 'Next queued prompt (Ctrl+Enter)…';

        const qAddBtn = document.createElement('button');
        qAddBtn.type = 'button';
        qAddBtn.className = 'agy-qcp-primary';
        qAddBtn.disabled = true;
        qAddBtn.appendChild(makeChipsSvgIcon('0 0 16 16', ['M8 3.25v9.5', 'M3.25 8h9.5'], 13));
        const qAddLbl = document.createElement('span');
        qAddLbl.textContent = isRu ? 'Добавить в очередь' : 'Add to queue';
        qAddBtn.appendChild(qAddLbl);

        const syncQAdd = () => { qAddBtn.disabled = !qInput.value.trim(); };
        const submitQueueItem = () => {
            if (addPromptToQueue(qInput.value)) {
                qInput.value = '';
                syncQAdd();
            }
        };
        qInput.addEventListener('input', syncQAdd);
        qInput.addEventListener('keydown', (ev) => {
            if (ev && (ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
                ev.preventDefault();
                ev.stopPropagation();
                submitQueueItem();
            }
        });
        qAddBtn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            submitQueueItem();
        });

        qForm.appendChild(qInput);
        qForm.appendChild(qAddBtn);
        pop.appendChild(qForm);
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
    agyChipsState.activeTab = (tabId === 'scratchpad' || tabId === 'queue') ? tabId : 'snippets';
    agyChipsState.popOpen = true;
    renderQuickChipsPopover();
    agyChipsState.popEl.hidden = false;
    agyChipsState.popEl.removeAttribute('hidden');
    syncBarActiveTriggerStates();
    positionQuickChipsPopover();
    if (typeof document !== 'undefined') {
        const focusId = agyChipsState.activeTab === 'scratchpad'
            ? 'agy-studio-scratchpad-input'
            : (agyChipsState.activeTab === 'queue' ? 'agy-studio-queue-input' : '');
        const el = focusId ? document.getElementById(focusId) : null;
        if (el && typeof el.focus === 'function') {
            try { el.focus(); } catch {}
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
        agyChipsState.queueAutoRun = false;
        stopPromptQueueTimer();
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
            const matchedChips = typeof matchesStudioShortcut === 'function'
                ? matchesStudioShortcut(ev, 'quickChips')
                : (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && (ev.code === 'KeyQ' || String(ev.key || '').toLowerCase() === 'q'));
            if (matchedChips) {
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
    loadPromptQueue();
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
        getQueue: () => agyChipsState.queue.slice(),
        addToQueue: addPromptToQueue,
        removeFromQueue: removePromptFromQueue,
        moveInQueue: movePromptInQueue,
        clearQueue: clearPromptQueue,
        setQueueAutoRun: setPromptQueueAutoRun,
        sendQueuedNow: sendQueuedPromptNow,
        getQueueState: () => ({
            autoRun: agyChipsState.queueAutoRun,
            pauseReason: agyChipsState.queuePauseReason,
            count: agyChipsState.queue.length
        }),
        tickQueue: tickPromptQueue,
        insert: insertTextIntoComposer,
        togglePopover: toggleQuickChipsPopover,
        openTab: openQuickChipsTab,
        sync: renderQuickChipsBar,
        reposition: positionQuickChipsBar
    };
}
