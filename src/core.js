// Antigravity Studio lightweight core (auto-adaptive EN/RU mod UI + shared DOM helpers)
// Never translates or mutates Google Antigravity's native UI text.

const AGY_CYRILLIC_RE = /[\u0410-\u044F\u0401\u0451]/;

function detectAntigravityNativeLang() {
    try {
        if (typeof document !== 'undefined') {
            const htmlLang = String((document.documentElement && document.documentElement.lang) || '').trim().toLowerCase();
            if (htmlLang.startsWith('ru')) return 'ru';
            if (htmlLang && !htmlLang.startsWith('ru') && htmlLang !== 'und') {
                // Verify whether official Settings sidebar text overrides a generic html lang="en"
                const navCheck = document.querySelector && document.querySelector('[data-testid="settings-nav-item-General"], [data-testid="settings-nav-item-Appearance"]');
                if (navCheck && AGY_CYRILLIC_RE.test(String(navCheck.textContent || ''))) {
                    return 'ru';
                }
                return 'en';
            }

            // Inspect official Antigravity chrome markers (excluding Antigravity Studio's own widgets)
            const probeSelectors = [
                '[data-testid="settings-nav-item-General"]',
                '[data-testid="settings-nav-item-Appearance"]',
                '[data-testid="settings-sidebar"]',
                'nav button, aside button'
            ];
            for (let s = 0; s < probeSelectors.length; s++) {
                const el = document.querySelector && document.querySelector(probeSelectors[s]);
                if (!el || (el.closest && el.closest('[data-agy-native-settings="1"], [id^="antigravity-studio-"]'))) continue;
                const txt = String(el.textContent || '').trim();
                if (!txt) continue;
                if (AGY_CYRILLIC_RE.test(txt)) return 'ru';
                if (/[A-Za-z]{3,}/.test(txt)) return 'en';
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
