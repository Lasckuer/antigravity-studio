// Offline Shareable PNG Cards (ray.so-style Retina 2x Canvas2D exporter, 100% local, 0 network, 0 innerHTML)
// Exports any chat code block or AI response as a crisp Retina PNG matching the active Studio theme.

const agyShareCardState = {
    open: false,
    title: 'snippet',
    code: '',
    bgStyle: 'theme', // 'theme' | 'aurora' | 'noir'
    showWatermark: true,
    overlayEl: null,
    canvasEl: null,
    scanTimer: 0
};

function buildShareCardCss() {
    return `
.agy-studio-png-btn {
    position: absolute;
    top: 6px;
    right: 40px;
    z-index: 4;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(16, 20, 30, 0.82);
    color: #cbd5e1;
    font-family: inherit;
    font-size: 11px;
    line-height: 1.2;
    padding: 2px 6px;
    border-radius: 6px;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    backdrop-filter: blur(8px);
}
pre:hover > .agy-studio-png-btn,
.agy-studio-png-btn:focus-visible {
    opacity: 1;
}
pre[data-agy-studio-code-foldable="1"] > .agy-studio-png-btn {
    top: 34px;
    right: 8px;
}
pre[data-agy-studio-previewable] > .agy-studio-png-btn {
    right: 174px;
}
.agy-studio-png-btn:hover {
    border-color: var(--agy-accent, #8ab4f8);
    color: #ffffff;
}
#antigravity-studio-share-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483065;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(6, 8, 14, 0.68);
    backdrop-filter: blur(8px);
    font-family: inherit;
}
#antigravity-studio-share-backdrop[hidden] { display: none !important; }
#antigravity-studio-share-modal {
    width: min(760px, calc(100vw - 40px));
    max-height: calc(100vh - 48px);
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    border-radius: 16px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.14));
    background: var(--popover, rgba(16, 18, 26, 0.97));
    color: var(--foreground, #eef2ff);
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.64);
    overflow: hidden;
}
.agy-sc-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}
.agy-sc-title {
    font-size: 14px;
    font-weight: 600;
}
.agy-sc-preview-wrap {
    overflow: auto;
    max-height: 60vh;
    border-radius: 12px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.08));
    background: rgba(0, 0, 0, 0.25);
    display: flex;
    justify-content: center;
    padding: 8px;
}
#antigravity-studio-share-canvas {
    max-width: 100%;
    height: auto;
    border-radius: 10px;
    display: block;
}
.agy-sc-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
}
.agy-sc-group {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}
.agy-sc-btn {
    appearance: none;
    height: 30px;
    padding: 0 12px;
    border-radius: 9999px;
    border: 1px solid var(--border, rgba(255, 255, 255, 0.14));
    background: var(--secondary, rgba(255, 255, 255, 0.07));
    color: var(--foreground, #f1f5f9);
    font: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
}
.agy-sc-btn:hover { background: rgba(255, 255, 255, 0.14); }
.agy-sc-btn[data-active="1"],
.agy-sc-btn-primary {
    border-color: rgba(var(--agy-accent-rgb, 138, 180, 248), 0.55);
    background: rgba(var(--agy-accent-rgb, 138, 180, 248), 0.18);
}
`;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
}

function wrapCodeLines(rawText, maxCharsPerLine, maxLines) {
    const srcLines = String(rawText || '').replace(/\r\n/g, '\n').split('\n');
    const out = [];
    for (let i = 0; i < srcLines.length && out.length < maxLines; i++) {
        let line = srcLines[i].replace(/\t/g, '    ');
        if (line.length <= maxCharsPerLine) {
            out.push(line);
        } else {
            while (line.length > maxCharsPerLine && out.length < maxLines) {
                out.push(line.slice(0, maxCharsPerLine));
                line = '  ' + line.slice(maxCharsPerLine);
            }
            if (line && out.length < maxLines) out.push(line);
        }
    }
    if (srcLines.length > maxLines) out.push('…');
    return out.length ? out : [''];
}

function renderShareCardToCanvas(canvas, opts) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    const cfg = typeof getAgySettings === 'function' ? getAgySettings() : {};
    const theme = typeof getThemePreset === 'function' ? getThemePreset(cfg.theme, cfg) : { bg: '#161822', card: '#1e2230', text: '#e8eaed', primary: '#8ab4f8' };
    const pal = typeof resolveWallpaperPalette === 'function' ? resolveWallpaperPalette(cfg.accent, cfg.theme) : { hex: '#8ab4f8', prismB: '#22d3ee', prismC: '#a78bfa' };

    const code = String((opts && opts.code) || agyShareCardState.code || '').trim();
    const title = String((opts && opts.title) || agyShareCardState.title || 'Antigravity').slice(0, 48);
    const bgStyle = (opts && opts.bgStyle) || agyShareCardState.bgStyle || 'theme';
    const showWm = opts && opts.showWatermark !== undefined ? Boolean(opts.showWatermark) : agyShareCardState.showWatermark;

    const lines = wrapCodeLines(code, 78, 36);
    const padOuter = 44;
    const padInnerX = 24;
    const padInnerY = 20;
    const headH = 38;
    const lineH = 21;
    const cardW = 680;
    const cardH = headH + padInnerY * 2 + lines.length * lineH;
    const totalW = cardW + padOuter * 2;
    const totalH = cardH + padOuter * 2 + (showWm ? 18 : 0);
    const scale = 2; // Retina 2x

    canvas.width = totalW * scale;
    canvas.height = totalH * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (typeof ctx.setTransform === 'function') ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // 1. Backdrop gradient
    const bgGrad = ctx.createLinearGradient(0, 0, totalW, totalH);
    if (bgStyle === 'aurora') {
        bgGrad.addColorStop(0, '#0f172a');
        bgGrad.addColorStop(0.5, pal.prismC || '#7c3aed');
        bgGrad.addColorStop(1, pal.prismB || '#06b6d4');
    } else if (bgStyle === 'noir') {
        bgGrad.addColorStop(0, '#090a0f');
        bgGrad.addColorStop(1, '#1c1f2b');
    } else {
        bgGrad.addColorStop(0, theme.bg || '#12151f');
        bgGrad.addColorStop(0.55, pal.hex || '#38bdf8');
        bgGrad.addColorStop(1, pal.prismB || '#818cf8');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, totalW, totalH);

    // 2. Soft dark glass frame
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    drawRoundedRectPath(ctx, padOuter, padOuter, cardW, cardH, 14);
    ctx.fillStyle = theme.isLight ? 'rgba(252, 252, 254, 0.94)' : 'rgba(15, 17, 25, 0.92)';
    ctx.fill();
    ctx.restore();

    drawRoundedRectPath(ctx, padOuter, padOuter, cardW, cardH, 14);
    ctx.strokeStyle = theme.isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 3. Window header dots + title
    const dotY = padOuter + 19;
    const dotColors = ['#ff5f56', '#ffbd2e', '#27c93f'];
    for (let i = 0; i < 3; i++) {
        ctx.fillStyle = dotColors[i];
        ctx.beginPath();
        ctx.arc(padOuter + 20 + i * 16, dotY, 5.2, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.font = '600 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = theme.isLight ? '#475569' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, padOuter + cardW / 2, dotY);

    ctx.strokeStyle = theme.isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.07)';
    ctx.beginPath();
    ctx.moveTo(padOuter, padOuter + headH);
    ctx.lineTo(padOuter + cardW, padOuter + headH);
    ctx.stroke();

    // 4. Monospace lines with lightweight comment/string tinting
    ctx.font = '500 13px "JetBrains Mono", "Cascadia Code", ui-monospace, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const syn = theme.syntax || { kw: pal.hex || '#93c5fd', str: '#6ee7b7', cmt: '#64748b' };
    const defaultFg = theme.isLight ? '#1e293b' : (theme.text || '#e2e8f0');

    for (let i = 0; i < lines.length; i++) {
        const ln = lines[i];
        const trim = ln.trim();
        let col = defaultFg;
        if (trim.startsWith('//') || trim.startsWith('# ') || trim.startsWith('/*') || trim.startsWith('*')) {
            col = syn.cmt || '#64748b';
        } else if (/^(?:const|let|var|function|return|import|export|async|await|class|if|else|for|while|def|from)\b/.test(trim)) {
            col = syn.kw || pal.hex || '#93c5fd';
        }
        ctx.fillStyle = col;
        ctx.fillText(ln, padOuter + padInnerX, padOuter + headH + padInnerY + i * lineH);
    }

    if (showWm) {
        ctx.font = '600 11px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText('Antigravity Studio', totalW - padOuter, totalH - 18);
    }

    return { width: totalW, height: totalH, lines: lines.length };
}

function closeShareCardModal() {
    agyShareCardState.open = false;
    if (agyShareCardState.overlayEl) {
        agyShareCardState.overlayEl.hidden = true;
        agyShareCardState.overlayEl.setAttribute('hidden', '');
    }
}

function openShareCardModal(code, title) {
    if (typeof document === 'undefined' || !document.body) return false;
    agyShareCardState.code = String(code || '').trim();
    if (!agyShareCardState.code) return false;
    agyShareCardState.title = String(title || 'Antigravity').trim().slice(0, 48);
    agyShareCardState.open = true;

    if (!document.getElementById('antigravity-studio-share-style')) {
        const st = document.createElement('style');
        st.id = 'antigravity-studio-share-style';
        st.textContent = buildShareCardCss();
        (document.head || document.documentElement).appendChild(st);
    }

    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    let backdrop = document.getElementById('antigravity-studio-share-backdrop');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'antigravity-studio-share-backdrop';
    backdrop.setAttribute('data-agy-no-translate', '1');
    backdrop.addEventListener('click', (ev) => {
        if (ev.target === backdrop) closeShareCardModal();
    });

    const modal = document.createElement('div');
    modal.id = 'antigravity-studio-share-modal';
    modal.setAttribute('role', 'dialog');

    const head = document.createElement('div');
    head.className = 'agy-sc-head';
    const titleEl = document.createElement('span');
    titleEl.className = 'agy-sc-title';
    titleEl.textContent = isRu ? 'Карточка кода / ответа (PNG 2x)' : 'Shareable Code / Reply Card (PNG 2x)';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'agy-sc-btn';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => closeShareCardModal());
    head.appendChild(titleEl);
    head.appendChild(closeBtn);

    const wrap = document.createElement('div');
    wrap.className = 'agy-sc-preview-wrap';
    const canvas = document.createElement('canvas');
    canvas.id = 'antigravity-studio-share-canvas';
    wrap.appendChild(canvas);

    const controls = document.createElement('div');
    controls.className = 'agy-sc-controls';

    const leftG = document.createElement('div');
    leftG.className = 'agy-sc-group';
    const redraw = () => renderShareCardToCanvas(canvas);
    [
        ['theme', isRu ? 'Тема' : 'Theme'],
        ['aurora', 'Aurora'],
        ['noir', 'Noir']
    ].forEach(([id, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'agy-sc-btn';
        b.textContent = lbl;
        b.setAttribute('data-active', agyShareCardState.bgStyle === id ? '1' : '0');
        b.addEventListener('click', () => {
            agyShareCardState.bgStyle = id;
            const sibs = leftG.querySelectorAll('.agy-sc-btn[data-bg-opt="1"]');
            for (let i = 0; i < sibs.length; i++) sibs[i].setAttribute('data-active', sibs[i] === b ? '1' : '0');
            redraw();
        });
        b.setAttribute('data-bg-opt', '1');
        leftG.appendChild(b);
    });

    const wmBtn = document.createElement('button');
    wmBtn.type = 'button';
    wmBtn.className = 'agy-sc-btn';
    wmBtn.textContent = isRu ? 'Подпись' : 'Watermark';
    wmBtn.setAttribute('data-active', agyShareCardState.showWatermark ? '1' : '0');
    wmBtn.addEventListener('click', () => {
        agyShareCardState.showWatermark = !agyShareCardState.showWatermark;
        wmBtn.setAttribute('data-active', agyShareCardState.showWatermark ? '1' : '0');
        redraw();
    });
    leftG.appendChild(wmBtn);

    const rightG = document.createElement('div');
    rightG.className = 'agy-sc-group';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'agy-sc-btn';
    copyBtn.textContent = isRu ? 'Копировать PNG' : 'Copy PNG';
    copyBtn.addEventListener('click', () => {
        if (typeof canvas.toBlob !== 'function') return;
        canvas.toBlob((blob) => {
            if (!blob) return;
            try {
                if (navigator.clipboard && typeof navigator.clipboard.write === 'function' && typeof ClipboardItem === 'function') {
                    navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(() => {
                        copyBtn.textContent = isRu ? 'Скопировано ✓' : 'Copied ✓';
                        setTimeout(() => { copyBtn.textContent = isRu ? 'Копировать PNG' : 'Copy PNG'; }, 1400);
                    }).catch(() => {});
                }
            } catch {}
        }, 'image/png');
    });

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'agy-sc-btn agy-sc-btn-primary';
    dlBtn.textContent = isRu ? 'Скачать PNG' : 'Download PNG';
    dlBtn.addEventListener('click', () => {
        try {
            const url = typeof canvas.toDataURL === 'function' ? canvas.toDataURL('image/png') : '';
            if (!url) return;
            const a = document.createElement('a');
            a.href = url;
            a.download = `antigravity-card-${Date.now().toString(36)}.png`;
            a.click();
        } catch {}
    });

    rightG.appendChild(copyBtn);
    rightG.appendChild(dlBtn);
    controls.appendChild(leftG);
    controls.appendChild(rightG);

    modal.appendChild(head);
    modal.appendChild(wrap);
    modal.appendChild(controls);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    agyShareCardState.overlayEl = backdrop;
    agyShareCardState.canvasEl = canvas;
    redraw();
    return true;
}

function openShareCardForLatest() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return false;
    const pres = Array.from(document.querySelectorAll('pre')).filter((p) => {
        if (!p || (p.closest && p.closest('#antigravity-studio-panel, .monaco-editor, .xterm, [role="dialog"]'))) return false;
        const txt = (p.textContent || '').trim();
        return txt.length >= 12;
    });
    if (pres.length > 0) {
        const lastPre = pres[pres.length - 1];
        const codeEl = (lastPre.querySelector && lastPre.querySelector('code')) || lastPre;
        const raw = typeof extractPreviewCodeText === 'function' ? extractPreviewCodeText(codeEl) : (codeEl.textContent || '');
        const langMatch = String(codeEl.className || lastPre.className || '').match(/language-([a-z0-9_+-]+)/i);
        return openShareCardModal(raw, langMatch ? langMatch[1] : 'code');
    }
    const replies = document.querySelectorAll('[data-testid="agent-response"], [data-bubble-side="agent"]');
    if (replies && replies.length > 0) {
        const last = replies[replies.length - 1];
        const txt = typeof extractCleanMessageText === 'function' ? extractCleanMessageText(last) : (last.textContent || '');
        return openShareCardModal(txt.slice(0, 2600), 'Antigravity');
    }
    return false;
}

function scanCodeBlocksForShareCard() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const isRu = typeof isRussianMode === 'function' ? isRussianMode() : false;
    const pres = document.querySelectorAll('pre');
    for (let i = 0; i < pres.length; i++) {
        const pre = pres[i];
        if (!pre || pre.nodeType !== 1) continue;
        if (pre.closest && pre.closest('#antigravity-studio-panel, .monaco-editor, .xterm, .terminal-container, [role="dialog"]')) continue;
        if (pre.querySelector && pre.querySelector('.agy-studio-png-btn')) continue;
        const codeEl = (pre.querySelector && pre.querySelector('code')) || pre;
        const text = typeof extractPreviewCodeText === 'function' ? extractPreviewCodeText(codeEl) : (codeEl.textContent || '');
        if (!text || text.trim().length < 20) continue;

        if (pre.style && !pre.style.position) pre.style.position = 'relative';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agy-studio-png-btn';
        btn.setAttribute('data-agy-no-translate', '1');
        btn.textContent = 'PNG';
        btn.title = isRu ? 'Сохранить блок кода как PNG-карточку (2x)' : 'Export code block as Retina PNG card (2x)';
        btn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            const liveText = typeof extractPreviewCodeText === 'function' ? extractPreviewCodeText(codeEl) : (codeEl.textContent || '');
            const langMatch = String(codeEl.className || pre.className || '').match(/language-([a-z0-9_+-]+)/i);
            openShareCardModal(liveText, langMatch ? langMatch[1] : 'code');
        });
        pre.appendChild(btn);
    }
}

function mountShareCard() {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return;
    let isTop = true;
    try { isTop = window.self === window.top; } catch { isTop = false; }
    if (!isTop) return;

    if (!document.getElementById('antigravity-studio-share-style')) {
        const st = document.createElement('style');
        st.id = 'antigravity-studio-share-style';
        st.textContent = buildShareCardCss();
        (document.head || document.documentElement).appendChild(st);
    }

    scanCodeBlocksForShareCard();
    if (typeof agySubscribeDom === 'function') {
        agySubscribeDom('share-card', { childList: true }, (muts) => {
            for (let i = 0; i < muts.length; i++) {
                if (muts[i].addedNodes && muts[i].addedNodes.length > 0) {
                    if (agyShareCardState.scanTimer) clearTimeout(agyShareCardState.scanTimer);
                    agyShareCardState.scanTimer = setTimeout(() => {
                        agyShareCardState.scanTimer = 0;
                        scanCodeBlocksForShareCard();
                    }, 260);
                    return;
                }
            }
        });
    }

    window.addEventListener('keydown', (ev) => {
        if (ev && ev.key === 'Escape' && agyShareCardState.open) {
            closeShareCardModal();
        }
    }, true);

    window.__antigravity_studio_share = {
        open: openShareCardModal,
        openLatest: openShareCardForLatest,
        close: closeShareCardModal,
        renderToCanvas: renderShareCardToCanvas,
        scan: scanCodeBlocksForShareCard
    };
}
