// Offline Web Audio Chimes (0 audio files, 0 network, pure Web Audio API oscillator synthesis)
// Plays a subtle acoustic chime when an agent finishes a long (>15s) or background run,
// or requests user approval ('attention').

const AGY_SOUND_PRESETS = Object.freeze([
    Object.freeze({ id: 'off', labelRu: 'Выкл', labelEn: 'Off' }),
    Object.freeze({ id: 'glass', labelRu: 'Хрусталь (Glass)', labelEn: 'Glass Chime' }),
    Object.freeze({ id: 'zen', labelRu: 'Дзен (Soft Bell)', labelEn: 'Zen Tone' }),
    Object.freeze({ id: 'radar', labelRu: 'Радар (Tech Ping)', labelEn: 'Radar Ping' })
]);

const agySoundState = {
    preset: 'off',
    smartOnly: true,
    ctx: null,
    lastPlayedAt: 0
};

function ensureAudioCtx() {
    if (typeof window === 'undefined') return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioCtor !== 'function') return null;
    if (!agySoundState.ctx) {
        try { agySoundState.ctx = new AudioCtor(); } catch { return null; }
    }
    try {
        if (agySoundState.ctx.state === 'suspended' && typeof agySoundState.ctx.resume === 'function') {
            agySoundState.ctx.resume().catch(() => {});
        }
    } catch {}
    return agySoundState.ctx;
}

function playToneNote(ctx, freq, startOffset, duration, waveType, peakGain) {
    try {
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = waveType || 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain), now + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    } catch {}
}

function playStudioChime(presetOverride, kind) {
    const preset = presetOverride || agySoundState.preset || 'off';
    if (!preset || preset === 'off') return false;
    const ctx = ensureAudioCtx();
    if (!ctx) return false;

    const isAttn = kind === 'attention';
    if (preset === 'glass') {
        if (isAttn) {
            playToneNote(ctx, 659.25, 0, 0.22, 'sine', 0.085);
            playToneNote(ctx, 523.25, 0.14, 0.28, 'sine', 0.08);
        } else {
            playToneNote(ctx, 587.33, 0, 0.24, 'sine', 0.07);
            playToneNote(ctx, 880.0, 0.11, 0.34, 'sine', 0.065);
        }
        return true;
    }
    if (preset === 'zen') {
        if (isAttn) {
            playToneNote(ctx, 440.0, 0, 0.32, 'triangle', 0.07);
            playToneNote(ctx, 440.0, 0.22, 0.32, 'triangle', 0.065);
        } else {
            playToneNote(ctx, 392.0, 0, 0.42, 'sine', 0.075);
            playToneNote(ctx, 523.25, 0.15, 0.50, 'sine', 0.055);
        }
        return true;
    }
    if (preset === 'radar') {
        if (isAttn) {
            playToneNote(ctx, 880.0, 0, 0.11, 'triangle', 0.065);
            playToneNote(ctx, 1174.66, 0.12, 0.16, 'triangle', 0.07);
        } else {
            playToneNote(ctx, 783.99, 0, 0.12, 'triangle', 0.06);
            playToneNote(ctx, 1046.5, 0.09, 0.22, 'sine', 0.055);
        }
        return true;
    }
    return false;
}

function triggerStudioSoundEvent(kind, meta) {
    const preset = agySoundState.preset || 'off';
    if (preset === 'off') return false;
    const now = Date.now();
    if (now - agySoundState.lastPlayedAt < 4000) return false;

    const info = meta && typeof meta === 'object' ? meta : {};
    const durationMs = Number(info.durationMs) || 0;
    const isBg = Boolean(info.background) || (typeof agyIsWindowActive === 'function' ? !agyIsWindowActive() : (typeof document !== 'undefined' && document.hidden));

    if (agySoundState.smartOnly && kind !== 'attention') {
        if (!isBg && durationMs < 15000) return false;
    }

    agySoundState.lastPlayedAt = now;
    return playStudioChime(preset, kind || 'done');
}

function syncSoundFxState(preset, smartOnly) {
    agySoundState.preset = typeof preset === 'string' ? preset : 'off';
    agySoundState.smartOnly = smartOnly !== false;
}

function mountSoundFx() {
    const cfg = typeof getAgySettings === 'function' ? getAgySettings() : {};
    syncSoundFxState(cfg.completionSound || 'off', cfg.soundSmartOnly !== false);
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_sound = {
        play: playStudioChime,
        trigger: triggerStudioSoundEvent,
        getState: () => ({ preset: agySoundState.preset, smartOnly: agySoundState.smartOnly }),
        PRESETS: AGY_SOUND_PRESETS.map((p) => p.id)
    };
}
