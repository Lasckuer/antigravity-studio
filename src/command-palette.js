// Command Palette + Global Local Chat Search (Alt+Shift+K, 100% local, 0 CDP, 0 innerHTML)
// Raycast / Linear-style launcher for Antigravity Studio actions, live theme/backdrop preview,
// and instant full-text search across local ~/.gemini/antigravity/brain/*/transcript.jsonl sessions.

const agyPaletteState = {
    open: false,
    mode: 'commands', // 'commands' | 'themes' | 'chats'
    query: '',
    selectedIdx: 0,
    items: [],
    chatResults: [],
    chatSearching: false,
    searchTimer: 0,
    previewSnapshot: null,
    overlayEl: null,
    inputEl: null,
    listEl: null,
    tabsEl: null,
    footerEl: null,
    bound: false
};

function buildCommandPaletteCss() {
    return `
#antigravity-studio-palette-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483060;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: min(12vh, 104px);
    background: rgba(6, 8, 14, 0.48);
    font-family: inherit;
}
#antigravity-studio-palette-backdrop[hidden] { display: none !important; }
#antigravity-studio-palette-modal {
    width: min(600px, calc(100vw - 32px));
    max-height: min(520px, calc(100vh - 136px));
    display: flex;
    flex-direction: column;
    border-radius: 16px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
    background: var(--popover, var(--card, #141620));
    color: var(--popover-foreground, var(--foreground, #eef2ff));
    box-shadow: 0 22px 58px rgba(0, 0, 0, 0.56);
    contain: layout style paint;
    overflow: hidden;
}
.agy-cp-top {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--border, rgba(255, 255, 255, 0.08));
}
.agy-cp-input-shell {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 36px;
    padding: 0 13px;
    border-radius: 9999px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.11));
    background: var(--secondary, rgba(255, 255, 255, 0.055));
    transition: border-color 0.14s ease, background 0.14s ease;
}
.agy-cp-input-shell:focus-within {
    border-color: rgba(var(--agy-accent-rgb, 138, 180, 248), 0.55);
    background: color-mix(in srgb, var(--secondary, rgba(255, 255, 255, 0.08)) 125%, transparent);
}
.agy-cp-search-icon {
    opacity: 0.6;
    flex-shrink: 0;
    color: var(--muted-foreground, #8e9196);
}
#agy-cp-input {
    flex: 1;
    min-width: 0;
    border: none !important;
    outline: none !important;
    box-shadow: none !important;
    background: transparent !important;
    color: var(--foreground, #f8fafc);
    font: inherit;
    font-size: 13.5px;
    padding: 0;
    margin: 0;
}
#agy-cp-input::placeholder {
    color: var(--muted-foreground, #8e9196);
}
.agy-cp-tabs {
    display: inline-flex;
    gap: 2px;
    padding: 3px;
    border-radius: 9999px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.10));
    background: transparent;
    flex-shrink: 0;
}
.agy-cp-tab {
    appearance: none;
    border: 1px solid transparent;
    border-radius: 9999px;
    background: transparent;
    color: var(--muted-foreground, #9aa0a6);
    font: inherit;
    font-size: 11.5px;
    font-weight: 500;
    padding: 4px 10px;
    cursor: pointer;
    transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}
.agy-cp-tab:hover {
    color: var(--foreground, #f1f5f9);
}
.agy-cp-tab[data-active="1"] {
    background: var(--secondary, rgba(255, 255, 255, 0.12));
    border-color: var(--border, rgba(255, 255, 255, 0.09));
    color: var(--foreground, #ffffff);
}
.agy-cp-list {
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 6px 8px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: 160px;
    scrollbar-width: thin;
}
.agy-cp-item {
    appearance: none;
    width: 100%;
    border: 1px solid transparent;
    border-radius: 11px;
    background: transparent;
    color: inherit;
    font: inherit;
    padding: 9px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    text-align: left;
    cursor: pointer;
    transition: background 0.1s ease, border-color 0.1s ease;
}
.agy-cp-item:hover,
.agy-cp-item[data-selected="1"] {
    background: var(--secondary, rgba(255, 255, 255, 0.08));
    border-color: var(--border, rgba(255, 255, 255, 0.10));
}
.agy-cp-item-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    flex: 1;
}
.agy-cp-item-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
}
.agy-cp-item-title {
    font-size: 13.5px;
    font-weight: 500;
    color: var(--foreground, #f1f5f9);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.agy-cp-item-sub {
    font-size: 12px;
    color: var(--muted-foreground, #8e9196);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.agy-cp-dots {
    display: inline-flex;
    gap: 2px;
    padding: 2px;
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.28);
    flex-shrink: 0;
}
.agy-cp-dot {
    width: 5px;
    height: 12px;
    border-radius: 2px;
    display: inline-block;
}
.agy-cp-kbd {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11px;
    padding: 3px 10px;
    border-radius: 9999px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.13));
    background: var(--secondary, rgba(255, 255, 255, 0.05));
    color: var(--foreground, #dbe4f0);
    flex-shrink: 0;
}
.agy-cp-kbd-plus {
    opacity: 0.45;
    font-size: 10px;
}
.agy-cp-badge {
    font-size: 10.5px;
    font-weight: 500;
    padding: 2px 8px;
    border-radius: 9999px;
    background: rgba(var(--agy-accent-rgb, 138, 180, 248), 0.15);
    color: var(--agy-accent, #8ab4f8);
    flex-shrink: 0;
}
.agy-cp-empty {
    padding: 28px 16px;
    text-align: center;
    color: var(--muted-foreground, #8e9196);
    font-size: 12.5px;
}
.agy-cp-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 14px;
    border-top: 1px solid var(--border, rgba(255, 255, 255, 0.08));
    font-size: 11px;
    color: var(--muted-foreground, #8e9196);
}
`;
}

function restorePalettePreviewIfNeeded() {
    if (!agyPaletteState.previewSnapshot) return;
    const snap = agyPaletteState.previewSnapshot;
    agyPaletteState.previewSnapshot = null;
    if (typeof applyVisualSuite === 'function') {
        applyVisualSuite(snap);
    }
}

function previewPaletteVisualPatch(patch) {
    if (!patch || typeof getAgySettings !== 'function' || typeof applyVisualSuite !== 'function') return;
    if (!agyPaletteState.previewSnapshot) {
        agyPaletteState.previewSnapshot = getAgySettings();
    }
    const base = agyPaletteState.previewSnapshot;
    const previewCfg = Object.assign({}, base, patch);
    applyVisualSuite(previewCfg);
}

function buildPaletteCommands(isRu) {
    const cfg = typeof getAgySettings === 'function' ? getAgySettings() : {};
    const scOf = (id, fb) => (typeof getStudioShortcut === 'function' ? getStudioShortcut(id) : fb);
    const cmds = [
        {
            id: 'zen-focus',
            title: isRu ? 'Режим фокуса (Zen Mode)' : 'Toggle Zen Focus Mode',
            sub: cfg.zenFocus ? (isRu ? 'Сейчас включён' : 'Currently active') : (isRu ? 'Скрыть сайдбар и оставить чистый чат' : 'Hide sidebar for distraction-free chat'),
            kbd: scOf('zenFocus', 'Alt+Shift+Z'),
            isShortcut: true,
            keywords: 'zen focus hide sidebar фокус дзен',
            run: () => {
                if (typeof updateAgySettings === 'function') updateAgySettings({ zenFocus: !getAgySettings().zenFocus }, true);
            }
        },
        {
            id: 'privacy-curtain',
            title: isRu ? 'Шторка приватности' : 'Toggle Smart Privacy Curtain',
            sub: cfg.privacyCurtain ? (isRu ? 'Активна — скрывает секреты' : 'Active — masking secrets') : (isRu ? 'Размыть пути, email, IP и ключи на экране' : 'Blur paths, emails, IPs, and tokens on screen'),
            kbd: scOf('privacyCurtain', 'Alt+Shift+H'),
            isShortcut: true,
            keywords: 'privacy blur mask secret приватность шторка',
            run: () => {
                if (typeof updateAgySettings === 'function') updateAgySettings({ privacyCurtain: !getAgySettings().privacyCurtain }, true);
            }
        },
        {
            id: 'cockpit',
            title: isRu ? 'Открыть Кокпит контекста и токенов' : 'Open Context & Token Cockpit',
            sub: isRu ? 'X-Ray контекста, KV-кэш, tok/s, файлы и 30 дней' : 'Context X-Ray, KV-cache, tok/s, files & 30-day heatmap',
            kbd: '0 CDP',
            keywords: 'cockpit stats tokens context telemetry кокпит токены',
            run: () => {
                if (typeof toggleSessionStatsPopover === 'function') toggleSessionStatsPopover();
            }
        },
        {
            id: 'smart-handoff',
            title: isRu ? 'Скопировать Smart /handoff (0 токенов)' : 'Copy Smart /handoff Summary (0 LLM tokens)',
            sub: isRu ? 'Сводка целей, файлов и инструментов (очищено Secret Guard)' : 'Structured goals, touched files & tools (Secret Guard sanitized)',
            kbd: 'Handoff',
            keywords: 'handoff summary copy сводка перенос',
            run: () => {
                if (typeof copySmartHandoffSummary === 'function') copySmartHandoffSummary();
            }
        },
        {
            id: 'insert-compact',
            title: isRu ? 'Вставить /compact в поле ввода' : 'Insert /compact into Composer',
            sub: isRu ? 'Быстро сжать контекст диалога' : 'Compact current conversation context',
            kbd: '/compact',
            keywords: 'compact compress context сжать',
            run: () => {
                if (typeof insertSlashCompactIntoComposer === 'function') insertSlashCompactIntoComposer();
            }
        },
        {
            id: 'share-png',
            title: isRu ? 'Сохранить PNG-карточку последнего кода / ответа' : 'Save Shareable PNG Card (Last Code / Reply)',
            sub: isRu ? 'Оффлайн Retina PNG в стиле текущей темы' : 'Offline Retina PNG card matching active theme',
            kbd: 'PNG 2x',
            keywords: 'png card screenshot image share ray.so картинка скриншот',
            run: () => {
                if (typeof openShareCardForLatest === 'function') openShareCardForLatest();
            }
        },
        {
            id: 'snippets',
            title: isRu ? 'Сниппеты, Черновик и Очередь промптов' : 'Open Snippets, Scratchpad & Prompt Queue',
            sub: isRu ? 'Управление быстрыми промптами и очередью' : 'Manage snippets, scratchpad, and auto-queue',
            kbd: scOf('quickChips', 'Alt+Shift+Q'),
            isShortcut: true,
            keywords: 'snippets scratchpad queue сниппеты черновик очередь',
            run: () => {
                if (typeof window !== 'undefined' && window.__antigravity_studio_chips && typeof window.__antigravity_studio_chips.openTab === 'function') {
                    window.__antigravity_studio_chips.openTab('snippets');
                }
            }
        },
        {
            id: 'bookmarks',
            title: isRu ? 'Открыть закладки чата' : 'Open Chat Bookmarks',
            sub: isRu ? 'Перейти к сохранённым сообщениям' : 'Jump to pinned messages in this conversation',
            kbd: scOf('bookmarks', 'Alt+Shift+B'),
            isShortcut: true,
            keywords: 'bookmarks pins закладки',
            run: () => {
                if (typeof toggleBookmarkDrawer === 'function') toggleBookmarkDrawer();
            }
        },
        {
            id: 'export-md',
            title: isRu ? 'Экспорт текущего чата в Markdown (.md)' : 'Export Current Chat to Markdown (.md)',
            sub: isRu ? 'Скачать чистый Markdown без служебных панелей' : 'Download clean Markdown transcript',
            kbd: scOf('exportMarkdown', 'Alt+Shift+M'),
            isShortcut: true,
            keywords: 'export markdown download экспорт',
            run: () => {
                if (typeof downloadChatMarkdown === 'function') downloadChatMarkdown();
            }
        },
        {
            id: 'film-grain',
            title: isRu ? 'Плёночное зерно (Film Grain, 0% CPU)' : 'Toggle Film Grain Overlay (0% CPU)',
            sub: cfg.filmGrain ? (isRu ? 'Сейчас включено' : 'Currently enabled') : (isRu ? 'Убирает бандинг градиентов на тёмных темах' : 'Removes gradient banding on dark themes'),
            kbd: cfg.filmGrain ? 'ON' : 'OFF',
            keywords: 'grain noise film texture зерно шум',
            run: () => {
                if (typeof updateAgySettings === 'function') updateAgySettings({ filmGrain: !getAgySettings().filmGrain }, true);
            }
        },
        {
            id: 'sound-cycle',
            title: isRu ? 'Переключить звук завершения ответа' : 'Cycle Completion Chime Sound',
            sub: `${isRu ? 'Сейчас' : 'Current'}: ${cfg.completionSound || 'off'}`,
            kbd: 'Audio',
            keywords: 'sound audio chime bell звук уведомление',
            run: () => {
                const order = ['off', 'glass', 'zen', 'radar'];
                const cur = cfg.completionSound || 'off';
                const next = order[(order.indexOf(cur) + 1) % order.length];
                if (typeof updateAgySettings === 'function') updateAgySettings({ completionSound: next }, true);
                if (next !== 'off' && typeof playStudioChime === 'function') playStudioChime(next, 'done');
            }
        },
        {
            id: 'mode-themes',
            title: isRu ? 'Переключить тему или живой фон (с превью)…' : 'Switch Theme or Live Backdrop (Live Preview)…',
            sub: isRu ? '22+ темы и спокойные фоны — наведите для предпросмотра' : '22+ themes & calm backdrops — highlight to live-preview',
            kbd: 'Tab',
            keywords: 'theme wallpaper backdrop тема фон обои',
            keepOpen: true,
            run: () => {
                setCommandPaletteMode('themes');
            }
        },
        {
            id: 'mode-chats',
            title: isRu ? 'Поиск по всем локальным чатам…' : 'Search Across All Local Chats…',
            sub: isRu ? 'Мгновенный поиск по transcript.jsonl (0 CDP)' : 'Instant offline full-text search across transcript.jsonl (0 CDP)',
            kbd: 'Tab',
            keywords: 'search history chats find transcript поиск чаты история',
            keepOpen: true,
            run: () => {
                setCommandPaletteMode('chats');
            }
        }
    ];
    return cmds;
}

function buildPaletteThemeItems(isRu) {
    const cfg = typeof getAgySettings === 'function' ? getAgySettings() : {};
    const out = [];
    if (typeof AGY_THEME_PRESETS === 'object' && AGY_THEME_PRESETS) {
        const ids = Object.keys(AGY_THEME_PRESETS);
        for (let i = 0; i < ids.length; i++) {
            const p = AGY_THEME_PRESETS[ids[i]];
            if (!p) continue;
            out.push({
                id: 'theme:' + p.id,
                kind: 'theme',
                title: isRu ? p.label : (p.labelEn || p.label),
                sub: `${isRu ? 'Тема' : 'Theme'} · ${isRu ? (p.hint || '') : (p.hintEn || p.hint || '')}`,
                dots: p.preview,
                active: cfg.theme === p.id,
                keywords: `theme ${p.id} ${p.label} ${p.labelEn || ''} ${p.hint || ''} ${p.hintEn || ''}`,
                previewPatch: Object.assign({ theme: p.id }, p.bundle || {}),
                run: () => {
                    agyPaletteState.previewSnapshot = null;
                    if (typeof applyThemePresetBundle === 'function') applyThemePresetBundle(p.id);
                    else if (typeof updateAgySettings === 'function') updateAgySettings({ theme: p.id }, true);
                }
            });
        }
    }
    if (Array.isArray(AGY_WALLPAPER_PRESETS)) {
        for (let i = 0; i < AGY_WALLPAPER_PRESETS.length; i++) {
            const w = AGY_WALLPAPER_PRESETS[i];
            if (!w || w.id === 'custom') continue;
            out.push({
                id: 'wp:' + w.id,
                kind: 'wallpaper',
                title: `${isRu ? 'Фон' : 'Backdrop'}: ${isRu ? w.label : (w.labelEn || w.label)}`,
                sub: isRu ? (w.hint || '') : (w.hintEn || w.hint || ''),
                active: cfg.wallpaper === w.id,
                keywords: `wallpaper backdrop фон обои ${w.id} ${w.label} ${w.labelEn || ''}`,
                previewPatch: { wallpaper: w.id },
                run: () => {
                    agyPaletteState.previewSnapshot = null;
                    if (typeof updateAgySettings === 'function') updateAgySettings({ wallpaper: w.id }, true);
                }
            });
        }
    }
    return out;
}

function formatShortAge(ms, isRu) {
    if (!ms) return '';
    const diffMin = Math.max(0, Math.round((Date.now() - ms) / 60000));
    if (diffMin < 60) return isRu ? `${diffMin}м` : `${diffMin}m`;
    const diffH = Math.round(diffMin / 60);
    if (diffH < 48) return isRu ? `${diffH}ч` : `${diffH}h`;
    const diffD = Math.round(diffH / 24);
    return isRu ? `${diffD}д` : `${diffD}d`;
}

function triggerPaletteChatSearch(q) {
    if (agyPaletteState.searchTimer) {
        clearTimeout(agyPaletteState.searchTimer);
        agyPaletteState.searchTimer = 0;
    }
    const trimmed = String(q || '').trim();
    if (trimmed.length < 2) {
        agyPaletteState.chatResults = [];
        agyPaletteState.chatSearching = false;
        renderCommandPaletteList();
        return;
    }
    const bridge = typeof window !== 'undefined' ? window.__antigravity_studio_stats : null;
    if (!bridge || typeof bridge.search !== 'function') {
        agyPaletteState.chatResults = [];
        agyPaletteState.chatSearching = false;
        renderCommandPaletteList();
        return;
    }
    agyPaletteState.chatSearching = true;
    renderCommandPaletteList();
    agyPaletteState.searchTimer = setTimeout(async () => {
        agyPaletteState.searchTimer = 0;
        try {
            const res = await bridge.search(trimmed, { limit: 24 });
            if (agyPaletteState.query.trim() !== trimmed) return;
            agyPaletteState.chatSearching = false;
            agyPaletteState.chatResults = (res && res.ok && Array.isArray(res.results)) ? res.results : [];
            agyPaletteState.selectedIdx = 0;
            renderCommandPaletteList();
        } catch {
            agyPaletteState.chatSearching = false;
            agyPaletteState.chatResults = [];
            renderCommandPaletteList();
        }
    }, 170);
}

function computeFilteredPaletteItems() {
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    const q = String(agyPaletteState.query || '').trim().toLowerCase();

    if (agyPaletteState.mode === 'chats') {
        return agyPaletteState.chatResults.map((r) => ({
            id: 'chat:' + r.convId,
            title: r.title || ('#' + String(r.convId || '').slice(0, 8)),
            sub: r.snippet || '',
            kbd: `${formatShortAge(r.updatedAtMs, isRu)} · ×${r.matchCount || 1}`,
            badge: r.role === 'user' ? (isRu ? 'Вы' : 'You') : 'AI',
            run: () => {
                try {
                    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && r.snippet) {
                        navigator.clipboard.writeText(r.snippet).catch(() => {});
                    }
                } catch {}
                if (typeof agySessionStatsState !== 'undefined' && agySessionStatsState) {
                    agySessionStatsState.pinnedConvId = r.convId;
                    agySessionStatsState.activeTab = 'session';
                    if (typeof refreshSessionStats === 'function') refreshSessionStats();
                    if (!agySessionStatsState.popOpen && typeof toggleSessionStatsPopover === 'function') {
                        toggleSessionStatsPopover();
                    }
                }
            }
        }));
    }

    const source = agyPaletteState.mode === 'themes'
        ? buildPaletteThemeItems(isRu)
        : buildPaletteCommands(isRu);
    if (!q) return source;
    const tokens = q.split(/\s+/).filter(Boolean);
    return source.filter((item) => {
        const hay = `${item.title} ${item.sub || ''} ${item.keywords || ''}`.toLowerCase();
        for (let i = 0; i < tokens.length; i++) {
            if (!hay.includes(tokens[i])) return false;
        }
        return true;
    });
}

function syncCommandPaletteLocaleChrome(isRu) {
    if (agyPaletteState.tabsEl && typeof agyPaletteState.tabsEl.querySelectorAll === 'function') {
        const labels = {
            commands: isRu ? 'Команды' : 'Commands',
            themes: isRu ? 'Темы' : 'Themes',
            chats: isRu ? 'Чаты' : 'Chats'
        };
        const tabs = agyPaletteState.tabsEl.querySelectorAll('.agy-cp-tab');
        for (let i = 0; i < tabs.length; i++) {
            const m = tabs[i].getAttribute('data-mode');
            if (m && labels[m]) tabs[i].textContent = labels[m];
            tabs[i].setAttribute('data-active', m === agyPaletteState.mode ? '1' : '0');
        }
    }
    if (agyPaletteState.footerEl && agyPaletteState.footerEl.firstChild) {
        agyPaletteState.footerEl.firstChild.textContent = isRu
            ? '↑↓ выбор · Enter выполнить · Tab режим · Esc закрыть'
            : '↑↓ navigate · Enter run · Tab switch mode · Esc close';
    }
    const modal = typeof document !== 'undefined' ? document.getElementById('antigravity-studio-palette-modal') : null;
    if (modal && typeof modal.setAttribute === 'function') {
        modal.setAttribute('aria-label', isRu ? 'Палитра команд Antigravity Studio' : 'Antigravity Studio Command Palette');
    }
}

function renderCommandPaletteList() {
    if (!agyPaletteState.listEl) return;
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    const listEl = agyPaletteState.listEl;
    if (typeof clearAgyNodeChildren === 'function') clearAgyNodeChildren(listEl);
    else while (listEl.firstChild) listEl.removeChild(listEl.firstChild);

    syncCommandPaletteLocaleChrome(isRu);

    if (agyPaletteState.mode === 'chats') {
        const q = String(agyPaletteState.query || '').trim();
        if (q.length < 2) {
            const empty = document.createElement('div');
            empty.className = 'agy-cp-empty';
            empty.textContent = isRu
                ? 'Введите минимум 2 символа для локального поиска по всем прошлым чатам (transcript.jsonl · 0 CDP)'
                : 'Type at least 2 characters to search all local chat transcripts (transcript.jsonl · 0 CDP)';
            listEl.appendChild(empty);
            agyPaletteState.items = [];
            return;
        }
        if (agyPaletteState.chatSearching) {
            const empty = document.createElement('div');
            empty.className = 'agy-cp-empty';
            empty.textContent = isRu ? 'Поиск по локальным сессиям…' : 'Searching local sessions…';
            listEl.appendChild(empty);
            agyPaletteState.items = [];
            return;
        }
    }

    const items = computeFilteredPaletteItems();
    agyPaletteState.items = items;
    if (agyPaletteState.selectedIdx >= items.length) agyPaletteState.selectedIdx = Math.max(0, items.length - 1);

    if (items.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'agy-cp-empty';
        empty.textContent = isRu ? 'Ничего не найдено' : 'No matching results';
        listEl.appendChild(empty);
        return;
    }

    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agy-cp-item';
        btn.setAttribute('data-selected', i === agyPaletteState.selectedIdx ? '1' : '0');
        btn.setAttribute('data-idx', String(i));

        const main = document.createElement('div');
        main.className = 'agy-cp-item-main';
        const row = document.createElement('div');
        row.className = 'agy-cp-item-row';

        if (Array.isArray(it.dots) && it.dots.length > 0) {
            const dots = document.createElement('span');
            dots.className = 'agy-cp-dots';
            for (let d = 0; d < Math.min(3, it.dots.length); d++) {
                const dot = document.createElement('span');
                dot.className = 'agy-cp-dot';
                dot.style.background = it.dots[d];
                dots.appendChild(dot);
            }
            row.appendChild(dots);
        }
        if (it.badge) {
            const b = document.createElement('span');
            b.className = 'agy-cp-badge';
            b.textContent = it.badge;
            row.appendChild(b);
        }
        const title = document.createElement('span');
        title.className = 'agy-cp-item-title';
        title.textContent = it.title;
        row.appendChild(title);
        main.appendChild(row);

        if (it.sub) {
            const sub = document.createElement('span');
            sub.className = 'agy-cp-item-sub';
            sub.textContent = it.sub;
            main.appendChild(sub);
        }
        btn.appendChild(main);

        if (it.active) {
            const act = document.createElement('span');
            act.className = 'agy-cp-badge';
            act.textContent = isRu ? 'Активно' : 'Active';
            btn.appendChild(act);
        } else if (it.kbd) {
            const kbd = document.createElement('span');
            kbd.className = 'agy-cp-kbd';
            if (it.isShortcut && typeof formatShortcutParts === 'function') {
                const parts = formatShortcutParts(it.kbd);
                for (let p = 0; p < parts.length; p++) {
                    if (p > 0) {
                        const pl = document.createElement('span');
                        pl.className = 'agy-cp-kbd-plus';
                        pl.textContent = '+';
                        kbd.appendChild(pl);
                    }
                    const pk = document.createElement('span');
                    pk.textContent = parts[p];
                    kbd.appendChild(pk);
                }
            } else {
                kbd.textContent = it.kbd;
            }
            btn.appendChild(kbd);
        }

        btn.addEventListener('mouseenter', () => {
            if (agyPaletteState.selectedIdx !== i) {
                agyPaletteState.selectedIdx = i;
                updatePaletteSelectionVisual();
                if (it.previewPatch) previewPaletteVisualPatch(it.previewPatch);
            }
        });
        btn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            executePaletteItem(it);
        });
        listEl.appendChild(btn);
    }
}

function updatePaletteSelectionVisual() {
    if (!agyPaletteState.listEl) return;
    const rows = agyPaletteState.listEl.querySelectorAll('.agy-cp-item');
    for (let i = 0; i < rows.length; i++) {
        const isSel = i === agyPaletteState.selectedIdx;
        rows[i].setAttribute('data-selected', isSel ? '1' : '0');
        if (isSel && typeof rows[i].scrollIntoView === 'function') {
            try { rows[i].scrollIntoView({ block: 'nearest' }); } catch {}
        }
    }
}

function executePaletteItem(item) {
    if (!item || typeof item.run !== 'function') return;
    if (!item.keepOpen) {
        if (!item.previewPatch) restorePalettePreviewIfNeeded();
        closeCommandPalette(false);
    }
    try { item.run(); } catch {}
}

function setCommandPaletteMode(nextMode) {
    const valid = nextMode === 'themes' || nextMode === 'chats' ? nextMode : 'commands';
    if (agyPaletteState.mode === 'themes' && valid !== 'themes') {
        restorePalettePreviewIfNeeded();
    }
    agyPaletteState.mode = valid;
    agyPaletteState.selectedIdx = 0;
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    if (agyPaletteState.inputEl) {
        agyPaletteState.inputEl.placeholder = valid === 'chats'
            ? (isRu ? 'Поиск по всем прошлым чатам…' : 'Search across all local chat transcripts…')
            : (valid === 'themes'
                ? (isRu ? 'Фильтр тем и фонов (стрелки = живой превью)…' : 'Filter themes & backdrops (arrows = live preview)…')
                : (isRu ? 'Введите команду или нажмите Tab…' : 'Type a Studio command or press Tab…'));
        try { agyPaletteState.inputEl.focus(); } catch {}
    }
    if (valid === 'chats') {
        triggerPaletteChatSearch(agyPaletteState.query);
    } else {
        renderCommandPaletteList();
    }
}

function ensureCommandPaletteDom() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (!document.getElementById('antigravity-studio-palette-style')) {
        const st = document.createElement('style');
        st.id = 'antigravity-studio-palette-style';
        st.textContent = buildCommandPaletteCss();
        (document.head || document.documentElement).appendChild(st);
    }
    if (agyPaletteState.overlayEl && document.getElementById('antigravity-studio-palette-backdrop')) {
        return agyPaletteState.overlayEl;
    }

    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    const backdrop = document.createElement('div');
    backdrop.id = 'antigravity-studio-palette-backdrop';
    backdrop.setAttribute('data-agy-no-translate', '1');
    backdrop.hidden = true;
    backdrop.setAttribute('hidden', '');
    backdrop.addEventListener('click', (ev) => {
        if (ev.target === backdrop) closeCommandPalette(true);
    });

    const modal = document.createElement('div');
    modal.id = 'antigravity-studio-palette-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', isRu ? 'Палитра команд Antigravity Studio' : 'Antigravity Studio Command Palette');

    const top = document.createElement('div');
    top.className = 'agy-cp-top';

    const inputShell = document.createElement('div');
    inputShell.className = 'agy-cp-input-shell';
    if (typeof document.createElementNS === 'function') {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'agy-cp-search-icon');
        svg.setAttribute('width', '15');
        svg.setAttribute('height', '15');
        svg.setAttribute('viewBox', '0 0 16 16');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.6');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('aria-hidden', 'true');
        const c = document.createElementNS(ns, 'circle');
        c.setAttribute('cx', '7');
        c.setAttribute('cy', '7');
        c.setAttribute('r', '4.5');
        const l = document.createElementNS(ns, 'path');
        l.setAttribute('d', 'M10.5 10.5L13.5 13.5');
        svg.appendChild(c);
        svg.appendChild(l);
        inputShell.appendChild(svg);
    }

    const input = document.createElement('input');
    input.id = 'agy-cp-input';
    input.type = 'text';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');
    input.addEventListener('input', () => {
        agyPaletteState.query = input.value || '';
        agyPaletteState.selectedIdx = 0;
        if (agyPaletteState.mode === 'chats') {
            triggerPaletteChatSearch(agyPaletteState.query);
        } else {
            renderCommandPaletteList();
        }
    });
    input.addEventListener('keydown', (ev) => {
        if (!ev) return;
        if (ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopPropagation();
            closeCommandPalette(true);
            return;
        }
        if (ev.key === 'Tab') {
            ev.preventDefault();
            ev.stopPropagation();
            const order = ['commands', 'themes', 'chats'];
            const next = order[(order.indexOf(agyPaletteState.mode) + (ev.shiftKey ? 2 : 1)) % order.length];
            setCommandPaletteMode(next);
            return;
        }
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
            ev.preventDefault();
            ev.stopPropagation();
            const len = agyPaletteState.items.length;
            if (!len) return;
            agyPaletteState.selectedIdx = (agyPaletteState.selectedIdx + (ev.key === 'ArrowDown' ? 1 : len - 1)) % len;
            updatePaletteSelectionVisual();
            const sel = agyPaletteState.items[agyPaletteState.selectedIdx];
            if (sel && sel.previewPatch) previewPaletteVisualPatch(sel.previewPatch);
            return;
        }
        if (ev.key === 'Enter') {
            ev.preventDefault();
            ev.stopPropagation();
            const sel = agyPaletteState.items[agyPaletteState.selectedIdx];
            if (sel) executePaletteItem(sel);
        }
    });

    const tabs = document.createElement('div');
    tabs.className = 'agy-cp-tabs';
    [
        ['commands', isRu ? 'Команды' : 'Commands'],
        ['themes', isRu ? 'Темы' : 'Themes'],
        ['chats', isRu ? 'Чаты' : 'Chats']
    ].forEach(([m, lbl]) => {
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.className = 'agy-cp-tab';
        tb.setAttribute('data-mode', m);
        tb.textContent = lbl;
        tb.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            setCommandPaletteMode(m);
        });
        tabs.appendChild(tb);
    });

    inputShell.appendChild(input);
    top.appendChild(inputShell);
    top.appendChild(tabs);

    const list = document.createElement('div');
    list.className = 'agy-cp-list';

    const foot = document.createElement('div');
    foot.className = 'agy-cp-foot';
    const footL = document.createElement('span');
    footL.textContent = isRu ? '↑↓ выбор · Enter выполнить · Tab режим · Esc закрыть' : '↑↓ navigate · Enter run · Tab switch mode · Esc close';
    const footR = document.createElement('span');
    footR.textContent = 'Antigravity Studio';
    foot.appendChild(footL);
    foot.appendChild(footR);

    modal.appendChild(top);
    modal.appendChild(list);
    modal.appendChild(foot);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    agyPaletteState.overlayEl = backdrop;
    agyPaletteState.inputEl = input;
    agyPaletteState.listEl = list;
    agyPaletteState.tabsEl = tabs;
    agyPaletteState.footerEl = foot;
    return backdrop;
}

function openCommandPalette(initialMode) {
    if (typeof document === 'undefined' || !document.body) return;
    const el = ensureCommandPaletteDom();
    if (!el) return;
    agyPaletteState.open = true;
    agyPaletteState.query = '';
    agyPaletteState.selectedIdx = 0;
    if (agyPaletteState.inputEl) agyPaletteState.inputEl.value = '';
    el.hidden = false;
    el.removeAttribute('hidden');
    setCommandPaletteMode(initialMode || 'commands');
    if (agyPaletteState.inputEl && typeof agyPaletteState.inputEl.focus === 'function') {
        try { agyPaletteState.inputEl.focus(); } catch {}
    }
}

function closeCommandPalette(restorePreview) {
    if (restorePreview !== false) restorePalettePreviewIfNeeded();
    agyPaletteState.open = false;
    if (agyPaletteState.searchTimer) {
        clearTimeout(agyPaletteState.searchTimer);
        agyPaletteState.searchTimer = 0;
    }
    if (agyPaletteState.overlayEl) {
        agyPaletteState.overlayEl.hidden = true;
        agyPaletteState.overlayEl.setAttribute('hidden', '');
    }
}

function toggleCommandPalette(mode) {
    if (agyPaletteState.open) closeCommandPalette(true);
    else openCommandPalette(mode);
}

function mountCommandPalette() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    let isTop = true;
    try { isTop = window.self === window.top; } catch { isTop = false; }
    if (!isTop) return;

    if (!agyPaletteState.bound) {
        agyPaletteState.bound = true;
        window.addEventListener('keydown', (ev) => {
            if (!ev) return;
            if (ev.key === 'Escape' && agyPaletteState.open) {
                ev.preventDefault();
                ev.stopPropagation();
                closeCommandPalette(true);
                return;
            }
            if (typeof matchesStudioShortcut === 'function' ? matchesStudioShortcut(ev, 'commandPalette') : (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && (ev.code === 'KeyK' || String(ev.key || '').toLowerCase() === 'k'))) {
                ev.preventDefault();
                ev.stopPropagation();
                toggleCommandPalette('commands');
            }
        }, true);
    }

    window.__antigravity_studio_palette = {
        open: openCommandPalette,
        close: () => closeCommandPalette(true),
        toggle: toggleCommandPalette,
        setMode: setCommandPaletteMode,
        isOpen: () => agyPaletteState.open,
        getItems: () => agyPaletteState.items.slice()
    };
}
