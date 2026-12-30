// Minimal bootstrap with Boot Fuse isolation: each module mounts inside its own fault-tolerant guard
// so an upstream DOM change can never break Antigravity UI or crash sibling modules.
(function bootAntigravityStudio() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.__antigravity_studio_booted) return;
    window.__antigravity_studio_booted = true;

    const health = { ok: true, loaded: [], failed: [] };
    const safeRun = (name, fn) => {
        if (typeof fn !== 'function') return;
        try {
            fn();
            health.loaded.push(name);
        } catch (err) {
            health.ok = false;
            health.failed.push({ name, error: (err && err.message) || String(err) });
            try { console.warn(`[antigravity-studio] Module "${name}" isolated by boot fuse:`, err); } catch {}
        }
    };

    let bootStarted = false;
    let waitTimer = 0;

    const start = () => {
        if (bootStarted || !document.body) return false;
        bootStarted = true;
        safeRun('settings', () => { if (typeof loadAgySettings === 'function') loadAgySettings(); });
        safeRun('zen-ui', () => { if (typeof applyZenUiStyles === 'function') applyZenUiStyles(); });
        safeRun('visual-fx', () => { if (typeof applyVisualSuite === 'function') applyVisualSuite(); });
        safeRun('runtime', () => { if (typeof mountStudioRuntime === 'function') mountStudioRuntime(); });
        safeRun('native-settings', () => { if (typeof mountNativeSettingsIntegration === 'function') mountNativeSettingsIntegration(); });
        safeRun('secret-guard', () => { if (typeof mountSecretGuard === 'function') mountSecretGuard(); });
        safeRun('neural-pulse', () => { if (typeof mountNeuralPulse === 'function') mountNeuralPulse(); });
        safeRun('prompt-meter', () => { if (typeof mountPromptMeter === 'function') mountPromptMeter(); });
        safeRun('privacy-shield', () => { if (typeof mountPrivacyShield === 'function') mountPrivacyShield(); });
        safeRun('sound-fx', () => { if (typeof mountSoundFx === 'function') mountSoundFx(); });
        safeRun('sidebar-pulse', () => { if (typeof mountSidebarPulse === 'function') mountSidebarPulse(); });
        safeRun('chat-tools', () => { if (typeof mountChatTools === 'function') mountChatTools(); });
        safeRun('session-stats', () => { if (typeof mountSessionStats === 'function') mountSessionStats(); });
        safeRun('code-preview', () => { if (typeof mountCodePreview === 'function') mountCodePreview(); });
        safeRun('quick-chips', () => { if (typeof mountQuickChips === 'function') mountQuickChips(); });
        safeRun('share-card', () => { if (typeof mountShareCard === 'function') mountShareCard(); });
        safeRun('command-palette', () => { if (typeof mountCommandPalette === 'function') mountCommandPalette(); });
        window.__antigravity_studio_health = health;
        return true;
    };

    if (start()) return;

    const cleanupBootWaiters = () => {
        if (waitTimer) {
            clearInterval(waitTimer);
            waitTimer = 0;
        }
        document.removeEventListener('DOMContentLoaded', onReady);
    };

    function onReady() {
        if (start() || bootStarted) {
            cleanupBootWaiters();
        }
    }
    document.addEventListener('DOMContentLoaded', onReady);

    waitTimer = setInterval(() => {
        if (start() || bootStarted) {
            cleanupBootWaiters();
        }
    }, 100);
})();
