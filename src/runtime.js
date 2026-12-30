// Antigravity Studio runtime: cross-frame settings sync, auto-adaptive UI language refresh & GitHub Releases updater

function broadcastSettingsToSubframes(settings) {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    try {
        const frames = document.querySelectorAll('iframe');
        for (let i = 0; i < frames.length; i++) {
            try {
                if (frames[i] && frames[i].contentWindow) {
                    frames[i].contentWindow.postMessage({ type: 'ANTIGRAVITY_STUDIO_SETTINGS_SYNC', settings }, '*');
                }
            } catch {}
        }
    } catch {}
}

function refreshStudioLanguageUi() {
    if (typeof runZenUiDomPass === 'function') runZenUiDomPass();
    if (typeof runPrivacyShieldPass === 'function') runPrivacyShieldPass();
    if (typeof updatePulseDom === 'function') updatePulseDom();
    if (typeof inspectPromptTokenTarget === 'function' && typeof agyTokenMeterState !== 'undefined' && agyTokenMeterState.activeInput) {
        inspectPromptTokenTarget(agyTokenMeterState.activeInput);
    }
    if (typeof syncBookmarkUi === 'function') syncBookmarkUi();
    if (typeof renderSessionStatsUi === 'function') renderSessionStatsUi();
    if (typeof scanPreviewableCodeBlocks === 'function') scanPreviewableCodeBlocks();
    if (typeof renderQuickChipsBar === 'function') renderQuickChipsBar();
    if (typeof agyChipsState !== 'undefined' && agyChipsState.popOpen && typeof renderQuickChipsPopover === 'function') {
        renderQuickChipsPopover();
    }
    if (typeof agyPaletteState !== 'undefined' && agyPaletteState.open && typeof renderCommandPaletteList === 'function') {
        renderCommandPaletteList();
    }
    if (typeof secretGuardActiveInput !== 'undefined' && secretGuardActiveInput && typeof inspectEditableTarget === 'function' && typeof document !== 'undefined' && document.getElementById('antigravity-studio-secret-banner')) {
        inspectEditableTarget(secretGuardActiveInput);
    }
    if (typeof document !== 'undefined' && document.querySelectorAll) {
        const isRuMode = typeof isRussianMode === 'function' ? isRussianMode() : false;
        const pvCards = document.querySelectorAll('.agy-studio-preview-card');
        for (let i = 0; i < pvCards.length; i++) {
            const card = pvCards[i];
            const k = (card.getAttribute && card.getAttribute('data-preview-kind')) || '';
            const headSpan = card.querySelector && card.querySelector('.agy-studio-preview-head > span');
            if (headSpan && k) {
                headSpan.textContent = isRuMode
                    ? `👁 Живое превью · ${k.toUpperCase()} (sandbox)`
                    : `👁 Live Preview · ${k.toUpperCase()} (sandbox)`;
            }
            const pvBtns = card.querySelectorAll ? card.querySelectorAll('.agy-studio-preview-btn') : [];
            for (let b = 0; b < pvBtns.length; b++) {
                if (pvBtns[b].textContent && pvBtns[b].textContent.includes('◐')) {
                    pvBtns[b].textContent = isRuMode ? '◐ Фон' : '◐ Canvas';
                }
            }
        }
    }
    if (typeof syncNativeSettingsPage === 'function') {
        syncNativeSettingsPage(true);
    }
}

const AGY_UPDATE_POLL_MS = 30 * 60 * 1000;
const agyUpdateState = {
    status: 'idle',
    phase: 'idle',
    hasUpdate: false,
    latestTag: '',
    latestVersion: '',
    releaseUrl: 'https://github.com/Lasckuer/antigravity-studio/releases/latest',
    canSelfUpdate: false,
    isDevRepo: false,
    error: ''
};
let agyUpdateResetTimer = null;
let agyUpdateInitTimer = null;
let agyUpdatePollTimer = null;
let agyUpdateStatusTimer = null;
let agyLastAutoLang = '';

function syncAgyUpdatePolling(autoEnabled) {
    if (!autoEnabled) {
        if (agyUpdateInitTimer) {
            clearTimeout(agyUpdateInitTimer);
            agyUpdateInitTimer = null;
        }
        if (agyUpdatePollTimer) {
            clearInterval(agyUpdatePollTimer);
            agyUpdatePollTimer = null;
        }
        return;
    }
    if (!agyUpdatePollTimer && typeof window !== 'undefined' && window.__antigravity_studio_updater) {
        let isTop = true;
        try { isTop = window.self === window.top; } catch { isTop = false; }
        if (!isTop) return;
        agyUpdatePollTimer = setInterval(() => {
            if (typeof document !== 'undefined' && document.hidden) return;
            if (typeof getAgySettings === 'function' && getAgySettings().autoCheckUpdates !== false) {
                checkForAgyUpdates({ force: false, manual: false });
            }
        }, AGY_UPDATE_POLL_MS);
        if (agyUpdatePollTimer && typeof agyUpdatePollTimer.unref === 'function') {
            agyUpdatePollTimer.unref();
        }
    }
}

function stopAgyUpdateStatusPoll() {
    if (agyUpdateStatusTimer) {
        clearInterval(agyUpdateStatusTimer);
        agyUpdateStatusTimer = null;
    }
}

function getAgyUpdateButtonLabel(isRu) {
    const st = agyUpdateState.status;
    if (st === 'checking') return isRu ? 'Проверка…' : 'Checking…';
    if (st === 'installing' || st === 'restarting') {
        const ph = agyUpdateState.phase;
        if (ph === 'downloading') return isRu ? 'Скачивание…' : 'Downloading…';
        if (ph === 'verifying') return isRu ? 'Проверка SHA-256…' : 'Verifying…';
        if (ph === 'installing') return isRu ? 'Распаковка…' : 'Installing…';
        if (ph === 'patching') return isRu ? 'Патч и перезапуск…' : 'Patching & restarting…';
        return isRu ? 'Обновление…' : 'Updating…';
    }
    if (st === 'error') return isRu ? 'Ошибка (повторить)' : 'Update failed (retry)';
    if (agyUpdateState.hasUpdate && agyUpdateState.latestTag) return `↑ ${agyUpdateState.latestTag}`;
    if (st === 'up-to-date') return isRu ? 'Актуально ✓' : 'Up to date ✓';
    return isRu ? 'Проверить' : 'Check updates';
}

function startAgyUpdateStatusPoll(startedAtMs) {
    stopAgyUpdateStatusPoll();
    const bridge = typeof window !== 'undefined' ? window.__antigravity_studio_updater : null;
    if (!bridge || typeof bridge.status !== 'function') return;
    agyUpdateStatusTimer = setInterval(async () => {
        if (agyUpdateState.status !== 'installing' && agyUpdateState.status !== 'restarting') {
            stopAgyUpdateStatusPoll();
            return;
        }
        if (Date.now() - startedAtMs > 90000) {
            stopAgyUpdateStatusPoll();
            agyUpdateState.status = 'error';
            agyUpdateState.phase = 'error';
            agyUpdateState.error = isRussianMode()
                ? 'Превышено время ожидания обновления (см. dist/update.log)'
                : 'Update timed out (see dist/update.log)';
            if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);
            return;
        }
        try {
            const s = await bridge.status();
            if (!s || !s.ok || (s.updatedAtMs && s.updatedAtMs < startedAtMs - 2000)) return;
            if (s.phase === 'error') {
                stopAgyUpdateStatusPoll();
                agyUpdateState.status = 'error';
                agyUpdateState.phase = 'error';
                agyUpdateState.error = s.error || (isRussianMode() ? 'Ошибка установки обновления' : 'Update installation failed');
                if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);
            } else if (s.phase === 'done') {
                stopAgyUpdateStatusPoll();
                agyUpdateState.status = 'up-to-date';
                agyUpdateState.phase = 'done';
                agyUpdateState.hasUpdate = false;
                if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);
            } else if (s.phase && s.phase !== agyUpdateState.phase) {
                agyUpdateState.phase = s.phase;
                if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);
            }
        } catch {}
    }, 700);
    if (agyUpdateStatusTimer && typeof agyUpdateStatusTimer.unref === 'function') {
        agyUpdateStatusTimer.unref();
    }
}

async function checkForAgyUpdates(opts) {
    const force = Boolean(opts && opts.force);
    const manual = Boolean(opts && opts.manual);
    const bridge = typeof window !== 'undefined' ? window.__antigravity_studio_updater : null;
    if (!bridge || typeof bridge.check !== 'function') {
        if (manual) {
            agyUpdateState.status = 'error';
            agyUpdateState.error = isRussianMode()
                ? 'Перепатчите IDE для проверки обновлений'
                : 'Re-patch the IDE to enable update checks';
            clearTimeout(agyUpdateResetTimer);
            agyUpdateResetTimer = setTimeout(() => {
                if (agyUpdateState.status === 'error') agyUpdateState.status = 'idle';
            }, 3000);
        }
        return { ok: false, unavailable: true };
    }

    if (agyUpdateState.status === 'checking' || agyUpdateState.status === 'installing' || agyUpdateState.status === 'restarting') {
        return { ok: false, busy: true };
    }

    agyUpdateState.status = 'checking';
    agyUpdateState.error = '';

    try {
        const res = await bridge.check({ force });
        if (res && res.ok) {
            agyUpdateState.hasUpdate = Boolean(res.hasUpdate);
            agyUpdateState.latestTag = res.latestTag || '';
            agyUpdateState.latestVersion = res.latestVersion || '';
            if (res.releaseUrl) agyUpdateState.releaseUrl = res.releaseUrl;
            agyUpdateState.canSelfUpdate = Boolean(res.canSelfUpdate);
            agyUpdateState.isDevRepo = Boolean(res.isDevRepo);
            agyUpdateState.status = res.hasUpdate ? 'available' : (manual ? 'up-to-date' : 'idle');
            if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(false);
            if (!res.hasUpdate && manual) {
                clearTimeout(agyUpdateResetTimer);
                agyUpdateResetTimer = setTimeout(() => {
                    if (agyUpdateState.status === 'up-to-date') agyUpdateState.status = 'idle';
                }, 3200);
            }
            return res;
        }
        agyUpdateState.status = manual ? 'error' : 'idle';
        agyUpdateState.error = (res && res.error) || (isRussianMode() ? 'Не удалось проверить обновления' : 'Failed to check for updates');
        if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(false);
        return res || { ok: false };
    } catch (err) {
        agyUpdateState.status = manual ? 'error' : 'idle';
        agyUpdateState.error = (err && err.message) || (isRussianMode() ? 'Нет подключения к GitHub' : 'Cannot reach GitHub');
        if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(false);
        return { ok: false, error: agyUpdateState.error };
    }
}

async function triggerAgyUpdateInstall() {
    const bridge = typeof window !== 'undefined' ? window.__antigravity_studio_updater : null;
    if (!bridge || typeof bridge.install !== 'function') return { ok: false, error: 'Updater bridge unavailable' };
    if (agyUpdateState.status === 'installing' || agyUpdateState.status === 'restarting') {
        return { ok: false, busy: true };
    }

    const startedAtMs = Date.now();
    agyUpdateState.status = 'installing';
    agyUpdateState.phase = 'starting';
    agyUpdateState.error = '';
    if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);

    try {
        const res = await bridge.install(agyUpdateState.latestTag);
        if (res && res.ok) {
            agyUpdateState.status = 'restarting';
            startAgyUpdateStatusPoll(startedAtMs);
            clearTimeout(agyUpdateResetTimer);
            agyUpdateResetTimer = setTimeout(() => {
                if (agyUpdateState.status === 'restarting') {
                    stopAgyUpdateStatusPoll();
                    agyUpdateState.status = 'available';
                    agyUpdateState.phase = 'idle';
                    if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);
                }
            }, 92000);
            if (agyUpdateResetTimer && typeof agyUpdateResetTimer.unref === 'function') {
                agyUpdateResetTimer.unref();
            }
            if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);
            return res;
        }
        stopAgyUpdateStatusPoll();
        agyUpdateState.error = (res && res.error) || (isRussianMode() ? 'Не удалось запустить обновление' : 'Failed to launch updater');
        if (typeof bridge.openRelease === 'function') {
            await bridge.openRelease((res && res.releaseUrl) || agyUpdateState.releaseUrl);
        }
        agyUpdateState.status = 'error';
        agyUpdateState.phase = 'error';
        if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);
        return res || { ok: false };
    } catch (err) {
        stopAgyUpdateStatusPoll();
        agyUpdateState.status = 'error';
        agyUpdateState.phase = 'error';
        agyUpdateState.error = (err && err.message) || (isRussianMode() ? 'Сбой запуска обновления' : 'Updater error');
        if (typeof syncNativeSettingsPage === 'function') syncNativeSettingsPage(true);
        return { ok: false, error: agyUpdateState.error };
    }
}

function mountStudioRuntime() {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return;

    if (!window.__antigravity_studio_runtime_events) {
        window.__antigravity_studio_runtime_events = true;

        window.addEventListener('message', (ev) => {
            if (!ev || !ev.data) return;
            if (ev.data.type === 'ANTIGRAVITY_STUDIO_SETTINGS_REQ') {
                if (typeof document !== 'undefined' && document.querySelectorAll) {
                    const frames = document.querySelectorAll('iframe');
                    for (let i = 0; i < frames.length; i++) {
                        if (frames[i] && frames[i].contentWindow === ev.source) {
                            try {
                                ev.source.postMessage({ type: 'ANTIGRAVITY_STUDIO_SETTINGS_SYNC', settings: getAgySettings() }, '*');
                            } catch {}
                            break;
                        }
                    }
                }
                return;
            }
            if (ev.source !== window.parent && ev.source !== window.top) return;
            if (ev.data.type === 'ANTIGRAVITY_STUDIO_SETTINGS_SYNC' && ev.data.settings && typeof ev.data.settings === 'object') {
                updateAgySettings(ev.data.settings, false);
            }
        });

        window.addEventListener('storage', (ev) => {
            if (!ev) return;
            if (ev.key === AGY_SETTINGS_STORAGE_KEY && ev.newValue) {
                try {
                    updateAgySettings(JSON.parse(ev.newValue), false);
                } catch {}
            }
        });

        window.__antigravity_studio_version = typeof AGY_STUDIO_VERSION === 'string' ? AGY_STUDIO_VERSION : '';
        window.__antigravity_studio_panel = {
            checkUpdates: (force) => checkForAgyUpdates({ force: Boolean(force), manual: true }),
            installUpdate: triggerAgyUpdateInstall,
            getUpdateState: () => Object.assign({}, agyUpdateState)
        };
    }

    let isTopFrame = true;
    try { isTopFrame = window.self === window.top; } catch { isTopFrame = false; }
    if (!isTopFrame) {
        try {
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'ANTIGRAVITY_STUDIO_SETTINGS_REQ' }, '*');
            }
        } catch {}
        return;
    }

    if (!document.getElementById('antigravity-studio-base-style')) {
        const style = document.createElement('style');
        style.id = 'antigravity-studio-base-style';
        style.textContent = `:root { --agy-accent: #8ab4f8; --agy-accent-solid: #2563eb; --agy-accent-rgb: 138, 180, 248; }`;
        (document.head || document.documentElement).appendChild(style);
    }

    // Watch <html lang> changes so uiLang='auto' follows Google Antigravity's native language seamlessly
    agyLastAutoLang = typeof getEffectiveUiLang === 'function' ? getEffectiveUiLang() : 'en';
    if (typeof MutationObserver === 'function' && document.documentElement) {
        try {
            const langObs = new MutationObserver(() => {
                if (typeof getSavedUiLang === 'function' && getSavedUiLang() !== 'auto') return;
                const next = typeof getEffectiveUiLang === 'function' ? getEffectiveUiLang() : 'en';
                if (next !== agyLastAutoLang) {
                    agyLastAutoLang = next;
                    refreshStudioLanguageUi();
                }
            });
            langObs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
        } catch {}
    }

    const autoCheckOn = typeof getAgySettings === 'function' ? getAgySettings().autoCheckUpdates !== false : true;
    if (autoCheckOn && typeof window !== 'undefined' && window.__antigravity_studio_updater) {
        if (!agyUpdateInitTimer && !agyUpdatePollTimer) {
            agyUpdateInitTimer = setTimeout(() => {
                agyUpdateInitTimer = null;
                if (typeof getAgySettings === 'function' && getAgySettings().autoCheckUpdates !== false) {
                    checkForAgyUpdates({ force: false, manual: false });
                }
            }, 4000);
            if (agyUpdateInitTimer && typeof agyUpdateInitTimer.unref === 'function') {
                agyUpdateInitTimer.unref();
            }
        }
        syncAgyUpdatePolling(true);
    }
}
