// Clean-room Optical UI, Prism Composer Aura & Unified Ambient FX Engine (MIT, 100% local)
// Features:
//   - 5 curated 1-click themes + 6 accent palettes
//   - 6 Ambient FX scenes: Off, Fireflies (with trails), Antigravity Stardust, Constellation mesh, Glowing Petals, Aurora
//   - Floating Prism Light Border tracked pixel-accurately to the real rounded composer card (zero inner rectangle!)
//   - Damped optical cursor spotlight + click ripples + subtle typing sparks
//   - Single unified Canvas2D loop with idle sleep, visibilitychange auto-pause, prefers-reduced-motion support, 0% CPU when off.

const AGY_ACCENT_PALETTES = Object.freeze({
    blue: Object.freeze({
        id: 'blue',
        label: 'Синий',
        labelEn: 'Blue',
        hex: '#8ab4f8',
        solid: '#2563eb',
        rgb: '138, 180, 248',
        glowRgb: '186, 214, 255',
        prismB: '#22d3ee',
        prismC: '#a78bfa'
    }),
    violet: Object.freeze({
        id: 'violet',
        label: 'Фиолетовый',
        labelEn: 'Violet',
        hex: '#c4b5fd',
        solid: '#7c3aed',
        rgb: '167, 139, 250',
        glowRgb: '216, 180, 254',
        prismB: '#f472b6',
        prismC: '#38bdf8'
    }),
    emerald: Object.freeze({
        id: 'emerald',
        label: 'Изумруд',
        labelEn: 'Emerald',
        hex: '#6ee7b7',
        solid: '#059669',
        rgb: '52, 211, 153',
        glowRgb: '167, 243, 208',
        prismB: '#22d3ee',
        prismC: '#a3e635'
    }),
    amber: Object.freeze({
        id: 'amber',
        label: 'Янтарь',
        labelEn: 'Amber',
        hex: '#fcd34d',
        solid: '#d97706',
        rgb: '251, 191, 36',
        glowRgb: '254, 240, 138',
        prismB: '#fb7185',
        prismC: '#fde047'
    }),
    rose: Object.freeze({
        id: 'rose',
        label: 'Розовый',
        labelEn: 'Rose',
        hex: '#fda4af',
        solid: '#e11d48',
        rgb: '251, 113, 133',
        glowRgb: '254, 205, 211',
        prismB: '#c084fc',
        prismC: '#fb923c'
    }),
    cyan: Object.freeze({
        id: 'cyan',
        label: 'Циан',
        labelEn: 'Cyan',
        hex: '#67e8f9',
        solid: '#0891b2',
        rgb: '34, 211, 238',
        glowRgb: '165, 243, 252',
        prismB: '#818cf8',
        prismC: '#34d399'
    })
});

const AGY_THEME_PRESETS = Object.freeze({
    default: Object.freeze({
        id: 'default',
        label: 'Стандарт',
        labelEn: 'Default',
        hint: 'Родной стиль',
        hintEn: 'Native style',
        bg: '#0c0d10',
        surface: 'rgba(20, 22, 28, 0.90)',
        surfaceSolid: '#15171d',
        border: 'rgba(255, 255, 255, 0.12)',
        panelBg: 'rgba(20, 22, 28, 0.90)',
        tint: 'transparent',
        preview: ['#0d0e12', '#1a1c23', '#8ab4f8'],
        bundle: Object.freeze({ accent: 'blue', wallpaper: 'none', wallpaperOpacity: '35', ambientFx: 'none', ambientIntensity: 'medium', composerFx: 'off', composerGlow: false, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'liquid-glass': Object.freeze({
        id: 'liquid-glass',
        label: 'Liquid Glass',
        labelEn: 'Liquid Glass',
        hint: 'Рефракция и призма',
        hintEn: 'Refractive glass',
        isGlass: true,
        bg: '#070b15',
        sidebar: 'rgba(10, 15, 28, 0.62)',
        sidebarSec: 'rgba(56, 189, 248, 0.14)',
        card: 'rgba(18, 25, 44, 0.56)',
        secondary: 'rgba(148, 184, 255, 0.11)',
        surface: 'rgba(18, 25, 42, 0.56)',
        surfaceSolid: '#121a2d',
        border: 'rgba(255, 255, 255, 0.20)',
        panelBg: 'rgba(14, 20, 35, 0.68)',
        text: '#edf4ff',
        textMuted: '#94a7c6',
        primary: '#38bdf8',
        primaryFg: '#06101c',
        codeBg: 'rgba(9, 14, 26, 0.74)',
        fontUi: '"Inter", "Segoe UI Variable", "Segoe UI", system-ui, sans-serif',
        fontCode: '"Geist Mono", "Cascadia Code", "JetBrains Mono", Consolas, monospace',
        syntax: { kw: '#c4b5fd', str: '#6ee7b7', fn: '#7dd3fc', num: '#fcd34d', cmt: '#64748b' },
        tint: 'radial-gradient(ellipse 75% 50% at 18% -8%, rgba(56, 189, 248, 0.20), transparent 62%), radial-gradient(ellipse 68% 48% at 86% 106%, rgba(167, 139, 250, 0.19), transparent 64%), radial-gradient(ellipse 60% 40% at 50% 45%, rgba(52, 211, 153, 0.06), transparent 70%)',
        preview: ['#070a13', '#38bdf8', '#c4b5fd'],
        bundle: Object.freeze({ accent: 'cyan', wallpaper: 'prism-waves', wallpaperOpacity: '50', ambientFx: 'aurora', ambientIntensity: 'subtle', composerFx: 'liquid-refract', composerGlow: true, specularGlass: true, crtBloom: 'off', cursorGlow: true, typingSparks: false })
    }),
    vesper: Object.freeze({
        id: 'vesper',
        label: 'Vesper',
        labelEn: 'Vesper',
        hint: 'OLED уголь и золото',
        hintEn: 'OLED pitch & gold',
        bg: '#0b0b0b',
        sidebar: '#111111',
        sidebarSec: '#1e1b18',
        card: '#161616',
        secondary: '#221f1c',
        surface: 'rgba(17, 17, 17, 0.94)',
        surfaceSolid: '#161616',
        border: 'rgba(255, 199, 153, 0.16)',
        panelBg: 'rgba(16, 16, 16, 0.96)',
        text: '#f3f1ed',
        textMuted: '#9c958b',
        primary: '#ffc799',
        primaryFg: '#14110e',
        codeBg: '#121212',
        fontUi: '"Geist", "Bahnschrift", "Segoe UI Variable", system-ui, sans-serif',
        fontHead: '"Cascadia Code", "Geist Mono", Consolas, monospace',
        fontCode: '"Geist Mono", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#ffc799', str: '#99ffe4', fn: '#ffd7b5', num: '#ffae66', cmt: '#6b6560' },
        tint: 'radial-gradient(ellipse 72% 46% at 50% -14%, rgba(255, 199, 153, 0.11), transparent 68%)',
        preview: ['#0b0b0b', '#ffc799', '#99ffe4'],
        bundle: Object.freeze({ accent: 'amber', wallpaper: 'optical-prism', wallpaperOpacity: '35', ambientFx: 'fireflies', ambientIntensity: 'subtle', composerFx: 'ember-trace', composerGlow: true, specularGlass: true, crtBloom: 'off', cursorGlow: false, typingSparks: true })
    }),
    kanagawa: Object.freeze({
        id: 'kanagawa',
        label: 'Kanagawa',
        labelEn: 'Kanagawa',
        hint: 'Японская тушь',
        hintEn: 'Sumi-ink & wave',
        bg: '#1f1f28',
        sidebar: '#16161d',
        sidebarSec: '#2a2a37',
        card: '#252532',
        secondary: '#363646',
        surface: 'rgba(22, 22, 29, 0.92)',
        surfaceSolid: '#2a2a37',
        border: 'rgba(220, 215, 186, 0.15)',
        panelBg: 'rgba(26, 26, 35, 0.95)',
        text: '#dcd7ba',
        textMuted: '#938aa9',
        primary: '#7e9cd8',
        primaryFg: '#16161d',
        codeBg: '#16161d',
        fontUi: '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
        fontHead: 'Georgia, Cambria, "Times New Roman", serif',
        fontCode: '"JetBrains Mono", "Cascadia Mono", Consolas, monospace',
        syntax: { kw: '#957fb8', str: '#98bb6c', fn: '#7e9cd8', num: '#d27e99', cmt: '#727169' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(126, 156, 216, 0.16), transparent 68%)',
        preview: ['#1f1f28', '#7e9cd8', '#d27e99'],
        bundle: Object.freeze({ accent: 'blue', wallpaper: 'deep-nebula', wallpaperOpacity: '50', ambientFx: 'sakura', ambientIntensity: 'subtle', composerFx: 'ink-breathe', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'catppuccin-mocha': Object.freeze({
        id: 'catppuccin-mocha',
        label: 'Catppuccin Mocha',
        labelEn: 'Catppuccin Mocha',
        hint: 'Бархатная пастель',
        hintEn: 'Velvet pastel',
        bg: '#1e1e2e',
        sidebar: '#181825',
        sidebarSec: '#313244',
        card: '#262639',
        secondary: '#313244',
        surface: 'rgba(24, 24, 37, 0.92)',
        surfaceSolid: '#29293e',
        border: 'rgba(203, 166, 247, 0.19)',
        panelBg: 'rgba(24, 24, 37, 0.95)',
        text: '#cdd6f4',
        textMuted: '#a6adc8',
        primary: '#cba6f7',
        primaryFg: '#11111b',
        codeBg: '#181825',
        fontUi: '"Inter", "Trebuchet MS", "Segoe UI", sans-serif',
        fontCode: '"Fira Code", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#cba6f7', str: '#a6e3a1', fn: '#89b4fa', num: '#fab387', cmt: '#6c7086' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(203, 166, 247, 0.16), transparent 68%)',
        preview: ['#1e1e2e', '#cba6f7', '#89b4fa'],
        bundle: Object.freeze({ accent: 'violet', wallpaper: 'prism-waves', wallpaperOpacity: '35', ambientFx: 'stardust', ambientIntensity: 'subtle', composerFx: 'prism-spin', composerGlow: true, specularGlass: true, crtBloom: 'off', cursorGlow: true, typingSparks: false })
    }),
    'rose-pine': Object.freeze({
        id: 'rose-pine',
        label: 'Rosé Pine',
        labelEn: 'Rosé Pine',
        hint: 'Сумерки и роза',
        hintEn: 'Soho twilight',
        bg: '#191724',
        sidebar: '#14121d',
        sidebarSec: '#26233a',
        card: '#211f32',
        secondary: '#2d2942',
        surface: 'rgba(25, 23, 36, 0.92)',
        surfaceSolid: '#26233a',
        border: 'rgba(235, 188, 186, 0.19)',
        panelBg: 'rgba(25, 23, 36, 0.95)',
        text: '#e0def4',
        textMuted: '#908caa',
        primary: '#ebbcba',
        primaryFg: '#191724',
        codeBg: '#1f1d2e',
        fontUi: '"Inter", "Calibri", "Segoe UI", sans-serif',
        fontHead: '"Palatino Linotype", Georgia, serif',
        fontCode: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#31748f', str: '#f6c177', fn: '#ebbcba', num: '#c4a7e7', cmt: '#6e6a86' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(235, 188, 186, 0.16), transparent 68%)',
        preview: ['#191724', '#ebbcba', '#c4a7e7'],
        bundle: Object.freeze({ accent: 'rose', wallpaper: 'deep-nebula', wallpaperOpacity: '50', ambientFx: 'sakura', ambientIntensity: 'subtle', composerFx: 'liquid-refract', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'tokyo-night': Object.freeze({
        id: 'tokyo-night',
        label: 'Tokyo Night',
        labelEn: 'Tokyo Night',
        hint: 'Ночной неон и сетка',
        hintEn: 'Midnight neon grid',
        bg: '#1a1b26',
        sidebar: '#13141c',
        sidebarSec: '#28304a',
        card: '#222536',
        secondary: '#292e42',
        surface: 'rgba(19, 20, 28, 0.92)',
        surfaceSolid: '#24283b',
        border: 'rgba(122, 162, 247, 0.21)',
        panelBg: 'rgba(22, 22, 30, 0.95)',
        text: '#c0caf5',
        textMuted: '#7884ad',
        primary: '#7aa2f7',
        primaryFg: '#15161e',
        codeBg: '#16161e',
        fontUi: '"Geist", "Segoe UI Variable", "Segoe UI", sans-serif',
        fontHead: '"Bahnschrift", "Segoe UI", sans-serif',
        fontCode: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#bb9af7', str: '#9ece6a', fn: '#7aa2f7', num: '#ff9e64', cmt: '#565f89' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(122, 162, 247, 0.18), transparent 68%)',
        preview: ['#1a1b26', '#7aa2f7', '#bb9af7'],
        bundle: Object.freeze({ accent: 'blue', wallpaper: 'synth-grid', wallpaperOpacity: '50', ambientFx: 'constellation', ambientIntensity: 'medium', composerFx: 'cyber-scan', composerGlow: true, specularGlass: true, crtBloom: 'neon-bloom', cursorGlow: true, typingSparks: true })
    }),
    'obsidian-glass': Object.freeze({
        id: 'obsidian-glass',
        label: 'Obsidian Glass',
        labelEn: 'Obsidian Glass',
        hint: 'Графит и эфир',
        hintEn: 'Graphite & cipher',
        bg: '#08090d',
        sidebar: 'rgba(13, 15, 22, 0.84)',
        sidebarSec: 'rgba(255, 255, 255, 0.09)',
        card: 'rgba(19, 22, 30, 0.78)',
        secondary: 'rgba(255, 255, 255, 0.075)',
        surface: 'rgba(17, 19, 27, 0.78)',
        surfaceSolid: '#11131b',
        border: 'rgba(255, 255, 255, 0.14)',
        panelBg: 'rgba(14, 16, 23, 0.86)',
        text: '#eef1f6',
        textMuted: '#8d96a8',
        primary: '#e2e8f0',
        primaryFg: '#0b0c10',
        codeBg: '#0e1017',
        fontUi: '"Inter", "Segoe UI Variable", system-ui, sans-serif',
        fontCode: '"Geist Mono", "Cascadia Code", Consolas, monospace',
        tint: 'radial-gradient(ellipse 80% 50% at 50% -15%, rgba(255, 255, 255, 0.07), transparent 65%)',
        preview: ['#08090d', '#191c27', '#cbd5e1'],
        bundle: Object.freeze({ accent: 'cyan', wallpaper: 'aether-cipher', wallpaperOpacity: '35', ambientFx: 'stardust', ambientIntensity: 'subtle', composerFx: 'liquid-refract', composerGlow: true, specularGlass: true, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'midnight-nebula': Object.freeze({
        id: 'midnight-nebula',
        label: 'Midnight Nebula',
        labelEn: 'Midnight Nebula',
        hint: 'Космос и гиперпрыжок',
        hintEn: 'Space & AI warp',
        bg: '#090c1c',
        sidebar: '#0c1128',
        sidebarSec: '#1e2452',
        card: '#131936',
        secondary: '#1d254c',
        surface: 'rgba(15, 20, 42, 0.86)',
        surfaceSolid: '#0f1426',
        border: 'rgba(167, 139, 250, 0.22)',
        panelBg: 'rgba(12, 17, 36, 0.92)',
        text: '#e8ecff',
        textMuted: '#8f9bc7',
        primary: '#a78bfa',
        primaryFg: '#090c1c',
        codeBg: '#0b1024',
        fontUi: '"Geist", "Bahnschrift", "Segoe UI", sans-serif',
        fontCode: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#c084fc', str: '#67e8f9', fn: '#93c5fd', num: '#f472b6', cmt: '#6371a0' },
        tint: 'radial-gradient(ellipse 75% 55% at 50% -10%, rgba(124, 58, 237, 0.22), transparent 68%)',
        preview: ['#070a15', '#161e3c', '#a78bfa'],
        bundle: Object.freeze({ accent: 'violet', wallpaper: 'hyperspace-warp', wallpaperOpacity: '50', ambientFx: 'constellation', ambientIntensity: 'subtle', composerFx: 'prism-spin', composerGlow: true, specularGlass: true, crtBloom: 'neon-bloom', cursorGlow: true, typingSparks: true })
    }),
    'emerald-terminal': Object.freeze({
        id: 'emerald-terminal',
        label: 'Emerald Dark',
        labelEn: 'Emerald Dark',
        hint: 'Матрица и CRT',
        hintEn: 'Matrix & CRT',
        bg: '#06110d',
        sidebar: '#040c09',
        sidebarSec: '#102b22',
        card: '#0b1e18',
        secondary: '#132e25',
        surface: 'rgba(10, 24, 19, 0.90)',
        surfaceSolid: '#0b1814',
        border: 'rgba(52, 211, 153, 0.22)',
        panelBg: 'rgba(8, 21, 17, 0.94)',
        text: '#dff6ec',
        textMuted: '#7cb5a0',
        primary: '#34d399',
        primaryFg: '#04120c',
        codeBg: '#050e0b',
        fontUi: '"IBM Plex Sans", "Cascadia Mono", "Segoe UI", sans-serif',
        fontHead: '"Cascadia Code", Consolas, monospace',
        fontCode: '"Cascadia Code", "Fira Code", Consolas, monospace',
        syntax: { kw: '#34d399', str: '#a7f3d0', fn: '#67e8f9', num: '#fde68a', cmt: '#4d7c6b' },
        tint: 'radial-gradient(ellipse 75% 55% at 50% -10%, rgba(16, 185, 129, 0.18), transparent 68%)',
        preview: ['#060f0c', '#10261f', '#34d399'],
        bundle: Object.freeze({ accent: 'emerald', wallpaper: 'neural-matrix', wallpaperOpacity: '50', ambientFx: 'fireflies', ambientIntensity: 'subtle', composerFx: 'cyber-scan', composerGlow: true, specularGlass: false, crtBloom: 'crt-retro', cursorGlow: false, typingSparks: true })
    }),
    'warm-night': Object.freeze({
        id: 'warm-night',
        label: 'Warm Night',
        labelEn: 'Warm Night',
        hint: 'Эспрессо и янтарь',
        hintEn: 'Espresso amber',
        bg: '#15100c',
        sidebar: '#100c09',
        sidebarSec: '#2a2016',
        card: '#201913',
        secondary: '#2d231a',
        surface: 'rgba(26, 20, 15, 0.92)',
        surfaceSolid: '#1c1713',
        border: 'rgba(251, 191, 36, 0.20)',
        panelBg: 'rgba(24, 18, 14, 0.95)',
        text: '#f3eadb',
        textMuted: '#b09a82',
        primary: '#fbbf24',
        primaryFg: '#1a120a',
        codeBg: '#120e0a',
        fontUi: '"IBM Plex Sans", "Segoe UI", sans-serif',
        fontHead: 'Cambria, Georgia, serif',
        fontCode: '"Fira Code", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#fbbf24', str: '#a3e635', fn: '#fdba74', num: '#fb7185', cmt: '#7d6b57' },
        tint: 'radial-gradient(ellipse 75% 55% at 50% -10%, rgba(245, 158, 11, 0.16), transparent 68%)',
        preview: ['#120f0c', '#261f18', '#fbbf24'],
        bundle: Object.freeze({ accent: 'amber', wallpaper: 'aether-cipher', wallpaperOpacity: '35', ambientFx: 'fireflies', ambientIntensity: 'medium', composerFx: 'ember-trace', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'gruvbox-material': Object.freeze({
        id: 'gruvbox-material',
        label: 'Gruvbox Material',
        labelEn: 'Gruvbox Material',
        hint: 'Винтажный уголь и охра',
        hintEn: 'Warm vintage & ochre',
        bg: '#1d2021',
        sidebar: '#17191a',
        sidebarSec: '#32302f',
        card: '#282828',
        secondary: '#3c3836',
        surface: 'rgba(29, 32, 33, 0.94)',
        surfaceSolid: '#282828',
        border: 'rgba(231, 138, 78, 0.20)',
        panelBg: 'rgba(28, 30, 31, 0.96)',
        text: '#d4be98',
        textMuted: '#a89984',
        primary: '#e78a4e',
        primaryFg: '#1d2021',
        codeBg: '#191b1c',
        fontUi: '"IBM Plex Sans", "Segoe UI", sans-serif',
        fontCode: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#ea6962', str: '#a9b665', fn: '#d8a657', num: '#d3869b', cmt: '#7c6f64' },
        tint: 'radial-gradient(ellipse 75% 52% at 50% -12%, rgba(231, 138, 78, 0.14), transparent 68%)',
        preview: ['#1d2021', '#e78a4e', '#a9b665'],
        bundle: Object.freeze({ accent: 'amber', wallpaper: 'aether-cipher', wallpaperOpacity: '35', ambientFx: 'fireflies', ambientIntensity: 'subtle', composerFx: 'ember-trace', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    everforest: Object.freeze({
        id: 'everforest',
        label: 'Everforest',
        labelEn: 'Everforest',
        hint: 'Хвойный мох и крем',
        hintEn: 'Forest moss & cream',
        bg: '#272e33',
        sidebar: '#1e2326',
        sidebarSec: '#374145',
        card: '#2e383c',
        secondary: '#3c4841',
        surface: 'rgba(30, 35, 38, 0.94)',
        surfaceSolid: '#2e383c',
        border: 'rgba(167, 192, 128, 0.20)',
        panelBg: 'rgba(33, 39, 43, 0.96)',
        text: '#d3c6aa',
        textMuted: '#9da9a0',
        primary: '#a7c080',
        primaryFg: '#1e2326',
        codeBg: '#232a2e',
        fontUi: '"Inter", "Segoe UI", sans-serif',
        fontCode: '"Fira Code", "JetBrains Mono", Consolas, monospace',
        syntax: { kw: '#e67e80', str: '#a7c080', fn: '#7fbbb3', num: '#d699b6', cmt: '#859289' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(167, 192, 128, 0.14), transparent 68%)',
        preview: ['#272e33', '#a7c080', '#7fbbb3'],
        bundle: Object.freeze({ accent: 'emerald', wallpaper: 'deep-biolume', wallpaperOpacity: '35', ambientFx: 'fireflies', ambientIntensity: 'subtle', composerFx: 'ink-breathe', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    nord: Object.freeze({
        id: 'nord',
        label: 'Nord',
        labelEn: 'Nord',
        hint: 'Арктический лёд',
        hintEn: 'Arctic frost',
        bg: '#2e3440',
        sidebar: '#252a34',
        sidebarSec: '#3b4252',
        card: '#353c4a',
        secondary: '#434c5e',
        surface: 'rgba(40, 46, 58, 0.93)',
        surfaceSolid: '#353c4a',
        border: 'rgba(136, 192, 208, 0.22)',
        panelBg: 'rgba(42, 48, 60, 0.96)',
        text: '#eceff4',
        textMuted: '#aeb9cc',
        primary: '#88c0d0',
        primaryFg: '#242933',
        codeBg: '#272c36',
        fontUi: '"Inter", "Segoe UI Variable", sans-serif',
        fontCode: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#81a1c1', str: '#a3be8c', fn: '#88c0d0', num: '#b48ead', cmt: '#616e88' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(136, 192, 208, 0.15), transparent 68%)',
        preview: ['#2e3440', '#88c0d0', '#81a1c1'],
        bundle: Object.freeze({ accent: 'cyan', wallpaper: 'optical-prism', wallpaperOpacity: '35', ambientFx: 'stardust', ambientIntensity: 'subtle', composerFx: 'liquid-refract', composerGlow: true, specularGlass: true, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    dracula: Object.freeze({
        id: 'dracula',
        label: 'Dracula',
        labelEn: 'Dracula',
        hint: 'Фиолет, неон и мята',
        hintEn: 'Purple, pink & mint',
        bg: '#21222c',
        sidebar: '#191a21',
        sidebarSec: '#343746',
        card: '#282a36',
        secondary: '#383b4c',
        surface: 'rgba(33, 34, 44, 0.94)',
        surfaceSolid: '#282a36',
        border: 'rgba(189, 147, 249, 0.24)',
        panelBg: 'rgba(33, 34, 44, 0.96)',
        text: '#f8f8f2',
        textMuted: '#a2abc9',
        primary: '#bd93f9',
        primaryFg: '#191a21',
        codeBg: '#1e1f29',
        fontUi: '"Geist", "Inter", "Segoe UI", sans-serif',
        fontCode: '"Fira Code", "JetBrains Mono", Consolas, monospace',
        syntax: { kw: '#ff79c6', str: '#f1fa8c', fn: '#50fa7b', num: '#bd93f9', cmt: '#6272a4' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(189, 147, 249, 0.18), transparent 68%)',
        preview: ['#21222c', '#bd93f9', '#ff79c6'],
        bundle: Object.freeze({ accent: 'violet', wallpaper: 'kyoto-rain', wallpaperOpacity: '50', ambientFx: 'constellation', ambientIntensity: 'subtle', composerFx: 'prism-spin', composerGlow: true, specularGlass: true, crtBloom: 'neon-bloom', cursorGlow: false, typingSparks: false })
    }),
    'ayu-mirage': Object.freeze({
        id: 'ayu-mirage',
        label: 'Ayu Mirage',
        labelEn: 'Ayu Mirage',
        hint: 'Индиго и персик',
        hintEn: 'Deep indigo & peach',
        bg: '#1f2430',
        sidebar: '#171b24',
        sidebarSec: '#2d3446',
        card: '#242b38',
        secondary: '#30384b',
        surface: 'rgba(26, 31, 42, 0.94)',
        surfaceSolid: '#242b38',
        border: 'rgba(255, 204, 102, 0.20)',
        panelBg: 'rgba(26, 31, 42, 0.96)',
        text: '#cbccc6',
        textMuted: '#8a94a8',
        primary: '#ffcc66',
        primaryFg: '#171b24',
        codeBg: '#191e28',
        fontUi: '"Inter", "Segoe UI", sans-serif',
        fontCode: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
        syntax: { kw: '#ffa759', str: '#bae67e', fn: '#ffd580', num: '#d4bfff', cmt: '#5c6773' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(255, 204, 102, 0.14), transparent 68%)',
        preview: ['#1f2430', '#ffcc66', '#73d0ff'],
        bundle: Object.freeze({ accent: 'amber', wallpaper: 'kyoto-rain', wallpaperOpacity: '35', ambientFx: 'stardust', ambientIntensity: 'subtle', composerFx: 'ember-trace', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    poimandres: Object.freeze({
        id: 'poimandres',
        label: 'Poimandres',
        labelEn: 'Poimandres',
        hint: 'Минимализм и бирюза',
        hintEn: 'Minimalist teal slate',
        bg: '#1b1e28',
        sidebar: '#141720',
        sidebarSec: '#282d3e',
        card: '#212533',
        secondary: '#2c3144',
        surface: 'rgba(23, 26, 36, 0.94)',
        surfaceSolid: '#212533',
        border: 'rgba(93, 228, 199, 0.20)',
        panelBg: 'rgba(23, 26, 36, 0.96)',
        text: '#e4f0fb',
        textMuted: '#8693b0',
        primary: '#5de4c7',
        primaryFg: '#141720',
        codeBg: '#171a24',
        fontUi: '"Geist", "Inter", system-ui, sans-serif',
        fontCode: '"Geist Mono", "JetBrains Mono", Consolas, monospace',
        syntax: { kw: '#add7ff', str: '#5de4c7', fn: '#89ddff', num: '#fffac2', cmt: '#767c9d' },
        tint: 'radial-gradient(ellipse 76% 52% at 50% -12%, rgba(93, 228, 199, 0.14), transparent 68%)',
        preview: ['#1b1e28', '#5de4c7', '#add7ff'],
        bundle: Object.freeze({ accent: 'cyan', wallpaper: 'deep-biolume', wallpaperOpacity: '35', ambientFx: 'stardust', ambientIntensity: 'subtle', composerFx: 'liquid-refract', composerGlow: true, specularGlass: true, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'warm-paper': Object.freeze({
        id: 'warm-paper',
        label: 'Warm Paper',
        labelEn: 'Warm Paper',
        hint: 'Тёплая бумага',
        hintEn: 'Warm paper',
        isLight: true,
        bg: '#f4efe4',
        surface: 'rgba(247, 242, 232, 0.92)',
        surfaceSolid: '#ebe3d4',
        border: 'rgba(72, 57, 38, 0.17)',
        panelBg: 'rgba(250, 246, 239, 0.96)',
        text: '#231f1a',
        textMuted: '#5f5549',
        primary: '#b45309',
        codeBg: '#eae2d2',
        fontUi: '"IBM Plex Sans", "Segoe UI", sans-serif',
        fontHead: 'Georgia, Cambria, serif',
        fontCode: '"JetBrains Mono", Consolas, monospace',
        lightFilter: 'invert(0.925) hue-rotate(180deg) sepia(0.18) saturate(1.06) brightness(1.03) contrast(0.97)',
        tint: 'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(217, 119, 6, 0.09), transparent 68%)',
        preview: ['#f4efe4', '#e8dfd0', '#b45309'],
        bundle: Object.freeze({ accent: 'amber', wallpaper: 'aether-cipher', wallpaperOpacity: '35', ambientFx: 'none', ambientIntensity: 'subtle', composerFx: 'ink-breathe', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'frost-light': Object.freeze({
        id: 'frost-light',
        label: 'Frost Light',
        labelEn: 'Frost Light',
        hint: 'Ледяной белый',
        hintEn: 'Frosted daylight',
        isLight: true,
        bg: '#edf2f8',
        surface: 'rgba(244, 248, 253, 0.92)',
        surfaceSolid: '#e3ebf5',
        border: 'rgba(30, 41, 59, 0.15)',
        panelBg: 'rgba(248, 250, 254, 0.96)',
        text: '#131b2b',
        textMuted: '#4c596e',
        primary: '#2563eb',
        codeBg: '#e5ecf6',
        fontUi: '"Inter", "Segoe UI Variable", "Segoe UI", sans-serif',
        fontCode: '"Geist Mono", "Cascadia Code", Consolas, monospace',
        lightFilter: 'invert(0.945) hue-rotate(180deg) saturate(1.12) brightness(1.04) contrast(0.98)',
        tint: 'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(37, 99, 235, 0.09), transparent 68%)',
        preview: ['#edf2f8', '#dfe8f4', '#2563eb'],
        bundle: Object.freeze({ accent: 'blue', wallpaper: 'prism-waves', wallpaperOpacity: '35', ambientFx: 'stardust', ambientIntensity: 'subtle', composerFx: 'liquid-refract', composerGlow: true, specularGlass: true, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'catppuccin-latte': Object.freeze({
        id: 'catppuccin-latte',
        label: 'Catppuccin Latte',
        labelEn: 'Catppuccin Latte',
        hint: 'Светлая пастель',
        hintEn: 'Daylight pastel',
        isLight: true,
        bg: '#eff1f5',
        surface: 'rgba(239, 241, 245, 0.94)',
        surfaceSolid: '#e6e9ef',
        border: 'rgba(114, 135, 253, 0.22)',
        panelBg: 'rgba(244, 246, 250, 0.97)',
        text: '#4c4f69',
        textMuted: '#6c6f85',
        primary: '#8839ef',
        codeBg: '#e6e9ef',
        fontUi: '"Inter", "Trebuchet MS", "Segoe UI", sans-serif',
        fontCode: '"Fira Code", "Cascadia Code", Consolas, monospace',
        lightFilter: 'invert(0.935) hue-rotate(192deg) saturate(1.18) brightness(1.04) contrast(0.97)',
        tint: 'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(136, 57, 239, 0.10), transparent 68%)',
        preview: ['#eff1f5', '#8839ef', '#1e66f5'],
        bundle: Object.freeze({ accent: 'violet', wallpaper: 'prism-waves', wallpaperOpacity: '35', ambientFx: 'sakura', ambientIntensity: 'subtle', composerFx: 'prism-spin', composerGlow: true, specularGlass: true, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'rose-pine-dawn': Object.freeze({
        id: 'rose-pine-dawn',
        label: 'Rosé Pine Dawn',
        labelEn: 'Rosé Pine Dawn',
        hint: 'Утренний шёлк',
        hintEn: 'Blush ivory',
        isLight: true,
        bg: '#faf4ed',
        surface: 'rgba(255, 250, 243, 0.94)',
        surfaceSolid: '#f2e9e1',
        border: 'rgba(144, 122, 169, 0.22)',
        panelBg: 'rgba(255, 250, 243, 0.97)',
        text: '#575279',
        textMuted: '#797593',
        primary: '#d7827e',
        codeBg: '#f2e9e1',
        fontUi: '"Inter", "Calibri", "Segoe UI", sans-serif',
        fontHead: '"Palatino Linotype", Georgia, serif',
        fontCode: '"JetBrains Mono", Consolas, monospace',
        lightFilter: 'invert(0.95) hue-rotate(168deg) sepia(0.14) saturate(1.08) brightness(1.05) contrast(0.96)',
        tint: 'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(215, 130, 126, 0.12), transparent 68%)',
        preview: ['#faf4ed', '#d7827e', '#907aa9'],
        bundle: Object.freeze({ accent: 'rose', wallpaper: 'deep-nebula', wallpaperOpacity: '35', ambientFx: 'sakura', ambientIntensity: 'subtle', composerFx: 'ink-breathe', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    }),
    'kanagawa-lotus': Object.freeze({
        id: 'kanagawa-lotus',
        label: 'Kanagawa Lotus',
        labelEn: 'Kanagawa Lotus',
        hint: 'Рисовая бумага',
        hintEn: 'Rice paper',
        isLight: true,
        bg: '#f2ecbc',
        surface: 'rgba(242, 236, 188, 0.94)',
        surfaceSolid: '#e7dba0',
        border: 'rgba(84, 84, 100, 0.20)',
        panelBg: 'rgba(246, 241, 206, 0.97)',
        text: '#3c3836',
        textMuted: '#665c54',
        primary: '#4d699b',
        codeBg: '#e5ddb0',
        fontUi: '"IBM Plex Sans", "Segoe UI", sans-serif',
        fontHead: 'Georgia, Cambria, serif',
        fontCode: '"JetBrains Mono", Consolas, monospace',
        lightFilter: 'invert(0.915) hue-rotate(180deg) sepia(0.28) saturate(1.12) brightness(1.04) contrast(0.96)',
        tint: 'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(77, 105, 155, 0.10), transparent 68%)',
        preview: ['#f2ecbc', '#4d699b', '#b35b79'],
        bundle: Object.freeze({ accent: 'blue', wallpaper: 'optical-prism', wallpaperOpacity: '35', ambientFx: 'sakura', ambientIntensity: 'subtle', composerFx: 'ink-breathe', composerGlow: true, specularGlass: false, crtBloom: 'off', cursorGlow: false, typingSparks: false })
    })
});

const AGY_WALLPAPER_STORAGE_KEY = 'antigravity_studio_wallpaper_v1';

const AGY_WALLPAPER_PRESETS = Object.freeze([
    Object.freeze({ id: 'none', label: 'Нет', labelEn: 'None', hint: 'Чистый фон', hintEn: 'Clean backdrop' }),
    Object.freeze({ id: 'aether-cipher', label: 'Эфир-горизонт', labelEn: 'Aether Cipher', hint: 'Шифр и сияние', hintEn: 'Cipher horizon' }),
    Object.freeze({ id: 'optical-prism', label: 'Призма-матрица', labelEn: 'Optical Prism', hint: 'Матрица и аура', hintEn: 'Matrix & aura' }),
    Object.freeze({ id: 'neural-matrix', label: 'Нейро-матрица', labelEn: 'Neural Matrix', hint: 'Живой ритм ИИ', hintEn: 'Live AI pulse' }),
    Object.freeze({ id: 'hyperspace-warp', label: 'Гиперпрыжок (ИИ)', labelEn: 'Hyperspace Warp (AI)', hint: '3D варп от tok/s', hintEn: 'AI-reactive 3D warp' }),
    Object.freeze({ id: 'kyoto-rain', label: 'Дождь в Киото', labelEn: 'Kyoto Rain', hint: 'Неоновый дождь', hintEn: 'Calm neon rain' }),
    Object.freeze({ id: 'deep-biolume', label: 'Глубокий океан', labelEn: 'Deep Biolume', hint: 'Биолюминесценция', hintEn: 'Deep sea spores' }),
    Object.freeze({ id: 'prism-waves', label: 'Жидкая призма', labelEn: 'Liquid Prism', hint: 'Шёлковый неон', hintEn: 'Silk neon' }),
    Object.freeze({ id: 'deep-nebula', label: 'Космос 4K', labelEn: 'Deep Nebula', hint: 'Туманность', hintEn: '4K cosmos' }),
    Object.freeze({ id: 'synth-grid', label: 'Кибер-горизонт', labelEn: 'Synth Grid', hint: 'Неоновая сетка', hintEn: 'Neon horizon' }),
    Object.freeze({ id: 'custom', label: 'Свой файл', labelEn: 'Custom File', hint: 'Фото / GIF / MP4', hintEn: 'Image / GIF / MP4' })
]);

const AGY_LIVE_WALLPAPER_MODES = new Set([
    'aether-cipher', 'optical-prism', 'neural-matrix', 'hyperspace-warp', 'kyoto-rain', 'deep-biolume'
]);

const agyWallpaperState = {
    mode: 'none',
    accent: 'blue',
    isLight: false,
    themeId: 'default',
    cipherGrid: null,
    cipherCols: 0,
    cipherRows: 0,
    warpStars: null,
    warpSpeed: 0.08,
    warpLastTs: 0,
    warpMixThink: 0,
    warpMixStream: 0,
    warpMixTool: 0,
    warpMixAttn: 0,
    warpColorInit: false,
    warpCurCore: [138, 180, 248],
    warpCurStar: [186, 214, 255],
    warpCurAccent: [34, 211, 238],
    rainDrops: null,
    biolumeSpores: null,
    pauseOnBlur: true,
    opacity: '35',
    blur: '0',
    customMeta: null, // { kind: 'image'|'video', name: string, dataUrl?: string, objectUrl?: string }
    customLoaded: false,
    onVisibility: null,
    rafId: 0,
    running: false,
    lastFrameTs: 0,
    startTs: 0,
    phase: 0,
    curSpeedMul: 1.0,
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    mouseX: -9999,
    mouseY: -9999,
    mouseActive: false,
    ripples: [],
    onResize: null,
    onMouseMove: null,
    onMouseLeave: null,
    onMouseDown: null
};

const AGY_FX_MODES = Object.freeze([
    Object.freeze({ id: 'none', label: 'Выкл', labelEn: 'Off', hint: '0% CPU', hintEn: '0% CPU' }),
    Object.freeze({ id: 'fireflies', label: 'Светлячки', labelEn: 'Fireflies', hint: 'Огоньки со шлейфом', hintEn: 'Glowing trails' }),
    Object.freeze({ id: 'stardust', label: 'Невесомость', labelEn: 'Stardust', hint: 'Космическая пыль', hintEn: 'Zero-G dust' }),
    Object.freeze({ id: 'constellation', label: 'Созвездия', labelEn: 'Constellation', hint: 'Нити и звёзды', hintEn: 'Star threads' }),
    Object.freeze({ id: 'sakura', label: 'Лепестки', labelEn: 'Petals', hint: 'Неоновый ветер', hintEn: 'Neon breeze' }),
    Object.freeze({ id: 'aurora', label: 'Аврора', labelEn: 'Aurora', hint: 'Северное сияние', hintEn: 'Northern lights' })
]);

const AGY_COMPOSER_FX_MODES = Object.freeze([
    Object.freeze({ id: 'off', label: 'Выкл', labelEn: 'Off' }),
    Object.freeze({ id: 'prism-spin', label: 'Призма (вращение)', labelEn: 'Prism Spin' }),
    Object.freeze({ id: 'liquid-refract', label: 'Жидкое стекло (блик)', labelEn: 'Liquid Refract' }),
    Object.freeze({ id: 'cyber-scan', label: 'Кибер-сканер (уголки)', labelEn: 'Cyber Scan' }),
    Object.freeze({ id: 'ember-trace', label: 'Угли и золото', labelEn: 'Ember Trace' }),
    Object.freeze({ id: 'ink-breathe', label: 'Мягкое дыхание', labelEn: 'Soft Breathe' })
]);

const AGY_CANVAS_AMBIENT_MODES = new Set(['fireflies', 'stardust', 'constellation', 'sakura']);

const AGY_FX_INTENSITY_CONFIG = Object.freeze({
    subtle: Object.freeze({ fireflies: 22, stardust: 34, constellation: 26, sakura: 18, alpha: 0.58, auroraAlpha: 0.48 }),
    medium: Object.freeze({ fireflies: 38, stardust: 56, constellation: 42, sakura: 30, alpha: 0.84, auroraAlpha: 0.74 }),
    vivid: Object.freeze({ fireflies: 58, stardust: 84, constellation: 58, sakura: 44, alpha: 1.0, auroraAlpha: 0.96 })
});

const agyFxState = {
    mode: 'none',
    intensity: 'medium',
    accent: 'blue',
    cursorGlow: false,
    typingSparks: false,
    composerGlow: false,
    rafId: 0,
    running: false,
    paused: false,
    particles: [],
    sparks: [],
    ripples: [],
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    lastTs: 0,
    lastInteractionTs: 0,
    mouseX: -9999,
    mouseY: -9999,
    glowX: -9999,
    glowY: -9999,
    prevMouseX: -9999,
    prevMouseY: -9999,
    mouseActive: false,
    onResize: null,
    onVisibility: null,
    onMouseMove: null,
    onMouseLeave: null,
    onMouseDown: null,
    onKeyDown: null,
    spriteCache: Object.create(null)
};

const agyAuraState = {
    active: false,
    mode: 'off',
    el: null,
    targetCard: null,
    cachedRadius: '16px',
    focused: false,
    resizeObserver: null,
    onFocusIn: null,
    onFocusOut: null,
    onSync: null,
    onKeyDown: null,
    onPointerMove: null,
    typingTimer: 0,
    burstTimer: 0,
    syncRaf: 0,
    scanTimer: 0
};

const agySpecularState = {
    active: false,
    lastEl: null,
    rafId: 0,
    pendingX: 0,
    pendingY: 0,
    pendingTarget: null,
    onMove: null,
    onLeave: null
};

function isTopBrowserWindow() {
    try {
        return typeof window !== 'undefined' && window.self === window.top;
    } catch {
        return false;
    }
}

function prefersReducedMotion() {
    try {
        return !!(typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch {
        return false;
    }
}

function getAccentPalette(accentId) {
    return AGY_ACCENT_PALETTES[accentId] || AGY_ACCENT_PALETTES.blue;
}

function shiftHexRgb(hex, delta) {
    const clean = String(hex || '#12151f').replace(/^#/, '');
    if (clean.length !== 6) return hex;
    const n = parseInt(clean, 16);
    if (Number.isNaN(n)) return hex;
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const r = clamp(((n >> 16) & 255) + delta);
    const g = clamp(((n >> 8) & 255) + delta);
    const b = clamp((n & 255) + delta);
    const h2 = (v) => v.toString(16).padStart(2, '0');
    return `#${h2(r)}${h2(g)}${h2(b)}`;
}

function buildCustomThemePreset(cfgOverride) {
    const cfg = cfgOverride || (typeof getAgySettings === 'function' ? getAgySettings() : {});
    const bg = typeof cfg.customBg === 'string' && /^#[0-9a-f]{6}$/i.test(cfg.customBg) ? cfg.customBg : '#12151f';
    const surf = typeof cfg.customSurface === 'string' && /^#[0-9a-f]{6}$/i.test(cfg.customSurface) ? cfg.customSurface : '#1a1f2e';
    const acc = typeof cfg.customAccent === 'string' && /^#[0-9a-f]{6}$/i.test(cfg.customAccent) ? cfg.customAccent : '#38bdf8';
    const isLight = Boolean(cfg.customIsLight);
    const accRgb = hexToRgbCsv(acc, '56, 189, 248');
    const surfRgb = hexToRgbCsv(surf, '26, 31, 46');
    return {
        id: 'custom',
        label: 'Своя тема',
        labelEn: 'Custom Theme',
        hint: 'Конструктор',
        hintEn: 'Theme builder',
        isLight,
        bg,
        sidebar: shiftHexRgb(bg, isLight ? -8 : -6),
        sidebarSec: shiftHexRgb(surf, isLight ? -12 : 12),
        card: surf,
        secondary: shiftHexRgb(surf, isLight ? -8 : 10),
        surface: `rgba(${surfRgb}, 0.92)`,
        surfaceSolid: surf,
        border: `rgba(${accRgb}, ${isLight ? '0.24' : '0.22'})`,
        panelBg: `rgba(${surfRgb}, 0.96)`,
        text: isLight ? '#181c26' : '#edf2ff',
        textMuted: isLight ? '#556070' : '#94a3b8',
        primary: acc,
        primaryFg: isLight ? '#ffffff' : '#0b0e14',
        codeBg: shiftHexRgb(bg, isLight ? -10 : -5),
        lightFilter: isLight ? 'invert(0.93) hue-rotate(180deg) saturate(1.08) brightness(1.03) contrast(0.97)' : undefined,
        tint: `radial-gradient(ellipse 76% 52% at 50% -12%, rgba(${accRgb}, ${isLight ? '0.10' : '0.16'}), transparent 68%)`,
        preview: [bg, surf, acc]
    };
}

function getThemePreset(themeId, cfgOverride) {
    if (themeId === 'custom') return buildCustomThemePreset(cfgOverride);
    return AGY_THEME_PRESETS[themeId] || AGY_THEME_PRESETS.default;
}

function hexToRgbCsv(hex, fallback) {
    if (typeof hex !== 'string') return fallback;
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length !== 6) return fallback;
    const n = parseInt(clean, 16);
    if (Number.isNaN(n)) return fallback;
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

function resolveWallpaperPalette(accentId, themeId) {
    const base = getAccentPalette(accentId);
    const theme = getThemePreset(themeId);
    if (!theme || theme.id === 'default' || !Array.isArray(theme.preview)) return base;
    const p1 = theme.primary || theme.preview[1] || base.hex;
    const p2 = theme.preview[2] || base.prismB;
    const p3 = theme.preview[1] || base.prismC;
    return {
        id: `${base.id}-${theme.id}`,
        hex: p1,
        solid: p1,
        rgb: hexToRgbCsv(p1, base.rgb),
        glowRgb: hexToRgbCsv(p2, base.glowRgb),
        prismB: p2,
        prismC: p3
    };
}

function applyThemePresetBundle(themeId) {
    const preset = getThemePreset(themeId);
    const b = preset && preset.bundle ? preset.bundle : null;
    const patch = Object.assign({ theme: preset.id }, b || {});
    if (typeof updateAgySettings === 'function') {
        return updateAgySettings(patch, true);
    }
    return patch;
}

function isProtectedUiNode(el) {
    if (!el || !el.closest) return false;
    return !!el.closest('#antigravity-studio-panel, #antigravity-studio-switcher-wrap, #antigravity-studio-collector, #antigravity-studio-secret-banner, #antigravity-studio-pulse-edge, #antigravity-studio-token-meter, #antigravity-studio-privacy-pill, .monaco-editor, .xterm, .terminal-container');
}

function resolveComposerCard(startEl) {
    if (typeof document === 'undefined') return null;
    let seed = startEl;
    if (!seed || seed.nodeType !== 1 || isProtectedUiNode(seed)) {
        const candidates = document.querySelectorAll('textarea, [contenteditable="true"]');
        let bestSeed = null;
        let bestBottom = -1;
        for (let i = 0; i < candidates.length; i++) {
            const c = candidates[i];
            if (!c || isProtectedUiNode(c)) continue;
            if (typeof c.getBoundingClientRect === 'function') {
                const r = c.getBoundingClientRect();
                if (r.width >= 160 && r.height >= 16 && r.bottom > bestBottom) {
                    bestBottom = r.bottom;
                    bestSeed = c;
                }
            } else if (!bestSeed) {
                bestSeed = c;
            }
        }
        seed = bestSeed;
    }
    if (!seed || isProtectedUiNode(seed)) return null;

    const getCS = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
        ? window.getComputedStyle.bind(window)
        : null;

    let bestCard = null;
    let el = seed.parentElement;
    for (let depth = 0; depth < 7 && el && el !== document.body && el !== document.documentElement; depth++) {
        const tag = el.tagName;
        if (tag === 'MAIN' || tag === 'ASIDE' || tag === 'NAV' || tag === 'HEADER' || tag === 'BODY') break;
        const role = el.getAttribute && el.getAttribute('role');
        if (role === 'dialog' || role === 'menu' || role === 'listbox') break;

        let rect = null;
        if (typeof el.getBoundingClientRect === 'function') {
            rect = el.getBoundingClientRect();
            if (rect.width > 1360 || rect.height > 480) break;
        }

        let radiusPx = 0;
        let hasBorder = false;
        let hasBg = false;
        if (getCS) {
            try {
                const cs = getCS(el);
                if (cs) {
                    radiusPx = parseFloat(cs.borderTopLeftRadius || cs.borderRadius || '0') || 0;
                    const bw = parseFloat(cs.borderTopWidth || '0') || 0;
                    hasBorder = bw > 0 && cs.borderTopStyle !== 'none';
                    hasBg = Boolean(cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent');
                }
            } catch {}
        }
        const cls = typeof el.className === 'string' ? el.className : '';
        const hasRoundedCls = /\brounded-(?:lg|xl|2xl|3xl|\[[^\]]+\])\b/.test(cls);

        const fitsSize = !rect || (rect.width >= 240 && rect.height >= 44);
        if (fitsSize && (radiusPx >= 8 || hasRoundedCls || tag === 'FORM' || (hasBorder && hasBg))) {
            bestCard = el;
        }
        el = el.parentElement;
    }

    return bestCard || seed.parentElement || seed;
}

function isFxSettingsSidebarVisible() {
    if (typeof document === 'undefined' || !document.querySelector) return false;
    const sb = document.querySelector('[data-testid="settings-sidebar"]');
    if (!sb || sb.hidden) return false;
    if (sb.style && (sb.style.display === 'none' || sb.style.visibility === 'hidden')) return false;
    if (typeof sb.getBoundingClientRect === 'function') {
        const br = document.body && document.body.getBoundingClientRect ? document.body.getBoundingClientRect() : null;
        if (br && br.width > 0) {
            const r = sb.getBoundingClientRect();
            if (!r || r.width <= 0 || r.height <= 0) return false;
        }
    }
    return true;
}

function syncComposerAuraRect() {
    agyAuraState.syncRaf = 0;
    if (!agyAuraState.active || !agyAuraState.el) return;

    if (isFxSettingsSidebarVisible()) {
        agyAuraState.el.setAttribute('data-visible', '0');
        return;
    }

    const card = agyAuraState.targetCard;
    if (!card || (typeof document !== 'undefined' && document.body && card.isConnected === false)) {
        agyAuraState.targetCard = resolveComposerCard(null);
    }

    const activeCard = agyAuraState.targetCard;
    if (!activeCard || typeof activeCard.getBoundingClientRect !== 'function') {
        agyAuraState.el.setAttribute('data-visible', '0');
        return;
    }

    const rect = activeCard.getBoundingClientRect();
    if (rect.width < 180 || rect.height < 36 || rect.bottom < 0 || rect.top > (window.innerHeight || 1200)) {
        agyAuraState.el.setAttribute('data-visible', '0');
        return;
    }

    const aura = agyAuraState.el;
    aura.style.left = `${Math.round(rect.left)}px`;
    aura.style.top = `${Math.round(rect.top)}px`;
    aura.style.width = `${Math.round(rect.width)}px`;
    aura.style.height = `${Math.round(rect.height)}px`;
    if (typeof aura.style.setProperty === 'function') {
        aura.style.setProperty('--agy-aura-radius', agyAuraState.cachedRadius || '16px');
    }
    aura.setAttribute('data-fx-mode', agyAuraState.mode || 'prism-spin');
    aura.setAttribute('data-visible', '1');
    aura.setAttribute('data-focused', agyAuraState.focused ? '1' : '0');
}

function scheduleComposerAuraSync() {
    if (!agyAuraState.active) return;
    if (typeof requestAnimationFrame === 'function') {
        if (!agyAuraState.syncRaf) {
            agyAuraState.syncRaf = requestAnimationFrame(syncComposerAuraRect);
        }
    } else {
        syncComposerAuraRect();
    }
}

function updateCachedAuraRadius(card) {
    let radius = '16px';
    if (card && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        try {
            const cs = window.getComputedStyle(card);
            const rPx = parseFloat(cs.borderTopLeftRadius || cs.borderRadius || '0') || 0;
            if (rPx >= 6) radius = `${Math.round(rPx)}px`;
        } catch {}
    }
    agyAuraState.cachedRadius = radius;
}

function attachComposerObserver(card) {
    if (agyAuraState.resizeObserver) {
        try { agyAuraState.resizeObserver.disconnect(); } catch {}
        agyAuraState.resizeObserver = null;
    }
    updateCachedAuraRadius(card);
    if (card && typeof ResizeObserver === 'function') {
        try {
            agyAuraState.resizeObserver = new ResizeObserver(() => {
                updateCachedAuraRadius(card);
                scheduleComposerAuraSync();
            });
            agyAuraState.resizeObserver.observe(card);
        } catch {}
    }
}

function destroyComposerAura() {
    agyAuraState.active = false;
    agyAuraState.mode = 'off';
    agyAuraState.focused = false;
    agyAuraState.targetCard = null;
    if (agyAuraState.syncRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(agyAuraState.syncRaf);
    }
    agyAuraState.syncRaf = 0;
    if (agyAuraState.typingTimer) {
        clearTimeout(agyAuraState.typingTimer);
        agyAuraState.typingTimer = 0;
    }
    if (agyAuraState.burstTimer) {
        clearTimeout(agyAuraState.burstTimer);
        agyAuraState.burstTimer = 0;
    }
    if (agyAuraState.scanTimer) {
        clearInterval(agyAuraState.scanTimer);
        agyAuraState.scanTimer = 0;
    }
    if (agyAuraState.resizeObserver) {
        try { agyAuraState.resizeObserver.disconnect(); } catch {}
        agyAuraState.resizeObserver = null;
    }
    if (typeof document !== 'undefined') {
        if (agyAuraState.onFocusIn) document.removeEventListener('focusin', agyAuraState.onFocusIn, true);
        if (agyAuraState.onFocusOut) document.removeEventListener('focusout', agyAuraState.onFocusOut, true);
        if (agyAuraState.onKeyDown) document.removeEventListener('keydown', agyAuraState.onKeyDown, true);
        const existing = document.getElementById('antigravity-studio-composer-aura');
        if (existing) existing.remove();
    }
    if (typeof window !== 'undefined') {
        if (agyAuraState.onSync) {
            window.removeEventListener('resize', agyAuraState.onSync);
            window.removeEventListener('scroll', agyAuraState.onSync, true);
        }
        if (agyAuraState.onPointerMove) {
            window.removeEventListener('pointermove', agyAuraState.onPointerMove);
        }
    }
    agyAuraState.onFocusIn = null;
    agyAuraState.onFocusOut = null;
    agyAuraState.onSync = null;
    agyAuraState.onKeyDown = null;
    agyAuraState.onPointerMove = null;
    agyAuraState.el = null;
}

function mountComposerAura(fxModeOrBool) {
    if (typeof document === 'undefined' || !document.body) return;
    const mode = typeof fxModeOrBool === 'string'
        ? fxModeOrBool
        : (fxModeOrBool ? 'prism-spin' : 'off');
    if (!isTopBrowserWindow() || !mode || mode === 'off') {
        destroyComposerAura();
        return;
    }

    if (agyAuraState.active && agyAuraState.el && document.getElementById('antigravity-studio-composer-aura')) {
        agyAuraState.mode = mode;
        agyAuraState.el.setAttribute('data-fx-mode', mode);
        scheduleComposerAuraSync();
        return;
    }

    destroyComposerAura();
    agyAuraState.active = true;
    agyAuraState.mode = mode;

    const aura = document.createElement('div');
    aura.id = 'antigravity-studio-composer-aura';
    aura.setAttribute('aria-hidden', 'true');
    aura.setAttribute('data-fx-mode', mode);
    aura.setAttribute('data-visible', '0');
    aura.setAttribute('data-focused', '0');
    aura.setAttribute('data-typing', '0');

    const glow = document.createElement('div');
    glow.className = 'agy-aura-glow';
    const glowInner = document.createElement('div');
    glowInner.className = 'agy-aura-glow-inner';
    glow.appendChild(glowInner);
    const ring = document.createElement('div');
    ring.className = 'agy-aura-ring';
    const corners = document.createElement('div');
    corners.className = 'agy-aura-corners';
    const burst = document.createElement('div');
    burst.className = 'agy-aura-burst';
    aura.appendChild(glow);
    aura.appendChild(ring);
    aura.appendChild(corners);
    aura.appendChild(burst);
    document.body.appendChild(aura);
    agyAuraState.el = aura;

    const isChatInput = (el) => {
        if (!el || el.nodeType !== 1 || isProtectedUiNode(el)) return false;
        if (el.closest && el.closest('[data-agy-native-settings="1"], [data-testid="settings-sidebar"]')) return false;
        if (el.tagName === 'TEXTAREA') return true;
        if (el.isContentEditable || (el.getAttribute && el.getAttribute('contenteditable') === 'true')) return true;
        return false;
    };

    agyAuraState.onFocusIn = (ev) => {
        const t = ev && ev.target;
        if (!isChatInput(t)) return;
        const card = resolveComposerCard(t);
        if (card) {
            agyAuraState.targetCard = card;
            attachComposerObserver(card);
        }
        agyAuraState.focused = true;
        scheduleComposerAuraSync();
    };
    agyAuraState.onFocusOut = () => {
        setTimeout(() => {
            if (!agyAuraState.active) return;
            const activeEl = document.activeElement;
            agyAuraState.focused = isChatInput(activeEl);
            scheduleComposerAuraSync();
        }, 30);
    };
    agyAuraState.onSync = () => scheduleComposerAuraSync();
    agyAuraState.onKeyDown = (ev) => {
        if (!ev || !agyAuraState.active || !agyAuraState.el) return;
        if (!isChatInput(ev.target)) return;
        if (ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.altKey) {
            agyAuraState.el.setAttribute('data-send-burst', '0');
            if (agyAuraState.burstTimer) clearTimeout(agyAuraState.burstTimer);
            const trigger = () => {
                if (!agyAuraState.el) return;
                agyAuraState.el.setAttribute('data-send-burst', '1');
                agyAuraState.burstTimer = setTimeout(() => {
                    agyAuraState.burstTimer = 0;
                    if (agyAuraState.el) agyAuraState.el.setAttribute('data-send-burst', '0');
                }, 560);
                if (agyAuraState.burstTimer && typeof agyAuraState.burstTimer.unref === 'function') agyAuraState.burstTimer.unref();
            };
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(trigger);
            else trigger();
            return;
        }
        if (typeof ev.key === 'string' && ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
            agyAuraState.el.setAttribute('data-typing', '1');
            if (agyAuraState.typingTimer) clearTimeout(agyAuraState.typingTimer);
            agyAuraState.typingTimer = setTimeout(() => {
                agyAuraState.typingTimer = 0;
                if (agyAuraState.el) agyAuraState.el.setAttribute('data-typing', '0');
            }, 420);
            if (agyAuraState.typingTimer && typeof agyAuraState.typingTimer.unref === 'function') agyAuraState.typingTimer.unref();
        }
    };
    agyAuraState.onPointerMove = (ev) => {
        if (!ev || !agyAuraState.active || !agyAuraState.el || agyAuraState.mode !== 'liquid-refract') return;
        const card = agyAuraState.targetCard;
        if (!card || typeof card.getBoundingClientRect !== 'function') return;
        const r = card.getBoundingClientRect();
        if (!r || r.width <= 0) return;
        const rx = Math.round(ev.clientX - r.left);
        const ry = Math.round(ev.clientY - r.top);
        if (agyAuraState.el.style && typeof agyAuraState.el.style.setProperty === 'function') {
            agyAuraState.el.style.setProperty('--agy-cx', `${rx}px`);
            agyAuraState.el.style.setProperty('--agy-cy', `${ry}px`);
        }
    };

    document.addEventListener('focusin', agyAuraState.onFocusIn, true);
    document.addEventListener('focusout', agyAuraState.onFocusOut, true);
    document.addEventListener('keydown', agyAuraState.onKeyDown, true);
    if (typeof window !== 'undefined') {
        window.addEventListener('resize', agyAuraState.onSync, { passive: true });
        window.addEventListener('scroll', agyAuraState.onSync, true);
        window.addEventListener('pointermove', agyAuraState.onPointerMove, { passive: true });
    }

    const initialTarget = isChatInput(document.activeElement) ? document.activeElement : null;
    agyAuraState.focused = Boolean(initialTarget);
    agyAuraState.targetCard = resolveComposerCard(initialTarget);
    attachComposerObserver(agyAuraState.targetCard);
    syncComposerAuraRect();

    // Gentle periodic re-check in case SPA navigates to a new chat screen
    agyAuraState.scanTimer = setInterval(() => {
        if (!agyAuraState.active || (typeof document !== 'undefined' && document.hidden)) return;
        const activeEl = document.activeElement;
        const activeChat = isChatInput(activeEl) ? activeEl : null;
        if (!agyAuraState.targetCard || agyAuraState.targetCard.isConnected === false || (activeChat && !agyAuraState.targetCard.contains(activeChat))) {
            const fresh = resolveComposerCard(activeChat);
            if (fresh && fresh !== agyAuraState.targetCard) {
                agyAuraState.targetCard = fresh;
                attachComposerObserver(fresh);
            }
            syncComposerAuraRect();
        }
    }, 1200);
    if (agyAuraState.scanTimer && typeof agyAuraState.scanTimer.unref === 'function') {
        agyAuraState.scanTimer.unref();
    }
}

function buildVisualThemeCss(cfg) {
    const theme = getThemePreset(cfg.theme, cfg);
    const accent = getAccentPalette(cfg.accent);
    const hasCustomTheme = theme.id !== 'default';
    const hasCustomAccent = accent.id !== 'blue';
    const hasWallpaper = Boolean(cfg.wallpaper && cfg.wallpaper !== 'none');
    const hasAurora = cfg.ambientFx === 'aurora';
    const composerFxMode = (cfg.composerFx && cfg.composerFx !== 'off')
        ? cfg.composerFx
        : (cfg.composerGlow ? 'prism-spin' : 'off');
    const hasComposerGlow = composerFxMode !== 'off';
    const hasLiquidGlass = Boolean(theme.isGlass);
    const hasSpecular = Boolean(cfg.specularGlass) || hasLiquidGlass;
    const crtMode = cfg.crtBloom === 'neon-bloom' || cfg.crtBloom === 'crt-retro' ? cfg.crtBloom : 'off';
    const hasFilmGrain = Boolean(cfg.filmGrain);
    const intensityCfg = AGY_FX_INTENSITY_CONFIG[cfg.ambientIntensity] || AGY_FX_INTENSITY_CONFIG.medium;

    if (!hasCustomTheme && !hasCustomAccent && !hasWallpaper && !hasAurora && !hasComposerGlow && !hasSpecular && crtMode === 'off' && !hasFilmGrain) {
        return '';
    }

    const isLight = Boolean(theme.isLight);
    const parts = [
        `:root {
    color-scheme: ${isLight ? 'light' : 'dark'};
    --agy-accent: ${isLight ? accent.solid : accent.hex};
    --agy-accent-solid: ${accent.solid};
    --agy-accent-rgb: ${accent.rgb};
    --agy-accent-glow-rgb: ${accent.glowRgb};
    --agy-prism-b: ${accent.prismB};
    --agy-prism-c: ${accent.prismC};
    --agy-panel-bg: ${theme.panelBg};
    --agy-panel-border: ${hasCustomTheme ? theme.border : `rgba(${accent.rgb}, 0.28)`};
    --agy-text: ${isLight ? (theme.text || '#141923') : '#e8eaed'};
    --agy-text-muted: ${isLight ? (theme.textMuted || '#475569') : '#9aa0a6'};
}`
    ];

    if (hasCustomTheme) {
        const tBg = theme.bg;
        const tSidebar = theme.sidebar || theme.surface;
        const tSidebarSec = theme.sidebarSec || theme.surfaceSolid;
        const tCard = theme.card || theme.surfaceSolid;
        const tSec = theme.secondary || theme.surfaceSolid;
        const tText = theme.text || '#e8eaed';
        const tMuted = theme.textMuted || '#9aa0a6';
        const tPrim = theme.primary || accent.hex;
        const tPrimFg = theme.primaryFg || '#0b0e14';
        const syn = theme.syntax || null;

        parts.push(`
${!isLight ? `/* Full native Antigravity 2.x Tailwind/shadcn design token overrides (beats inline :root theme seeds) */
:root,
:root.dark,
html[data-agy-theme],
html[data-agy-theme] body,
html[data-agy-theme] .dark,
html[data-agy-theme] [data-theme] {
    --background: ${tBg} !important;
    --color-background: ${tBg} !important;
    --foreground: ${tText} !important;
    --color-foreground: ${tText} !important;
    --card: ${tCard} !important;
    --color-card: ${tCard} !important;
    --card-foreground: ${tText} !important;
    --color-card-foreground: ${tText} !important;
    --popover: ${theme.panelBg} !important;
    --color-popover: ${theme.panelBg} !important;
    --popover-foreground: ${tText} !important;
    --color-popover-foreground: ${tText} !important;
    --primary: ${tPrim} !important;
    --color-primary: ${tPrim} !important;
    --primary-foreground: ${tPrimFg} !important;
    --color-primary-foreground: ${tPrimFg} !important;
    --secondary: ${tSec} !important;
    --color-secondary: ${tSec} !important;
    --secondary-foreground: ${tText} !important;
    --color-secondary-foreground: ${tText} !important;
    --muted: ${tSec} !important;
    --color-muted: ${tSec} !important;
    --muted-foreground: ${tMuted} !important;
    --color-muted-foreground: ${tMuted} !important;
    --accent: ${tSidebarSec} !important;
    --color-accent: ${tSidebarSec} !important;
    --accent-foreground: ${tText} !important;
    --color-accent-foreground: ${tText} !important;
    --border: ${theme.border} !important;
    --color-border: ${theme.border} !important;
    --card-border: ${theme.border} !important;
    --color-card-border: ${theme.border} !important;
    --input: ${theme.border} !important;
    --color-input: ${theme.border} !important;
    --ring: ${tPrim} !important;
    --color-ring: ${tPrim} !important;
    --sidebar: ${tSidebar} !important;
    --color-sidebar: ${tSidebar} !important;
    --sidebar-background: ${tSidebar} !important;
    --color-sidebar-background: ${tSidebar} !important;
    --sidebar-foreground: ${tText} !important;
    --color-sidebar-foreground: ${tText} !important;
    --sidebar-secondary: ${tSidebarSec} !important;
    --color-sidebar-secondary: ${tSidebarSec} !important;
    --sidebar-accent: ${tSidebarSec} !important;
    --color-sidebar-accent: ${tSidebarSec} !important;
    --sidebar-accent-foreground: ${tText} !important;
    --color-sidebar-accent-foreground: ${tText} !important;
    --sidebar-border: ${theme.border} !important;
    --color-sidebar-border: ${theme.border} !important;
    --surface: ${tCard} !important;
    --color-surface: ${tCard} !important;
    --surface-secondary: ${tSec} !important;
    --color-surface-secondary: ${tSec} !important;
    --link: ${tPrim} !important;
    --code-foreground: ${tPrim} !important;
}` : ''}
${theme.fontUi && (!cfg.uiFont || cfg.uiFont === 'default') ? `
body, button, input, textarea, [data-testid="agent-response"], [data-testid="user-message-content"], .prose {
    font-family: ${theme.fontUi};
}` : ''}${theme.fontHead && (!cfg.uiFont || cfg.uiFont === 'default') ? `
h1, h2, h3, .agy-ns-section-title {
    font-family: ${theme.fontHead};
}` : ''}${theme.fontCode && (!cfg.codeFont || cfg.codeFont === 'default') ? `
code, pre, .code-block {
    font-family: ${theme.fontCode};
}` : ''}
html, body {
    background-color: ${tBg} !important;
    background-image: ${theme.tint} !important;
    color: ${tText} !important;
}
${!isLight ? `aside,
[data-testid="sidebar"],
[data-testid="settings-sidebar"],
[role="dialog"]:not(#antigravity-studio-panel),
[role="menu"],
[role="listbox"] {
    background-color: ${tSidebar} !important;
    ${(hasLiquidGlass || theme.id === 'obsidian-glass') ? `backdrop-filter: blur(${hasLiquidGlass ? '22px' : '14px'}) saturate(${hasLiquidGlass ? '185%' : '135%'});` : 'backdrop-filter: none;'}
    border-color: ${theme.border} !important;
}
/* Never paint a solid rectangular box behind header breadcrumb <nav> chat titles */
header nav,
nav[aria-label*="breadcrumb" i] {
    background-color: transparent !important;
    backdrop-filter: none !important;
    border-color: transparent !important;
}
main,
[data-testid="conversation-view"],
[data-bubble-side="user"] {
    background-color: transparent !important;
    border-color: transparent !important;
}
.agy-card,
.agy-ns-card,
[class*="rounded-"]:has(> [data-testid="user-message-content"]) {
    background-color: ${tCard} !important;
    border-color: ${theme.border} !important;
}
/* Keep inner user-message text node transparent so only the native rounded bubble is themed */
[data-testid="user-message-content"] {
    background-color: transparent !important;
    border: none !important;
}
/* Theme native compact segmented pill switches (explicitly tagged by native-settings — never grid card radiogroups) */
[data-agy-themed-seg="1"] {
    background-color: ${tSidebar} !important;
    border-color: ${theme.border} !important;
    box-shadow: inset 0 0 0 1px ${theme.border} !important;
}
[data-agy-themed-seg-active="1"] {
    background-color: ${tSec} !important;
    color: ${tText} !important;
    border-color: ${theme.border} !important;
    box-shadow: inset 0 0 0 1px ${theme.border} !important;
}
/* Never draw a square outer border on bare <pre> wrappers around Antigravity's native rounded code cards */
pre {
    border: none !important;
    background-color: transparent !important;
}${syn ? `
pre .token.keyword, pre .token.tag, pre .token.selector { color: ${syn.kw} !important; }
pre .token.string, pre .token.attr-value, pre .token.inserted { color: ${syn.str} !important; }
pre .token.function, pre .token.class-name, pre .token.attr-name { color: ${syn.fn} !important; }
pre .token.number, pre .token.boolean, pre .token.constant { color: ${syn.num} !important; }
pre .token.comment, pre .token.prolog { color: ${syn.cmt} !important; }` : ''}` : ''}
::selection {
    background: rgba(${accent.rgb}, ${isLight ? '0.26' : '0.30'});
}
::-webkit-scrollbar-thumb {
    background: rgba(${accent.rgb}, ${isLight ? '0.36' : '0.24'});
    border-radius: 999px;
}
::-webkit-scrollbar-thumb:hover {
    background: rgba(${accent.rgb}, ${isLight ? '0.56' : '0.44'});
}
${isLight ? `
/* Full-app optical light-surface conversion scoped to Antigravity's dark React shell & portals.
   Excludes all Antigravity Studio overlays (#antigravity-studio-*) so they render natively in crisp light mode. */
body > :not([id^="antigravity-studio-"]):not(script):not(style):not(link):not(template) {
    filter: ${theme.lightFilter || 'invert(0.93) hue-rotate(180deg)'};
}
/* Counter-invert raster media, videos, webviews, sandboxed preview iframes & injected banners so true colors stay intact */
body > :not([id^="antigravity-studio-"]) img,
body > :not([id^="antigravity-studio-"]) video,
body > :not([id^="antigravity-studio-"]) picture,
body > :not([id^="antigravity-studio-"]) iframe,
body > :not([id^="antigravity-studio-"]) webview,
body > :not([id^="antigravity-studio-"]) [data-agy-no-invert="1"],
body > :not([id^="antigravity-studio-"]) .agy-studio-shield-bar,
body > :not([id^="antigravity-studio-"]) .agy-studio-preview-card {
    filter: invert(1) hue-rotate(180deg);
}
body > :not([id^="antigravity-studio-"]) picture img,
body > :not([id^="antigravity-studio-"]) [data-agy-no-invert="1"] img,
body > :not([id^="antigravity-studio-"]) [data-agy-no-invert="1"] video,
body > :not([id^="antigravity-studio-"]) .agy-studio-shield-bar img,
body > :not([id^="antigravity-studio-"]) .agy-studio-preview-card iframe,
body > :not([id^="antigravity-studio-"]) .agy-studio-preview-card img {
    filter: none;
}
textarea, input, [contenteditable="true"] {
    caret-color: ${accent.solid};
}
#antigravity-studio-panel,
#antigravity-studio-switcher-wrap,
#antigravity-studio-stats-pill,
#antigravity-studio-stats-pop,
#antigravity-studio-bm-drawer,
#antigravity-studio-bm-fab,
#antigravity-studio-chips-pop,
#antigravity-studio-search-bar,
#antigravity-studio-live-tr-pop,
#antigravity-studio-minimap-tip,
#antigravity-studio-token-meter,
#antigravity-studio-privacy-pill {
    color: ${theme.text || '#141923'} !important;
    background: ${theme.panelBg} !important;
    border-color: ${theme.border} !important;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.13), 0 0 0 1px ${theme.border} !important;
}
#antigravity-studio-chips-bar .agy-qc-btn,
#antigravity-studio-chips-bar .agy-qc-more {
    color: ${theme.text || '#141923'} !important;
    background: ${theme.panelBg} !important;
    border-color: ${theme.border} !important;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08) !important;
}
#antigravity-studio-chips-bar .agy-qc-btn:hover,
#antigravity-studio-chips-bar .agy-qc-more:hover {
    background: ${theme.surfaceSolid} !important;
    border-color: ${accent.solid} !important;
}
#antigravity-studio-secret-banner {
    background: rgba(254, 242, 242, 0.96) !important;
    color: #7f1d1d !important;
    border-color: rgba(220, 38, 38, 0.36) !important;
    box-shadow: 0 12px 30px rgba(127, 29, 29, 0.14) !important;
}
#antigravity-studio-secret-banner .agy-sec-title {
    color: #991b1b !important;
}
#antigravity-studio-secret-banner .agy-sec-list {
    color: #7f1d1d !important;
}
#antigravity-studio-secret-banner button:not(.agy-sec-redact) {
    color: #7f1d1d !important;
    background: rgba(127, 29, 29, 0.08) !important;
    border-color: rgba(185, 28, 28, 0.34) !important;
}
#antigravity-studio-secret-banner button.agy-sec-redact {
    color: #ffffff !important;
    background: #dc2626 !important;
    border-color: #b91c1c !important;
}
#antigravity-studio-switcher,
#antigravity-studio-gear,
#antigravity-studio-panel .agy-p-title,
#antigravity-studio-panel .agy-p-lbl,
#antigravity-studio-panel .agy-p-card-name,
#antigravity-studio-panel .agy-p-io-btn,
#antigravity-studio-stats-pop .agy-st-head,
#antigravity-studio-stats-pop .agy-st-val,
#antigravity-studio-chips-pop .agy-qcp-head,
#antigravity-studio-chips-pop .agy-qcp-tab[data-active="1"],
#antigravity-studio-chips-pop .agy-qcp-item-btn,
#antigravity-studio-chips-pop input,
#antigravity-studio-chips-pop textarea,
#antigravity-studio-bm-drawer .agy-bm-head,
#antigravity-studio-bm-drawer .agy-bm-go,
#antigravity-studio-live-tr-pop .agy-lt-head {
    color: ${theme.text || '#141923'} !important;
}
#antigravity-studio-panel .agy-p-hint,
#antigravity-studio-panel .agy-p-card-hint,
#antigravity-studio-panel .agy-p-tab:not([aria-selected="true"]),
#antigravity-studio-panel .agy-p-close,
#antigravity-studio-stats-pop .agy-st-lbl,
#antigravity-studio-stats-pop .agy-st-sec,
#antigravity-studio-stats-pop .agy-st-foot,
#antigravity-studio-chips-pop .agy-qcp-tab:not([data-active="1"]),
#antigravity-studio-chips-pop .agy-qcp-close,
#antigravity-studio-chips-pop .agy-qcp-secondary,
#antigravity-studio-bm-drawer .agy-bm-empty,
#antigravity-studio-live-tr-pop .agy-lt-orig,
#antigravity-studio-search-bar .agy-rs-hint {
    color: ${theme.textMuted || '#475569'} !important;
}
#antigravity-studio-panel .agy-p-theme-card,
#antigravity-studio-panel .agy-p-fx-card,
#antigravity-studio-panel .agy-p-seg button:not([data-active="1"]),
#antigravity-studio-panel .agy-p-io-btn,
#antigravity-studio-panel .agy-p-select,
#antigravity-studio-panel .agy-p-input,
#antigravity-studio-panel .agy-p-textarea,
#antigravity-studio-panel .agy-p-details,
#antigravity-studio-stats-pop .agy-st-card,
#antigravity-studio-chips-pop .agy-qcp-item,
#antigravity-studio-chips-pop input,
#antigravity-studio-chips-pop textarea,
#antigravity-studio-bm-drawer .agy-bm-row,
#antigravity-studio-live-tr-pop .agy-lt-orig {
    background: rgba(15, 23, 42, 0.045) !important;
    border-color: ${theme.border} !important;
}
#antigravity-studio-bm-drawer .agy-bm-head,
#antigravity-studio-stats-pop .agy-st-foot,
#antigravity-studio-chips-pop .agy-qcp-secondary {
    border-color: ${theme.border} !important;
}
#antigravity-studio-bm-drawer .agy-bm-mini-btn,
#antigravity-studio-live-tr-pop .agy-lt-btn,
#antigravity-studio-search-bar .agy-rs-chip,
#antigravity-studio-stats-pop .agy-st-refresh {
    color: ${theme.text || '#141923'} !important;
    background: rgba(15, 23, 42, 0.055) !important;
    border-color: ${theme.border} !important;
}
#antigravity-studio-search-bar .agy-rs-chip[data-primary="1"],
#antigravity-studio-live-tr-pop .agy-lt-btn.primary,
#antigravity-studio-chips-pop .agy-qcp-primary {
    color: #0f172a !important;
    background: rgba(${accent.rgb}, 0.20) !important;
    border-color: rgba(${accent.rgb}, 0.58) !important;
}
#antigravity-studio-live-tr-pop .agy-lt-input {
    color: ${theme.text || '#141923'} !important;
    background: #ffffff !important;
    border-color: rgba(${accent.rgb}, 0.52) !important;
}
#antigravity-studio-token-meter[data-tier="heavy"] {
    color: #92400e !important;
    border-color: rgba(217, 119, 6, 0.52) !important;
}
#antigravity-studio-token-meter[data-tier="huge"] {
    color: #9f1239 !important;
    border-color: rgba(225, 29, 72, 0.55) !important;
}
#antigravity-studio-token-meter .agy-tm-trim,
#antigravity-studio-stats-pop .agy-st-badge {
    color: #065f46 !important;
    background: rgba(16, 185, 129, 0.16) !important;
    border-color: rgba(5, 150, 105, 0.45) !important;
}
#antigravity-studio-panel .agy-p-upd-btn {
    color: #064e3b !important;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(${accent.rgb}, 0.22)) !important;
    border-color: rgba(5, 150, 105, 0.52) !important;
}
#antigravity-studio-panel .agy-p-tabs {
    border-bottom-color: ${theme.border} !important;
}
#antigravity-studio-panel .agy-p-switch:not([aria-checked="true"]) {
    background: rgba(15, 23, 42, 0.18) !important;
    border-color: ${theme.border} !important;
}
#antigravity-studio-fx-layer {
    mix-blend-mode: multiply !important;
    filter: invert(1) hue-rotate(180deg);
    opacity: 0.72;
}
` : ''}
@media (forced-colors: active) {
    body > :not([id^="antigravity-studio-"]),
    body > :not([id^="antigravity-studio-"]) img,
    body > :not([id^="antigravity-studio-"]) video,
    body > :not([id^="antigravity-studio-"]) picture,
    body > :not([id^="antigravity-studio-"]) iframe,
    body > :not([id^="antigravity-studio-"]) webview,
    #antigravity-studio-fx-layer,
    #antigravity-studio-wallpaper-layer .agy-wp-media {
        filter: none !important;
    }
    aside, nav, [role="dialog"], [role="menu"], [role="listbox"] {
        backdrop-filter: none;
    }
}`);
    } else if (hasCustomAccent) {
        parts.push(`
::selection {
    background: rgba(${accent.rgb}, 0.28);
}`);
    }

    if (hasComposerGlow) {
        const cPal = resolveWallpaperPalette(cfg.accent, theme.id);
        parts.push(`
@property --agy-prism-angle {
    syntax: '<angle>';
    initial-value: 0deg;
    inherits: false;
}
#antigravity-studio-composer-aura {
    position: fixed;
    pointer-events: none;
    z-index: 2147482905;
    border-radius: var(--agy-aura-radius, 16px);
    opacity: 0;
    transition: opacity 0.25s ease;
}
#antigravity-studio-composer-aura[data-visible="1"] {
    opacity: 0.62;
}
#antigravity-studio-composer-aura[data-visible="1"][data-focused="1"] {
    opacity: 1;
}
#antigravity-studio-composer-aura .agy-aura-glow {
    position: absolute;
    inset: -16px;
    padding: 16px;
    border-radius: calc(var(--agy-aura-radius, 16px) + 16px);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
}
#antigravity-studio-composer-aura .agy-aura-glow-inner {
    position: absolute;
    inset: 13px;
    border-radius: calc(var(--agy-aura-radius, 16px) + 3px);
    background: conic-gradient(
        from var(--agy-prism-angle),
        transparent 0deg,
        rgba(${cPal.rgb}, 0.72) 55deg,
        ${cPal.prismB} 115deg,
        transparent 185deg,
        ${cPal.prismC} 245deg,
        rgba(${cPal.rgb}, 0.62) 310deg,
        transparent 360deg
    );
    filter: blur(11px);
    opacity: 0.42;
    transition: opacity 0.24s ease, filter 0.24s ease;
}
#antigravity-studio-composer-aura[data-focused="1"] .agy-aura-glow-inner {
    opacity: 0.78;
}
#antigravity-studio-composer-aura[data-typing="1"] .agy-aura-glow-inner {
    opacity: 0.96;
    filter: blur(14px);
}
#antigravity-studio-composer-aura .agy-aura-ring {
    position: absolute;
    inset: -1px;
    padding: 1.5px;
    border-radius: inherit;
    background: conic-gradient(
        from var(--agy-prism-angle),
        rgba(${cPal.rgb}, 0.16) 0deg,
        ${cPal.hex} 50deg,
        ${cPal.prismB} 110deg,
        rgba(${cPal.rgb}, 0.14) 175deg,
        ${cPal.prismC} 255deg,
        ${cPal.hex} 320deg,
        rgba(${cPal.rgb}, 0.16) 360deg
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    opacity: 0.80;
    transition: opacity 0.22s ease;
}
#antigravity-studio-composer-aura[data-focused="1"] .agy-aura-ring {
    opacity: 1;
}
/* Mode 2: Liquid Refract (pointer-reactive crystal lens border + cyan/violet dispersion) */
#antigravity-studio-composer-aura[data-fx-mode="liquid-refract"] .agy-aura-ring {
    padding: 1.5px;
    background:
        radial-gradient(240px circle at var(--agy-cx, 50%) var(--agy-cy, 0%), rgba(255, 255, 255, 0.92), rgba(${cPal.glowRgb}, 0.58) 38%, transparent 72%),
        linear-gradient(125deg, rgba(103, 232, 249, 0.52), rgba(255, 255, 255, 0.14) 48%, rgba(196, 181, 253, 0.52));
    animation: none !important;
}
#antigravity-studio-composer-aura[data-fx-mode="liquid-refract"] .agy-aura-glow-inner {
    background: radial-gradient(260px circle at var(--agy-cx, 50%) var(--agy-cy, 0%), rgba(${cPal.glowRgb}, 0.72), rgba(${cPal.rgb}, 0.24) 55%, transparent 80%);
    animation: none !important;
}
/* Mode 3: Cyber Scan (high-speed orbital laser comet + glowing HUD corner L-brackets) */
#antigravity-studio-composer-aura[data-fx-mode="cyber-scan"] .agy-aura-ring {
    padding: 1.8px;
    background: conic-gradient(
        from var(--agy-prism-angle),
        transparent 0deg,
        transparent 285deg,
        rgba(${cPal.rgb}, 0.55) 325deg,
        #ffffff 352deg,
        ${cPal.prismB} 360deg
    );
}
#antigravity-studio-composer-aura .agy-aura-corners {
    display: none;
    position: absolute;
    inset: -3px;
    border-radius: inherit;
    pointer-events: none;
}
#antigravity-studio-composer-aura[data-fx-mode="cyber-scan"] .agy-aura-corners {
    display: block;
    background:
        linear-gradient(to right, ${cPal.hex} 12px, transparent 12px) 0 0 / 16px 2px no-repeat,
        linear-gradient(to bottom, ${cPal.hex} 12px, transparent 12px) 0 0 / 2px 16px no-repeat,
        linear-gradient(to left, ${cPal.prismB} 12px, transparent 12px) 100% 0 / 16px 2px no-repeat,
        linear-gradient(to bottom, ${cPal.prismB} 12px, transparent 12px) 100% 0 / 2px 16px no-repeat,
        linear-gradient(to right, ${cPal.prismB} 12px, transparent 12px) 0 100% / 16px 2px no-repeat,
        linear-gradient(to top, ${cPal.prismB} 12px, transparent 12px) 0 100% / 2px 16px no-repeat,
        linear-gradient(to left, ${cPal.hex} 12px, transparent 12px) 100% 100% / 16px 2px no-repeat,
        linear-gradient(to top, ${cPal.hex} 12px, transparent 12px) 100% 100% / 2px 16px no-repeat;
    opacity: 0.55;
    transition: opacity 0.2s ease, filter 0.2s ease;
}
#antigravity-studio-composer-aura[data-fx-mode="cyber-scan"][data-focused="1"] .agy-aura-corners {
    opacity: 1;
    filter: drop-shadow(0 0 6px rgba(${cPal.rgb}, 0.8));
}
/* Mode 4: Ember Trace (warm molten gold/amber dual opposing light arcs) */
#antigravity-studio-composer-aura[data-fx-mode="ember-trace"] .agy-aura-ring {
    background: conic-gradient(
        from var(--agy-prism-angle),
        transparent 0deg,
        rgba(251, 191, 36, 0.85) 36deg,
        #fff7ed 54deg,
        rgba(251, 113, 133, 0.45) 76deg,
        transparent 110deg,
        transparent 180deg,
        rgba(251, 191, 36, 0.78) 216deg,
        #fde68a 236deg,
        transparent 285deg
    );
}
#antigravity-studio-composer-aura[data-fx-mode="ember-trace"] .agy-aura-glow-inner {
    background: radial-gradient(ellipse 80% 55% at 50% 100%, rgba(251, 191, 36, 0.65), rgba(245, 158, 11, 0.22) 55%, transparent 80%);
    animation: none !important;
}
/* Mode 5: Soft Breathe (calm meditative halo with subtle keystroke heartbeat) */
#antigravity-studio-composer-aura[data-fx-mode="ink-breathe"] .agy-aura-ring {
    background: linear-gradient(135deg, rgba(${cPal.rgb}, 0.52), rgba(${cPal.glowRgb}, 0.22), rgba(${cPal.rgb}, 0.46));
    animation: none !important;
}
#antigravity-studio-composer-aura[data-fx-mode="ink-breathe"] .agy-aura-glow-inner {
    background: rgba(${cPal.rgb}, 0.48);
    animation: agy-studio-aura-breathe 4.4s ease-in-out infinite !important;
}
/* Enter Launch Burst ring */
#antigravity-studio-composer-aura .agy-aura-burst {
    position: absolute;
    inset: -2px;
    border-radius: inherit;
    border: 1.5px solid rgba(${cPal.glowRgb}, 0.85);
    opacity: 0;
    transform: scale(1);
    pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
    @keyframes agy-studio-prism-spin {
        to { --agy-prism-angle: 360deg; }
    }
    @keyframes agy-studio-aura-breathe {
        0%, 100% { opacity: 0.26; transform: scale(0.99); }
        50% { opacity: 0.68; transform: scale(1.015); }
    }
    @keyframes agy-studio-send-burst {
        0% { opacity: 0.92; transform: scale(1); }
        100% { opacity: 0; transform: scale(1.045, 1.24); }
    }
    #antigravity-studio-composer-aura[data-fx-mode="prism-spin"] .agy-aura-glow-inner,
    #antigravity-studio-composer-aura[data-fx-mode="prism-spin"] .agy-aura-ring {
        animation: agy-studio-prism-spin 6.5s linear infinite;
    }
    #antigravity-studio-composer-aura[data-fx-mode="cyber-scan"] .agy-aura-ring {
        animation: agy-studio-prism-spin 2.8s linear infinite;
    }
    #antigravity-studio-composer-aura[data-fx-mode="cyber-scan"][data-typing="1"] .agy-aura-ring {
        animation-duration: 1.3s;
    }
    #antigravity-studio-composer-aura[data-fx-mode="ember-trace"] .agy-aura-ring {
        animation: agy-studio-prism-spin 9.5s linear infinite;
    }
    #antigravity-studio-composer-aura[data-send-burst="1"] .agy-aura-burst {
        animation: agy-studio-send-burst 0.52s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
}`);
    }

    if (hasWallpaper) {
        const op = (Number(cfg.wallpaperOpacity || '35') / 100).toFixed(2);
        const blurPx = Number(cfg.wallpaperBlur || '0');
        const isAether = cfg.wallpaper === 'aether-cipher';
        const isLiveMatrix = AGY_LIVE_WALLPAPER_MODES.has(cfg.wallpaper);
        const scaleBase = blurPx > 0 ? 1.06 : (isLiveMatrix ? 1.0 : 1.02);
        const isProcedural = cfg.wallpaper !== 'custom';
        const lightWpBlend = isLight ? (isProcedural ? 'multiply' : 'normal') : 'screen';
        const lightWpOpacity = isLight
            ? (isAether
                ? Math.min(Math.max(Number(op) * 1.65, 0.58), 0.96).toFixed(2)
                : (isProcedural ? Math.min(Number(op) * (isLiveMatrix ? 0.78 : 0.68), 0.44).toFixed(2) : Math.min(Number(op) * 0.55, 0.30).toFixed(2)))
            : (isAether
                ? Math.min(Math.max(Number(op) * 1.55, 0.56), 0.96).toFixed(2)
                : (isLiveMatrix ? Math.min(Number(op) * 1.35, 0.92).toFixed(2) : op));
        const mediaFilter = isLight && isProcedural && !isAether
            ? `invert(1) hue-rotate(180deg) ${blurPx > 0 ? `blur(${blurPx}px) ` : ''}contrast(1.06) saturate(0.92)`
            : `${blurPx > 0 ? `blur(${blurPx}px) ` : ''}brightness(${isAether ? '1.02' : (isLiveMatrix ? '1.04' : (isProcedural ? '0.96' : '0.84'))}) saturate(${isAether ? '1.08' : '1.14'})`;
        parts.push(`
#antigravity-studio-wallpaper-layer {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 2147482895;
    mix-blend-mode: ${lightWpBlend};
    opacity: ${lightWpOpacity};
    transition: opacity 0.3s ease;
}
#antigravity-studio-wallpaper-layer .agy-wp-media {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    pointer-events: none;
    filter: ${mediaFilter};
    transform: scale(${scaleBase});
    will-change: transform;
}
#antigravity-studio-wallpaper-layer::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: ${isAether
        ? 'none'
        : (isLight
            ? 'radial-gradient(ellipse 85% 85% at 50% 50%, transparent 56%, rgba(15, 23, 42, 0.05) 100%)'
            : 'radial-gradient(ellipse 85% 85% at 50% 50%, transparent 48%, rgba(0, 0, 0, 0.48) 100%)')};
}
@media (prefers-reduced-motion: no-preference) {
    @keyframes agy-studio-wp-breathe {
        0%, 100% { transform: scale(${scaleBase}) translate3d(0, 0, 0); }
        50% { transform: scale(${(scaleBase + 0.035).toFixed(3)}) translate3d(-0.8%, -0.6%, 0); }
    }
    #antigravity-studio-wallpaper-layer[data-wp-animated="1"] .agy-wp-media {
        animation: agy-studio-wp-breathe 26s ease-in-out infinite;
    }
}`);
    }

    if (hasFilmGrain) {
        const grainSvg = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="1"/></svg>');
        parts.push(`
#antigravity-studio-grain-layer {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 2147482899;
    opacity: ${isLight ? '0.028' : '0.036'};
    background-image: url("data:image/svg+xml,${grainSvg}");
    background-repeat: repeat;
    mix-blend-mode: ${isLight ? 'multiply' : 'overlay'};
}`);
    }

    if (hasAurora) {
        const a1 = (0.23 * intensityCfg.auroraAlpha).toFixed(3);
        const a2 = (0.17 * intensityCfg.auroraAlpha).toFixed(3);
        const a3 = (0.14 * intensityCfg.auroraAlpha).toFixed(3);
        parts.push(`
#antigravity-studio-aurora-layer {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 2147482898;
    mix-blend-mode: ${isLight ? 'multiply' : 'screen'};
    ${isLight ? 'opacity: 0.55;' : ''}
}
#antigravity-studio-aurora-layer .agy-fx-aurora-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(82px);
    opacity: 0.92;
    will-change: transform;
    pointer-events: none;
}
#antigravity-studio-aurora-layer .agy-fx-aurora-a {
    top: -18%;
    left: 10%;
    width: 58vw;
    height: 42vh;
    background: radial-gradient(circle, rgba(${accent.rgb}, ${a1}) 0%, transparent 70%);
}
#antigravity-studio-aurora-layer .agy-fx-aurora-b {
    top: -10%;
    right: 2%;
    width: 48vw;
    height: 38vh;
    background: radial-gradient(circle, ${accent.prismB} 0%, transparent 72%);
    opacity: ${a2};
}
#antigravity-studio-aurora-layer .agy-fx-aurora-c {
    bottom: -22%;
    left: 24%;
    width: 54vw;
    height: 36vh;
    background: radial-gradient(circle, ${accent.prismC} 0%, transparent 72%);
    opacity: ${a3};
}
@media (prefers-reduced-motion: no-preference) {
    @keyframes agy-studio-aurora-drift-a {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
        50% { transform: translate3d(7vw, 4vh, 0) scale(1.12); }
    }
    @keyframes agy-studio-aurora-drift-b {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1.04); }
        50% { transform: translate3d(-8vw, 6vh, 0) scale(0.94); }
    }
    @keyframes agy-studio-aurora-drift-c {
        0%, 100% { transform: translate3d(0, 0, 0) scale(0.96); }
        50% { transform: translate3d(6vw, -5vh, 0) scale(1.1); }
    }
    #antigravity-studio-aurora-layer .agy-fx-aurora-a {
        animation: agy-studio-aurora-drift-a 20s ease-in-out infinite;
    }
    #antigravity-studio-aurora-layer .agy-fx-aurora-b {
        animation: agy-studio-aurora-drift-b 24s ease-in-out infinite;
    }
    #antigravity-studio-aurora-layer .agy-fx-aurora-c {
        animation: agy-studio-aurora-drift-c 18s ease-in-out infinite;
    }
}`);
    }

    if (hasLiquidGlass) {
        parts.push(`
/* Refractive Liquid Glass surface craft (prismatic rim dispersion + frosted depth) */
.agy-card,
.agy-ns-card,
#antigravity-studio-stats-pill,
#antigravity-studio-stats-pop,
#antigravity-studio-chips-pop,
#antigravity-studio-bm-drawer,
#agy-ns-dropdown-popover {
    background: linear-gradient(145deg, rgba(255, 255, 255, 0.075), rgba(14, 20, 36, 0.56)) !important;
    border-color: rgba(255, 255, 255, 0.20) !important;
    backdrop-filter: blur(24px) saturate(195%) brightness(1.06) !important;
    box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        inset 1px 0 0 rgba(103, 232, 249, 0.16),
        inset -1px 0 0 rgba(196, 181, 253, 0.16),
        inset 0 -1px 0 rgba(255, 255, 255, 0.06),
        0 14px 36px rgba(0, 0, 0, 0.36) !important;
}
#antigravity-studio-chips-bar .agy-qc-btn {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.10), rgba(15, 23, 42, 0.52)) !important;
    border-color: rgba(255, 255, 255, 0.20) !important;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
    backdrop-filter: blur(14px) saturate(175%) !important;
}
@media (forced-colors: active) {
    .agy-card, .agy-ns-card, #antigravity-studio-stats-pill, #antigravity-studio-stats-pop, #antigravity-studio-chips-pop {
        backdrop-filter: none !important;
        box-shadow: none !important;
    }
}`);
    }

    if (hasSpecular) {
        parts.push(`
/* Pointer-reactive Specular Glass Rim (Linear / Liquid Glass cursor-tracked border shine) */
/* Never override position:fixed on popovers/drawers (#antigravity-studio-stats-pop, etc.) */
.agy-card[data-agy-specular="1"],
.agy-ns-card[data-agy-specular="1"] {
    position: relative;
}
[data-agy-specular="1"]::before {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    padding: 1.25px;
    pointer-events: none;
    z-index: 3;
    background: radial-gradient(
        220px circle at var(--agy-sx, 50%) var(--agy-sy, 0%),
        rgba(255, 255, 255, ${isLight ? '0.68' : '0.46'}),
        rgba(${accent.glowRgb}, ${isLight ? '0.32' : '0.28'}) 38%,
        transparent 72%
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    opacity: 1;
    transition: opacity 0.18s ease;
}
@media (prefers-reduced-motion: reduce), (forced-colors: active) {
    [data-agy-specular="1"]::before { display: none !important; }
}`);
    }

    if (crtMode === 'neon-bloom' || crtMode === 'crt-retro') {
        parts.push(`
/* Optical Post-FX: Synthwave Neon Bloom & Ghostty CRT Phosphor */
h1, h2, h3,
#antigravity-studio-stats-pill .agy-ctx-pct,
#antigravity-studio-stats-pill .agy-ctx-kv {
    text-shadow: 0 0 12px rgba(${accent.rgb}, ${isLight ? '0.18' : '0.40'}), 0 0 2px rgba(${accent.glowRgb}, ${isLight ? '0.20' : '0.48'});
}
pre code {
    text-shadow: 0 0 8px rgba(${accent.rgb}, ${isLight ? '0.10' : '0.24'});
}
#antigravity-studio-stats-pill {
    box-shadow: 0 0 16px rgba(${accent.rgb}, ${isLight ? '0.12' : '0.22'}), 0 2px 10px rgba(0, 0, 0, 0.28);
}
${crtMode === 'crt-retro' ? `
#antigravity-studio-crt-layer {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 2147482908;
    background:
        repeating-linear-gradient(
            0deg,
            rgba(0, 0, 0, 0) 0px,
            rgba(0, 0, 0, 0) 2px,
            rgba(0, 0, 0, ${isLight ? '0.035' : '0.15'}) 2px,
            rgba(0, 0, 0, ${isLight ? '0.035' : '0.15'}) 3px
        ),
        radial-gradient(
            ellipse 92% 90% at 50% 50%,
            transparent 64%,
            rgba(0, 0, 0, ${isLight ? '0.08' : '0.36'}) 100%
        );
    mix-blend-mode: ${isLight ? 'multiply' : 'normal'};
}
@media (forced-colors: active) {
    #antigravity-studio-crt-layer { display: none !important; }
}` : ''}`);
    }

    return parts.join('\n');
}

function stopFxLoop() {
    if (agyFxState.rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(agyFxState.rafId);
    }
    agyFxState.rafId = 0;
    agyFxState.running = false;
}

function wakeFxLoop() {
    if (agyFxState.running || agyFxState.paused || prefersReducedMotion()) return;
    if (!agyFxState.canvas) return;
    agyFxState.running = true;
    agyFxState.lastTs = 0;
    if (typeof requestAnimationFrame === 'function') {
        agyFxState.rafId = requestAnimationFrame(fxTick);
    } else {
        renderFxFrame(0.016);
    }
}

function unbindFxListeners() {
    if (typeof window !== 'undefined') {
        if (agyFxState.onResize) window.removeEventListener('resize', agyFxState.onResize);
        if (agyFxState.onMouseMove) window.removeEventListener('mousemove', agyFxState.onMouseMove);
        if (agyFxState.onMouseLeave) window.removeEventListener('mouseleave', agyFxState.onMouseLeave);
        if (agyFxState.onMouseDown) window.removeEventListener('mousedown', agyFxState.onMouseDown);
    }
    if (typeof document !== 'undefined') {
        if (agyFxState.onVisibility) document.removeEventListener('visibilitychange', agyFxState.onVisibility);
        if (agyFxState.onKeyDown) document.removeEventListener('keydown', agyFxState.onKeyDown, true);
    }
    agyFxState.onResize = null;
    agyFxState.onMouseMove = null;
    agyFxState.onMouseLeave = null;
    agyFxState.onMouseDown = null;
    agyFxState.onVisibility = null;
    agyFxState.onKeyDown = null;
}

function destroyAuroraLayer() {
    if (typeof document !== 'undefined') {
        const el = document.getElementById('antigravity-studio-aurora-layer');
        if (el) el.remove();
    }
}

function destroyCanvasFx() {
    stopFxLoop();
    unbindFxListeners();
    agyFxState.particles = [];
    agyFxState.sparks = [];
    agyFxState.ripples = [];
    agyFxState.canvas = null;
    agyFxState.ctx = null;
    agyFxState.paused = false;
    if (typeof document !== 'undefined') {
        const layer = document.getElementById('antigravity-studio-fx-layer');
        if (layer) layer.remove();
    }
}

function createSeededRand(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function renderPrismWavesWallpaper(ctx, w, h, palette) {
    const rand = createSeededRand(20260417);
    ctx.clearRect(0, 0, w, h);

    // Deep luminous base
    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, '#040612');
    base.addColorStop(0.5, '#090b1b');
    base.addColorStop(1, '#050814');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Volumetric chromatic ambient blooms
    const blooms = [
        { x: w * 0.18, y: h * 0.22, r: w * 0.48, c: `rgba(${palette.rgb}, 0.44)` },
        { x: w * 0.82, y: h * 0.28, r: w * 0.44, c: palette.prismB, alpha: 0.34 },
        { x: w * 0.54, y: h * 0.84, r: w * 0.52, c: palette.prismC, alpha: 0.36 },
        { x: w * 0.78, y: h * 0.78, r: w * 0.32, c: `rgba(${palette.glowRgb}, 0.26)` }
    ];
    for (let i = 0; i < blooms.length; i++) {
        const b = blooms[i];
        ctx.save();
        if (b.alpha !== undefined) ctx.globalAlpha = b.alpha;
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, b.c);
        g.addColorStop(0.55, b.c.startsWith('rgba') ? b.c.replace(/[\d.]+\)$/, '0.08)') : 'rgba(138, 180, 248, 0.08)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
    }

    // Layered refractive silk S-wave ribbons with glowing specular crests
    const ribbons = [
        { y0: h * 0.78, y1: h * 0.14, c1x: w * 0.28, c1y: h * 0.12, c2x: w * 0.68, c2y: h * 0.88, thickness: h * 0.28, colA: palette.hex, colB: palette.prismB, op: 0.34 },
        { y0: h * 0.92, y1: h * 0.34, c1x: w * 0.36, c1y: h * 0.26, c2x: w * 0.74, c2y: h * 0.98, thickness: h * 0.24, colA: palette.prismC, colB: palette.hex, op: 0.30 },
        { y0: h * 0.52, y1: h * 0.02, c1x: w * 0.22, c1y: h * 0.72, c2x: w * 0.62, c2y: h * 0.04, thickness: h * 0.22, colA: palette.prismB, colB: palette.prismC, op: 0.28 },
        { y0: h * 0.24, y1: h * 0.82, c1x: w * 0.42, c1y: h * 0.05, c2x: w * 0.64, c2y: h * 0.95, thickness: h * 0.18, colA: palette.hex, colB: '#ffffff', op: 0.20 },
        { y0: h * 0.68, y1: h * 0.44, c1x: w * 0.30, c1y: h * 0.94, c2x: w * 0.72, c2y: h * 0.18, thickness: h * 0.16, colA: palette.prismC, colB: palette.prismB, op: 0.24 }
    ];

    for (let i = 0; i < ribbons.length; i++) {
        const rb = ribbons[i];
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const grad = ctx.createLinearGradient(0, rb.y0, w, rb.y1);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.22, rb.colA);
        grad.addColorStop(0.55, rb.colB);
        grad.addColorStop(0.85, rb.colA);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.globalAlpha = rb.op;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-40, rb.y0);
        ctx.bezierCurveTo(rb.c1x, rb.c1y, rb.c2x, rb.c2y, w + 40, rb.y1);
        ctx.lineTo(w + 40, rb.y1 + rb.thickness);
        ctx.bezierCurveTo(rb.c2x - 30, rb.c2y + rb.thickness * 0.75, rb.c1x + 30, rb.c1y + rb.thickness * 0.9, -40, rb.y0 + rb.thickness);
        ctx.closePath();
        ctx.fill();

        // Crisp luminous glass crest line
        ctx.globalAlpha = rb.op * 1.45;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-40, rb.y0);
        ctx.bezierCurveTo(rb.c1x, rb.c1y, rb.c2x, rb.c2y, w + 40, rb.y1);
        ctx.stroke();

        ctx.globalAlpha = rb.op * 0.85;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.restore();
    }

    // Subtle shimmering optical motes
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 85; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 0.7 + rand() * 1.8;
        ctx.fillStyle = `rgba(${palette.glowRgb}, ${(0.18 + rand() * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

function renderDeepNebulaWallpaper(ctx, w, h, palette) {
    const rand = createSeededRand(9001337);
    ctx.clearRect(0, 0, w, h);

    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#02040d');
    sky.addColorStop(0.45, '#07091b');
    sky.addColorStop(1, '#030510');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Volumetric diagonal Milky Way nebula clouds
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const colors = [
        `rgba(${palette.rgb}, 0.24)`,
        `rgba(${palette.glowRgb}, 0.16)`,
        palette.prismB,
        palette.prismC,
        'rgba(99, 102, 241, 0.22)'
    ];
    for (let i = 0; i < 52; i++) {
        const t = i / 52;
        const cx = w * (0.06 + t * 0.88) + (rand() - 0.5) * w * 0.28;
        const cy = h * (0.88 - t * 0.76) + (rand() - 0.5) * h * 0.34;
        const rx = w * (0.08 + rand() * 0.18);
        const ry = rx * (0.45 + rand() * 0.45);
        const col = colors[i % colors.length];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((rand() - 0.5) * 1.4 - 0.55);
        ctx.scale(1, ry / rx);
        ctx.globalAlpha = col.startsWith('rgba') ? 0.85 : (0.12 + rand() * 0.16);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, col);
        g.addColorStop(0.55, col.startsWith('rgba') ? col.replace(/[\d.]+\)$/, '0.06)') : 'rgba(138, 180, 248, 0.05)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Bright galactic core bloom
    const core = ctx.createRadialGradient(w * 0.52, h * 0.46, 0, w * 0.52, h * 0.46, w * 0.28);
    core.addColorStop(0, `rgba(255, 255, 255, 0.22)`);
    core.addColorStop(0.28, `rgba(${palette.glowRgb}, 0.24)`);
    core.addColorStop(0.65, `rgba(${palette.rgb}, 0.08)`);
    core.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, w, h);

    // Rich starfield (400 multi-temperature stars + 14 diffraction spike hero stars)
    const starCols = ['255, 255, 255', '210, 228, 255', '255, 236, 198', palette.glowRgb];
    for (let i = 0; i < 400; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = Math.pow(rand(), 2.4) * 2.1 + 0.4;
        const a = 0.22 + rand() * 0.72;
        const sc = starCols[i % starCols.length];
        ctx.fillStyle = `rgba(${sc}, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 14; i++) {
        const x = w * (0.08 + rand() * 0.84);
        const y = h * (0.08 + rand() * 0.84);
        const r = 10 + rand() * 14;
        const halo = ctx.createRadialGradient(x, y, 0, x, y, r);
        halo.addColorStop(0, 'rgba(255,255,255,0.92)');
        halo.addColorStop(0.25, `rgba(${palette.glowRgb}, 0.42)`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        const arm = r * 1.15;
        ctx.strokeStyle = `rgba(255, 255, 255, 0.55)`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(x - arm, y);
        ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm);
        ctx.lineTo(x, y + arm);
        ctx.stroke();
    }
    ctx.restore();
}

function renderSynthGridWallpaper(ctx, w, h, palette) {
    const rand = createSeededRand(778899);
    const horizonY = h * 0.58;
    ctx.clearRect(0, 0, w, h);

    // Twilight cyber sky
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#030511');
    sky.addColorStop(0.55, '#0b0e24');
    sky.addColorStop(1, `rgba(${palette.rgb}, 0.34)`);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 2);

    // Ground plane
    const ground = ctx.createLinearGradient(0, horizonY, 0, h);
    ground.addColorStop(0, `rgba(${palette.rgb}, 0.16)`);
    ground.addColorStop(0.25, '#070816');
    ground.addColorStop(1, '#020309');
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Upper stars
    for (let i = 0; i < 200; i++) {
        const x = rand() * w;
        const y = rand() * (horizonY * 0.88);
        const r = 0.45 + rand() * 1.4;
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.2 + rand() * 0.65).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    // Glowing horizon orb / sun
    const sunX = w * 0.5;
    const sunR = Math.min(w, h) * 0.19;
    const sunY = horizonY - sunR * 0.16;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const aura = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3.1);
    aura.addColorStop(0, `rgba(${palette.glowRgb}, 0.55)`);
    aura.addColorStop(0.35, `rgba(${palette.rgb}, 0.24)`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, horizonY + 120);

    // Clipped retro-segmented sun above horizon
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, horizonY);
    ctx.clip();
    const sunGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, horizonY);
    sunGrad.addColorStop(0, '#ffffff');
    sunGrad.addColorStop(0.32, palette.hex);
    sunGrad.addColorStop(0.75, palette.prismB);
    sunGrad.addColorStop(1, palette.prismC);
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle scanline slices across lower half of sun
    ctx.globalCompositeOperation = 'destination-out';
    for (let s = 0; s < 6; s++) {
        const sy = sunY + sunR * (0.12 + s * 0.14);
        const sh = 2 + s * 1.6;
        ctx.fillStyle = 'rgba(0,0,0,0.82)';
        ctx.fillRect(sunX - sunR - 4, sy, sunR * 2 + 8, sh);
    }
    ctx.restore();

    // Perspective 3D vanishing-point grid
    ctx.strokeStyle = `rgba(${palette.rgb}, 0.42)`;
    ctx.lineWidth = 1.15;
    const rays = 26;
    for (let i = -rays; i <= rays; i++) {
        const spread = i * (w / 10);
        ctx.beginPath();
        ctx.moveTo(sunX + i * 10, horizonY);
        ctx.lineTo(sunX + spread * 2.1, h + 10);
        ctx.stroke();
    }

    const rows = 18;
    for (let r = 1; r <= rows; r++) {
        const t = Math.pow(r / rows, 2.25);
        const y = horizonY + t * (h - horizonY);
        ctx.strokeStyle = `rgba(${palette.glowRgb}, ${(0.12 + t * 0.55).toFixed(2)})`;
        ctx.lineWidth = 0.8 + t * 1.1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }

    // Crisp luminous horizon beam
    const beam = ctx.createLinearGradient(0, horizonY - 2, 0, horizonY + 12);
    beam.addColorStop(0, 'rgba(255,255,255,0)');
    beam.addColorStop(0.3, `rgba(${palette.glowRgb}, 0.85)`);
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, horizonY - 4, w, 18);
    ctx.restore();
}

function readStoredCustomWallpaper() {
    if (agyWallpaperState.customLoaded) return agyWallpaperState.customMeta;
    agyWallpaperState.customLoaded = true;
    try {
        const raw = typeof readPersistentKey === 'function' ? readPersistentKey(AGY_WALLPAPER_STORAGE_KEY) : null;
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed.dataUrl === 'string' && parsed.dataUrl.startsWith('data:image/')) {
                agyWallpaperState.customMeta = {
                    kind: 'image',
                    name: String(parsed.name || 'custom-image'),
                    dataUrl: parsed.dataUrl
                };
                return agyWallpaperState.customMeta;
            }
        }
    } catch {}
    return null;
}

function saveCustomWallpaperImage(name, dataUrl) {
    const payload = { kind: 'image', name: String(name || 'wallpaper'), dataUrl };
    agyWallpaperState.customMeta = payload;
    agyWallpaperState.customLoaded = true;
    try {
        const serialized = JSON.stringify(payload);
        if (typeof window !== 'undefined' && window.__antigravity_studio_storage && typeof window.__antigravity_studio_storage.setItem === 'function') {
            window.__antigravity_studio_storage.setItem(AGY_WALLPAPER_STORAGE_KEY, serialized);
        }
        if (typeof localStorage !== 'undefined' && serialized.length < 3_500_000) {
            localStorage.setItem(AGY_WALLPAPER_STORAGE_KEY, serialized);
        }
    } catch {}
}

function clearCustomWallpaper() {
    if (agyWallpaperState.customMeta && agyWallpaperState.customMeta.objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(agyWallpaperState.customMeta.objectUrl); } catch {}
    }
    agyWallpaperState.customMeta = null;
    agyWallpaperState.customLoaded = true;
    try {
        if (typeof window !== 'undefined' && window.__antigravity_studio_storage && typeof window.__antigravity_studio_storage.setItem === 'function') {
            window.__antigravity_studio_storage.setItem(AGY_WALLPAPER_STORAGE_KEY, '');
        }
        if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(AGY_WALLPAPER_STORAGE_KEY);
        }
    } catch {}
    if (typeof getAgySettings === 'function' && getAgySettings().wallpaper === 'custom') {
        updateAgySettings({ wallpaper: 'none' }, true);
    } else if (typeof syncSettingsPanelUi === 'function') {
        syncSettingsPanelUi();
    }
}

const AGY_ALLOWED_WP_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const AGY_ALLOWED_WP_VIDEO_MIMES = new Set(['video/mp4', 'video/webm']);

function setCustomWallpaperFile(file, onDone) {
    const finish = (res) => { if (typeof onDone === 'function') onDone(res); };
    const isRu = typeof isEnglishMode === 'function' ? !isEnglishMode() : true;
    if (!file || typeof file.type !== 'string') {
        finish({ ok: false, error: isRu ? 'Файл не выбран' : 'No file selected' });
        return;
    }
    const mime = file.type.toLowerCase();
    const isVideo = AGY_ALLOWED_WP_VIDEO_MIMES.has(mime);
    const isImage = AGY_ALLOWED_WP_IMAGE_MIMES.has(mime);
    if (!isImage && !isVideo) {
        finish({ ok: false, error: isRu ? 'Нужен PNG, JPEG, WebP, GIF или MP4/WebM' : 'Supported formats: PNG, JPEG, WebP, GIF, MP4, WebM' });
        return;
    }

    const fileSize = typeof file.size === 'number' ? file.size : 0;
    if (isVideo && fileSize > 50 * 1024 * 1024) {
        finish({ ok: false, error: isRu ? 'Видео слишком большое (макс. 50 МБ)' : 'Video file is too large (max 50 MB)' });
        return;
    }
    if (mime === 'image/gif' && fileSize > 4 * 1024 * 1024) {
        finish({ ok: false, error: isRu ? 'GIF слишком большой (макс. 4 МБ)' : 'GIF file is too large (max 4 MB)' });
        return;
    }
    if (isImage && fileSize > 15 * 1024 * 1024) {
        finish({ ok: false, error: isRu ? 'Изображение слишком большое (макс. 15 МБ)' : 'Image file is too large (max 15 MB)' });
        return;
    }

    if (isVideo) {
        if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
            finish({ ok: false, error: isRu ? 'Видео недоступно' : 'Video unavailable' });
            return;
        }
        if (agyWallpaperState.customMeta && agyWallpaperState.customMeta.objectUrl) {
            try { URL.revokeObjectURL(agyWallpaperState.customMeta.objectUrl); } catch {}
        }
        const objectUrl = URL.createObjectURL(file);
        agyWallpaperState.customMeta = { kind: 'video', name: file.name || 'video', objectUrl };
        agyWallpaperState.customLoaded = true;
        updateAgySettings({ wallpaper: 'custom' }, true);
        finish({ ok: true, kind: 'video', name: file.name });
        return;
    }

    if (typeof FileReader === 'undefined') {
        finish({ ok: false, error: isRu ? 'FileReader недоступен' : 'FileReader unavailable' });
        return;
    }
    const reader = new FileReader();
    reader.onload = () => {
        const rawUrl = String(reader.result || '');
        if (!/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(rawUrl)) {
            finish({ ok: false, error: isRu ? 'Некорректное изображение' : 'Invalid image file' });
            return;
        }
        // Keep animated GIFs intact (capped at 4 MB above)
        if (mime === 'image/gif' || typeof Image === 'undefined') {
            saveCustomWallpaperImage(file.name, rawUrl);
            updateAgySettings({ wallpaper: 'custom' }, true);
            finish({ ok: true, kind: 'image', name: file.name });
            return;
        }
        // Downscale oversized static photos cleanly to <= 1920px WebP/JPEG for instant load & persistent storage
        const img = new Image();
        img.onload = () => {
            try {
                const maxDim = 1920;
                let tw = img.naturalWidth || img.width || 1280;
                let th = img.naturalHeight || img.height || 720;
                if (tw > maxDim || th > maxDim) {
                    const k = Math.min(maxDim / tw, maxDim / th);
                    tw = Math.max(1, Math.round(tw * k));
                    th = Math.max(1, Math.round(th * k));
                }
                const c = document.createElement('canvas');
                c.width = tw;
                c.height = th;
                const cctx = c.getContext && c.getContext('2d');
                if (cctx) {
                    cctx.drawImage(img, 0, 0, tw, th);
                    let compressed = c.toDataURL('image/webp', 0.84);
                    if (!compressed || !compressed.startsWith('data:image/webp')) {
                        compressed = c.toDataURL('image/jpeg', 0.85);
                    }
                    saveCustomWallpaperImage(file.name, compressed || rawUrl);
                } else {
                    saveCustomWallpaperImage(file.name, rawUrl);
                }
            } catch {
                saveCustomWallpaperImage(file.name, rawUrl);
            }
            updateAgySettings({ wallpaper: 'custom' }, true);
            finish({ ok: true, kind: 'image', name: file.name });
        };
        img.onerror = () => {
            saveCustomWallpaperImage(file.name, rawUrl);
            updateAgySettings({ wallpaper: 'custom' }, true);
            finish({ ok: true, kind: 'image', name: file.name });
        };
        img.src = rawUrl;
    };
    reader.readAsDataURL(file);
}

const AGY_OPTICAL_GLYPHS = ['·', '˙', ':', '∘', '+', '░'];

function stopOpticalPrismLoop() {
    if (agyWallpaperState.rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(agyWallpaperState.rafId);
    }
    agyWallpaperState.rafId = 0;
    agyWallpaperState.running = false;
}

function resizeOpticalPrismCanvas() {
    if (!agyWallpaperState.canvas || typeof window === 'undefined') return;
    const w = Math.max(window.innerWidth || 1440, 320);
    const h = Math.max(window.innerHeight || 810, 240);
    // Keep live backdrop canvas at 1x CSS pixels (~36% lower VRAM/RAM on HiDPI displays with zero visual loss)
    const dpr = 1;
    agyWallpaperState.width = w;
    agyWallpaperState.height = h;
    agyWallpaperState.canvas.width = Math.round(w * dpr);
    agyWallpaperState.canvas.height = Math.round(h * dpr);
    if (agyWallpaperState.ctx && typeof agyWallpaperState.ctx.setTransform === 'function') {
        agyWallpaperState.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
}

function renderOpticalPrismFrame(nowMs) {
    const ctx = agyWallpaperState.ctx;
    if (!ctx) return;
    const w = agyWallpaperState.width || 1440;
    const h = agyWallpaperState.height || 810;
    const pal = resolveWallpaperPalette(agyWallpaperState.accent, agyWallpaperState.themeId);
    const t = ((nowMs || 0) - agyWallpaperState.startTs) * 0.001;

    ctx.clearRect(0, 0, w, h);

    // 1. Volumetric Bottom-Center Optical Aurora Pool (rises organically behind the composer)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const swayA = Math.sin(t * 0.32) * w * 0.06;
    const swayB = Math.cos(t * 0.27) * w * 0.07;
    const lobes = [
        { x: w * 0.40 + swayA, y: h * 0.92, rx: w * 0.38, ry: h * 0.42, c0: `rgba(${pal.rgb}, 0.56)`, c1: `rgba(${pal.rgb}, 0.18)` },
        { x: w * 0.60 + swayB, y: h * 0.94, rx: w * 0.34, ry: h * 0.38, c0: pal.prismB, c1: `rgba(${pal.glowRgb}, 0.14)`, alpha: 0.40 },
        { x: w * 0.50 - swayA * 0.6, y: h * 0.86, rx: w * 0.28, ry: h * 0.32, c0: pal.prismC, c1: 'rgba(0,0,0,0)', alpha: 0.32 },
        // Subtle smoked ambient bloom in upper canvas
        { x: w * 0.24 - swayB * 0.5, y: h * 0.16, rx: w * 0.34, ry: h * 0.30, c0: `rgba(${pal.rgb}, 0.16)`, c1: 'rgba(0,0,0,0)' }
    ];

    for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        ctx.save();
        ctx.translate(lb.x, lb.y);
        ctx.scale(1, lb.ry / lb.rx);
        if (lb.alpha !== undefined) ctx.globalAlpha = lb.alpha;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, lb.rx);
        g.addColorStop(0, lb.c0);
        g.addColorStop(0.52, lb.c1);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, lb.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 2. Interactive Shimmering Micro-Glyph Light Matrix
    const stepX = 14;
    const stepY = 17;
    const ripples = agyWallpaperState.ripples;
    for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.age = (nowMs - rp.born) * 0.001;
        if (rp.age > 1.8) ripples.splice(r, 1);
    }

    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const invW = 1 / w;
    const invH = 1 / h;

    for (let y = 9; y < h; y += stepY) {
        const ny = y * invH;
        const verticalMask = 0.36 + Math.pow(ny, 1.35) * 0.64;
        for (let x = 7; x < w; x += stepX) {
            const nx = x * invW;
            const dxCenter = (nx - 0.50) * 1.35;
            const dyBottom = (ny - 0.90) * 1.12;
            const bottomDome = Math.max(0, 1 - (dxCenter * dxCenter + dyBottom * dyBottom) * 1.05);

            // Flowing liquid optical caustic interference wave
            const w1 = Math.sin(nx * 5.6 + t * 0.55 + Math.cos(ny * 3.6 - t * 0.38));
            const w2 = Math.cos(ny * 4.4 - nx * 2.8 + t * 0.42);
            const caustic = Math.pow(Math.max(0, 0.5 + 0.5 * (w1 * w2)), 1.35);

            // Subtle column shimmer
            const colMod = 0.68 + 0.32 * Math.sin(x * 0.055 + t * 0.85 + ny * 2.4);
            let lum = (caustic * 0.78 * verticalMask + bottomDome * 0.62) * colMod;

            // Expanding click wave ripples propagating through the glyph matrix
            for (let r = 0; r < ripples.length; r++) {
                const rp = ripples[r];
                const waveR = rp.age * 280;
                const rdx = x - rp.x;
                const rdy = y - rp.y;
                const dist = Math.hypot(rdx, rdy);
                const band = Math.abs(dist - waveR);
                if (band < 52) {
                    const fade = Math.max(0, 1 - rp.age / 1.8);
                    lum += (1 - band / 52) * fade * 0.82;
                }
            }

            if (lum < 0.18) continue;

            const clamped = Math.min(lum, 1.0);
            const glyphIdx = Math.min(
                AGY_OPTICAL_GLYPHS.length - 1,
                Math.floor(((clamped - 0.18) / 0.82) * AGY_OPTICAL_GLYPHS.length)
            );
            const alpha = Math.min(0.88, (clamped - 0.14) * 0.92);
            if (clamped > 0.68) {
                ctx.fillStyle = `rgba(${pal.glowRgb}, ${alpha.toFixed(2)})`;
            } else {
                ctx.fillStyle = `rgba(${pal.rgb}, ${alpha.toFixed(2)})`;
            }
            ctx.fillText(AGY_OPTICAL_GLYPHS[glyphIdx], x, y);
        }
    }
    ctx.restore();
}

const AGY_AETHER_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function ensureAetherCipherGrid(cols, rows) {
    if (agyWallpaperState.cipherGrid && agyWallpaperState.cipherCols === cols && agyWallpaperState.cipherRows === rows) {
        return agyWallpaperState.cipherGrid;
    }
    const rand = createSeededRand(4207713);
    const total = cols * rows;
    const grid = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
        grid[i] = Math.floor(rand() * AGY_AETHER_CHARS.length);
    }
    agyWallpaperState.cipherGrid = grid;
    agyWallpaperState.cipherCols = cols;
    agyWallpaperState.cipherRows = rows;
    return grid;
}

function renderAetherCipherFrame(nowMs) {
    const ctx = agyWallpaperState.ctx;
    const w = agyWallpaperState.width || 1440;
    const h = agyWallpaperState.height || 810;
    if (!ctx || !w || !h) return;

    const pal = resolveWallpaperPalette(agyWallpaperState.accent, agyWallpaperState.themeId);
    const isLight = Boolean(agyWallpaperState.isLight);
    const t = ((nowMs || 0) - (agyWallpaperState.startTs || 0)) * 0.001;
    const mxShift = 0;

    // 1. Base atmospheric canvas (pure #ffffff for multiply light mode; satin graphite-navy depth for dark mode)
    ctx.save();
    if (isLight) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
    } else {
        ctx.clearRect(0, 0, w, h);
        const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
        baseGrad.addColorStop(0, 'rgba(26, 33, 48, 0.36)');
        baseGrad.addColorStop(0.55, 'rgba(18, 24, 38, 0.24)');
        baseGrad.addColorStop(1, 'rgba(14, 30, 58, 0.50)');
        ctx.fillStyle = baseGrad;
        ctx.fillRect(0, 0, w, h);
    }

    // 2. Ultra-fine Horizontal Monospace Cipher Texture with organic cloud waves & clean reading zones
    const hiResScale = w >= 2200 ? 1.28 : (w >= 1700 ? 1.14 : 1.0);
    const cellW = 8.6 * hiResScale;
    const cellH = 14.5 * hiResScale;
    const cols = Math.ceil(w / cellW);
    const rows = Math.ceil(h / cellH);
    const grid = ensureAetherCipherGrid(cols, rows);
    const len = AGY_AETHER_CHARS.length;

    const mutateTick = Math.floor(t * 2.0);
    ctx.font = '500 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const invW = 1 / w;
    const invH = 1 / h;

    // Precompute quantized alpha color tables (16 levels) to avoid ~20k string allocations & CSS parses per frame
    const LUT_STEPS = 16;
    const buildAlphaLut = (rgbStr, maxAlpha) => {
        const arr = new Array(LUT_STEPS + 1);
        for (let b = 0; b <= LUT_STEPS; b++) {
            arr[b] = `rgba(${rgbStr}, ${((b / LUT_STEPS) * maxAlpha).toFixed(3)})`;
        }
        return arr;
    };
    const palLut = buildAlphaLut(pal.rgb, isLight ? 0.36 : 0.32);
    const glowLut = buildAlphaLut(pal.glowRgb, 0.58);
    const brightLut = buildAlphaLut('210, 228, 255', 0.58);
    const mutedLut = buildAlphaLut(isLight ? '128, 150, 182' : '166, 182, 210', isLight ? 0.16 : 0.32);
    let lastFill = '';

    for (let r = 0; r < rows; r++) {
        const y = r * cellH + 2;
        const ny = y * invH;
        const bottomFactor = ny > 0.56 ? Math.pow((ny - 0.56) / 0.44, 1.55) : 0;
        const rowBreath = 0.55 + 0.45 * Math.sin(r * 0.61 + t * 0.22);

        for (let c = 0; c < cols; c++) {
            const x = c * cellW + 2;
            const nx = x * invW;

            // Elliptical clean breathing zone in the center so welcome text & active chat stay crystal-clear
            const dx = (nx - 0.52) / (isLight ? 0.44 : 0.34);
            const dy = (ny - 0.44) / (isLight ? 0.42 : 0.35);
            const d2 = dx * dx + dy * dy;
            const centerMask = d2 < 0.28 ? 0.0 : Math.min(1, (Math.sqrt(d2) - 0.52) / 0.65);

            // Soft attenuation behind top-left sidebar buttons & bottom-center prompt composer
            let uiGuard = 1.0;
            if (x < 268 && y < 190) uiGuard *= 0.22;
            if (nx > 0.33 && nx < 0.72 && ny > 0.85) {
                const cxDist = Math.abs(nx - 0.525) / 0.195;
                uiGuard *= Math.min(1, 0.22 + cxDist * cxDist * 0.78);
            }

            // Smooth multi-octave organic cloud pockets (no isolated boxy stickers!)
            const p1 = 0.5 + 0.5 * Math.sin(nx * 5.4 - t * 0.14 + Math.cos(ny * 3.8 + t * 0.09) * 1.5);
            const p2 = 0.5 + 0.5 * Math.cos(nx * 11.2 + ny * 6.4 - t * 0.18);
            const pocket = p1 * 0.68 + p2 * 0.32;
            const basePresence = Math.max(
                centerMask * (0.18 + 0.82 * pocket * rowBreath),
                bottomFactor * (0.42 + 0.58 * pocket)
            ) * uiGuard;

            if (basePresence < (isLight ? 0.34 : 0.16)) continue;

            // Subtle embedded highlights ONLY inside dense margin/horizon rows (never floating in dark voids!)
            const tokenBucket = Math.floor(c / 5);
            const glintHash = Math.sin((r * 97 + tokenBucket * 43) * 0.67 + Math.floor(t * 0.55) * 0.8);
            const isGlint = glintHash > 0.94 && basePresence > (isLight ? 0.58 : 0.52) && (nx < 0.24 || nx > 0.78 || bottomFactor > 0.38);

            const idx = r * cols + c;
            let chIdx = grid[idx];
            if (((idx * 19 + mutateTick) & 255) === 0) {
                chIdx = (chIdx + mutateTick) % len;
            }
            const ch = AGY_AETHER_CHARS[chIdx];

            let fill;
            if (isLight) {
                const alpha = isGlint
                    ? Math.min(0.24, 0.14 + bottomFactor * 0.12)
                    : Math.min(0.14, (basePresence - 0.26) * (0.13 + bottomFactor * 0.11));
                if (alpha <= 0.014) continue;
                if (bottomFactor > 0.28 || isGlint) {
                    const b = Math.min(LUT_STEPS, Math.max(1, Math.round(((alpha * 1.45) / 0.36) * LUT_STEPS)));
                    fill = palLut[b];
                } else {
                    const b = Math.min(LUT_STEPS, Math.max(1, Math.round((alpha / 0.16) * LUT_STEPS)));
                    fill = mutedLut[b];
                }
            } else {
                const alpha = isGlint
                    ? Math.min(0.56, 0.34 + bottomFactor * 0.26)
                    : Math.min(0.30, (basePresence - 0.12) * (0.28 + bottomFactor * 0.24));
                if (alpha <= 0.018) continue;
                if (isGlint) {
                    const b = Math.min(LUT_STEPS, Math.max(1, Math.round((alpha / 0.58) * LUT_STEPS)));
                    fill = bottomFactor > 0.25 ? glowLut[b] : brightLut[b];
                } else if (bottomFactor > 0.20) {
                    const b = Math.min(LUT_STEPS, Math.max(1, Math.round((alpha / 0.32) * LUT_STEPS)));
                    fill = palLut[b];
                } else {
                    const b = Math.min(LUT_STEPS, Math.max(1, Math.round((alpha / 0.32) * LUT_STEPS)));
                    fill = mutedLut[b];
                }
            }
            if (fill !== lastFill) {
                ctx.fillStyle = fill;
                lastFill = fill;
            }
            ctx.fillText(ch, x, y);
        }
    }

    // 3. Volumetric Bottom Horizon Glow (vibrant cerulean/sky-blue plasma in Dark; luminous sky-blue + lavender + frost in Light)
    ctx.save();
    const swayA = Math.sin(t * 0.26) * w * 0.065 + mxShift;
    const swayB = Math.cos(t * 0.21) * w * 0.075 - mxShift * 0.55;

    if (isLight) {
        ctx.globalCompositeOperation = 'multiply';
        const lightLobes = [
            { x: w * 0.16 + swayA * 0.65, y: h * 1.02, rx: w * 0.46, ry: h * 0.36, c0: `rgba(76, 174, 255, 0.72)`, c1: `rgba(${pal.rgb}, 0.24)` },
            { x: w * 0.90 - swayB * 0.45, y: h * 1.01, rx: w * 0.40, ry: h * 0.34, c0: `rgba(82, 182, 255, 0.66)`, c1: `rgba(${pal.glowRgb}, 0.20)` },
            { x: w * 0.58 + swayB * 0.35, y: h * 1.02, rx: w * 0.34, ry: h * 0.28, c0: 'rgba(192, 168, 248, 0.40)', c1: 'rgba(206, 212, 228, 0.18)' },
            { x: w * 0.74 - swayA * 0.35, y: h * 0.94, rx: w * 0.28, ry: h * 0.24, c0: 'rgba(196, 204, 216, 0.36)', c1: 'rgba(255, 255, 255, 0)' }
        ];
        for (let i = 0; i < lightLobes.length; i++) {
            const lb = lightLobes[i];
            ctx.save();
            ctx.translate(lb.x, lb.y);
            ctx.scale(1, lb.ry / lb.rx);
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, lb.rx);
            g.addColorStop(0, lb.c0);
            g.addColorStop(0.50, lb.c1);
            g.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, lb.rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    } else {
        ctx.globalCompositeOperation = 'screen';
        const darkLobes = [
            { x: w * 0.52 + swayA * 0.35, y: h * 1.03, rx: w * 0.78, ry: h * 0.36, c0: `rgba(${pal.rgb}, 0.56)`, c1: `rgba(${pal.rgb}, 0.18)` },
            { x: w * 0.77 + swayB * 0.65, y: h * 0.99, rx: w * 0.34, ry: h * 0.18, c0: `rgba(${pal.glowRgb}, 0.92)`, c1: `rgba(${pal.rgb}, 0.34)` },
            { x: w * 0.22 - swayA * 0.55, y: h * 1.01, rx: w * 0.40, ry: h * 0.26, c0: `rgba(${pal.rgb}, 0.62)`, c1: 'rgba(37, 99, 235, 0.18)' },
            { x: w * 0.44 + swayB * 0.45, y: h * 0.97, rx: w * 0.32, ry: h * 0.22, c0: pal.prismB, c1: 'rgba(0, 0, 0, 0)', alpha: 0.42 }
        ];
        for (let i = 0; i < darkLobes.length; i++) {
            const lb = darkLobes[i];
            ctx.save();
            ctx.translate(lb.x, lb.y);
            ctx.scale(1, lb.ry / lb.rx);
            if (lb.alpha !== undefined) ctx.globalAlpha = lb.alpha;
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, lb.rx);
            g.addColorStop(0, lb.c0);
            g.addColorStop(0.48, lb.c1);
            g.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, lb.rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    ctx.restore();

    // 4. Fine 3D Undulating Micro-Dot Plasma Wave Mesh rising out of the bottom horizon glow
    ctx.save();
    const meshCols = 68;
    const meshRows = 22;
    const meshX0 = w * 0.14;
    const meshSpan = w * 0.52;
    for (let mr = 0; mr < meshRows; mr++) {
        const v = mr / (meshRows - 1);
        const persp = 0.68 + v * 0.64;
        for (let mc = 0; mc < meshCols; mc++) {
            const u = mc / (meshCols - 1);
            const arch = Math.pow(Math.sin(u * Math.PI), 1.35);
            const wave = Math.sin(u * 7.2 + t * 0.44 + v * 2.1) * Math.cos(v * 3.4 - t * 0.30);
            const px = meshX0 + (u - 0.5) * meshSpan * persp + meshSpan * 0.5 + swayA * 0.22;
            const py = h * (0.83 + v * 0.19) - arch * h * 0.068 * (1 - v * 0.42) + wave * h * 0.014;
            const edgeFade = arch * Math.sin(v * Math.PI * 0.94);
            if (edgeFade < 0.05) continue;

            const rad = 0.8 + v * 0.72;
            if (isLight) {
                const a = edgeFade * 0.30;
                ctx.fillStyle = `rgba(${pal.rgb}, ${a.toFixed(3)})`;
            } else {
                const a = edgeFade * 0.68;
                ctx.fillStyle = v > 0.40 ? `rgba(${pal.glowRgb}, ${a.toFixed(3)})` : `rgba(224, 242, 255, ${a.toFixed(3)})`;
            }
            ctx.beginPath();
            ctx.arc(px, py, rad, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
    ctx.restore();
}

function ensureHyperspaceStars() {
    if (agyWallpaperState.warpStars && agyWallpaperState.warpStars.length === 240) {
        return agyWallpaperState.warpStars;
    }
    const rand = createSeededRand(9021042);
    const stars = [];
    for (let i = 0; i < 240; i++) {
        // Keep stars slightly biased away from dead center so streaks sweep cleanly past the reading corridor
        let x = (rand() - 0.5) * 2.2;
        let y = (rand() - 0.5) * 2.2;
        if (Math.hypot(x, y) < 0.14) {
            const ang = rand() * Math.PI * 2;
            x = Math.cos(ang) * (0.16 + rand() * 0.55);
            y = Math.sin(ang) * (0.16 + rand() * 0.55);
        }
        const z = 0.08 + rand() * 0.92;
        stars.push({ x, y, z, pz: z, size: 0.65 + rand() * 1.35, hueSlot: rand() });
    }
    agyWallpaperState.warpStars = stars;
    return stars;
}

function parseRgbCsvTuple(csv, fallback) {
    if (typeof csv !== 'string') return fallback.slice();
    const parts = csv.split(',');
    if (parts.length !== 3) return fallback.slice();
    const r = Number(parts[0]);
    const g = Number(parts[1]);
    const b = Number(parts[2]);
    return (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) ? [r, g, b] : fallback.slice();
}

function renderHyperspaceWarpFrame(nowMs) {
    const ctx = agyWallpaperState.ctx;
    const w = agyWallpaperState.width || 1440;
    const h = agyWallpaperState.height || 810;
    if (!ctx || !w || !h) return;

    const prevTs = agyWallpaperState.warpLastTs || nowMs || 0;
    const dt = Math.min(0.08, Math.max(0.001, ((nowMs || 0) - prevTs) * 0.001));
    agyWallpaperState.warpLastTs = nowMs || 0;

    const pal = resolveWallpaperPalette(agyWallpaperState.accent, agyWallpaperState.themeId);
    const pulseOn = typeof agyPulseState !== 'undefined' && agyPulseState && agyPulseState.enabled;
    const aiState = pulseOn ? agyPulseState.state : 'idle';
    const tps = pulseOn ? (Number(agyPulseState.tokPerSec) || 0) : 0;

    let targetSpeed = 0.085;
    if (aiState === 'thinking') targetSpeed = 0.48;
    else if (aiState === 'streaming') targetSpeed = 1.25 + Math.min(1.45, tps / 50);
    else if (aiState === 'tool') targetSpeed = 0.78;
    else if (aiState === 'attention') targetSpeed = 0.16;

    const stateK = 1 - Math.exp(-dt * 1.65);
    const colorK = 1 - Math.exp(-dt * 1.25);

    agyWallpaperState.warpSpeed += (targetSpeed - agyWallpaperState.warpSpeed) * stateK;
    agyWallpaperState.warpMixThink += ((aiState === 'thinking' ? 1 : 0) - agyWallpaperState.warpMixThink) * stateK;
    agyWallpaperState.warpMixStream += ((aiState === 'streaming' ? 1 : 0) - agyWallpaperState.warpMixStream) * stateK;
    agyWallpaperState.warpMixTool += ((aiState === 'tool' ? 1 : 0) - agyWallpaperState.warpMixTool) * stateK;
    agyWallpaperState.warpMixAttn += ((aiState === 'attention' ? 1 : 0) - agyWallpaperState.warpMixAttn) * stateK;

    // Continuous RGB color morphing across AI states (zero abrupt threshold snaps)
    const palCore = parseRgbCsvTuple(pal.rgb, [138, 180, 248]);
    const palStar = parseRgbCsvTuple(pal.glowRgb, [186, 214, 255]);
    const palAcc = parseRgbCsvTuple(hexToRgbCsv(pal.prismB, '34, 211, 238'), [34, 211, 238]);

    let tCore = palCore;
    let tStar = palStar;
    let tAcc = palAcc;
    if (aiState === 'thinking') {
        tCore = [167, 139, 250];
        tStar = [220, 198, 255];
        tAcc = [129, 140, 248];
    } else if (aiState === 'tool') {
        tCore = [251, 191, 36];
        tStar = [254, 240, 138];
        tAcc = [251, 146, 60];
    } else if (aiState === 'streaming') {
        tCore = [34, 211, 238];
        tStar = [167, 243, 208];
        tAcc = [167, 139, 250];
    } else if (aiState === 'attention') {
        tCore = [251, 113, 133];
        tStar = [254, 205, 211];
        tAcc = [244, 63, 94];
    }

    if (!agyWallpaperState.warpColorInit) {
        agyWallpaperState.warpCurCore = tCore.slice();
        agyWallpaperState.warpCurStar = tStar.slice();
        agyWallpaperState.warpCurAccent = tAcc.slice();
        agyWallpaperState.warpColorInit = true;
    } else {
        for (let ch = 0; ch < 3; ch++) {
            agyWallpaperState.warpCurCore[ch] += (tCore[ch] - agyWallpaperState.warpCurCore[ch]) * colorK;
            agyWallpaperState.warpCurStar[ch] += (tStar[ch] - agyWallpaperState.warpCurStar[ch]) * colorK;
            agyWallpaperState.warpCurAccent[ch] += (tAcc[ch] - agyWallpaperState.warpCurAccent[ch]) * colorK;
        }
    }

    const coreCss = `${Math.round(agyWallpaperState.warpCurCore[0])}, ${Math.round(agyWallpaperState.warpCurCore[1])}, ${Math.round(agyWallpaperState.warpCurCore[2])}`;
    const starCss = `${Math.round(agyWallpaperState.warpCurStar[0])}, ${Math.round(agyWallpaperState.warpCurStar[1])}, ${Math.round(agyWallpaperState.warpCurStar[2])}`;
    const accCss = `${Math.round(agyWallpaperState.warpCurAccent[0])}, ${Math.round(agyWallpaperState.warpCurAccent[1])}, ${Math.round(agyWallpaperState.warpCurAccent[2])}`;

    const speed = agyWallpaperState.warpSpeed;
    const mThink = agyWallpaperState.warpMixThink;
    const mStream = agyWallpaperState.warpMixStream;
    const mTool = agyWallpaperState.warpMixTool;
    const mAttn = agyWallpaperState.warpMixAttn;

    ctx.clearRect(0, 0, w, h);
    ctx.save();

    // Locked centered vanishing point (no mouse parallax wobble)
    const cx = w * 0.5;
    const cy = h * 0.48;
    const focal = Math.min(w, h) * 0.56;

    // 1. Central Nebula Tunnel Glow (intensifies smoothly during thinking, tool analysis & streaming)
    ctx.globalCompositeOperation = 'screen';
    const activeEnergy = Math.max(mStream, mTool * 0.85, mThink * 0.65, mAttn * 0.55);
    const tunnelR = Math.max(w, h) * (0.36 + activeEnergy * 0.16);
    const neb = ctx.createRadialGradient(cx, cy, 0, cx, cy, tunnelR);
    neb.addColorStop(0, `rgba(${coreCss}, ${(0.12 + activeEnergy * 0.18).toFixed(3)})`);
    neb.addColorStop(0.45, `rgba(${accCss}, ${(0.06 + activeEnergy * 0.09).toFixed(3)})`);
    neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, w, h);

    // Smooth expanding radar pulse ring during Thinking & File Reading/Tool Analysis
    const ringMix = Math.max(mThink, mTool);
    if (ringMix > 0.03) {
        const pulsePhase = ((nowMs || 0) * 0.00055) % 1;
        const ringR = 48 + pulsePhase * Math.min(w, h) * 0.48;
        const ringAlpha = (1 - pulsePhase) * 0.28 * ringMix;
        ctx.strokeStyle = `rgba(${coreCss}, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 2. 3D Starfield & Chromatic Warp Streaks
    const stars = ensureHyperspaceStars();
    const trailFactor = Math.min(0.24, speed * 0.095);

    for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.pz = s.z;
        s.z -= speed * dt;
        if (s.z <= 0.04) {
            s.z = 0.96 + (i % 7) * 0.008;
            s.pz = s.z;
            continue;
        }

        const sx = cx + (s.x / s.z) * focal;
        const sy = cy + (s.y / s.z) * focal;
        if (sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) {
            s.z = 0.96;
            s.pz = s.z;
            continue;
        }

        const depth = Math.max(0, Math.min(1, 1 - s.z));
        // Safe reading zone attenuation in center corridor
        const nx = sx / w;
        const ny = sy / h;
        const centerDist = Math.hypot((nx - 0.5) * 1.45, (ny - 0.48) * 1.35);
        const safeAlpha = 0.36 + Math.min(1, centerDist) * 0.64;
        const alpha = Math.min(0.95, (0.18 + depth * depth * 0.82) * safeAlpha);

        const streakZ = Math.min(1.0, s.z + trailFactor);
        const px = cx + (s.x / streakZ) * focal;
        const py = cy + (s.y / streakZ) * focal;
        const streakLen = Math.hypot(sx - px, sy - py);

        const starRgb = s.hueSlot > 0.68 ? starCss : (s.hueSlot > 0.30 ? coreCss : '226, 238, 255');

        if (streakLen > 2.2) {
            // Subtle chromatic RGB split on fast outer-ring warp streaks!
            if (mStream > 0.12 && depth > 0.48 && streakLen > 12) {
                ctx.lineWidth = Math.max(0.9, s.size * depth * 1.15);
                ctx.strokeStyle = `rgba(${coreCss}, ${(alpha * 0.42 * mStream).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(px - 1.4, py);
                ctx.lineTo(sx - 1.4, sy);
                ctx.stroke();
                ctx.strokeStyle = `rgba(${accCss}, ${(alpha * 0.40 * mStream).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(px + 1.4, py);
                ctx.lineTo(sx + 1.4, sy);
                ctx.stroke();
            }

            ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(0.85, s.size * (0.45 + depth * 1.35));
            ctx.strokeStyle = `rgba(${starRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(sx, sy);
            ctx.stroke();
        } else {
            const rad = Math.max(0.65, s.size * (0.45 + depth * 1.2));
            ctx.fillStyle = `rgba(${starRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, rad, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 3. Click Shockwaves & Tool Radar Rings
    const ripples = agyWallpaperState.ripples || [];
    for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.age = ((nowMs || 0) - rp.born) * 0.001;
        if (rp.age > 1.5) {
            ripples.splice(r, 1);
            continue;
        }
        const prog = rp.age / 1.5;
        const rad = 12 + (1 - Math.pow(1 - prog, 3)) * 220;
        ctx.strokeStyle = `rgba(${pal.glowRgb}, ${((1 - prog) * 0.36).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, 2.2 * (1 - prog));
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.restore();
}

function getPerfNow() {
    return typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
}

function renderKyotoRainFrame(nowMs) {
    const ctx = agyWallpaperState.ctx;
    const w = agyWallpaperState.width || 1440;
    const h = agyWallpaperState.height || 810;
    if (!ctx || !w || !h) return;

    const pal = resolveWallpaperPalette(agyWallpaperState.accent, agyWallpaperState.themeId);
    const t = ((nowMs || 0) - agyWallpaperState.startTs) * 0.001;
    if (!agyWallpaperState.rainDrops || agyWallpaperState.rainDrops.length !== 110) {
        const rand = createSeededRand(551234);
        const drops = [];
        for (let i = 0; i < 110; i++) {
            const depth = 0.30 + rand() * 0.70;
            drops.push({
                x: rand() * (w + 180),
                y: rand() * h,
                len: 18 + depth * 46,
                speed: 220 + depth * 360,
                depth,
                alt: rand() > 0.52
            });
        }
        agyWallpaperState.rainDrops = drops;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Calm distant Kyoto street lantern reflections along the bottom mist (zero mouse movement)
    const lanterns = [
        { x: w * 0.16, y: h * 0.90, rx: w * 0.24, ry: h * 0.28, c: `rgba(${pal.rgb}, 0.34)` },
        { x: w * 0.52, y: h * 0.94, rx: w * 0.30, ry: h * 0.26, c: pal.prismB, a: 0.24 },
        { x: w * 0.84, y: h * 0.88, rx: w * 0.24, ry: h * 0.30, c: pal.prismC, a: 0.26 }
    ];
    for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i];
        const breath = 0.88 + 0.12 * Math.sin(t * 0.65 + i * 2.1);
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.scale(1, l.ry / l.rx);
        if (l.a !== undefined) ctx.globalAlpha = l.a * breath;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, l.rx);
        g.addColorStop(0, l.c);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, l.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Gentle diagonal neon raindrops with Safe Reading Zone center attenuation
    const dt = 0.032;
    const slopeX = -0.18;
    const drops = agyWallpaperState.rainDrops;
    ctx.lineCap = 'round';
    for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.y += d.speed * dt;
        d.x += d.speed * slopeX * dt;
        if (d.y - d.len > h) {
            d.y = -d.len - Math.random() * 80;
            d.x = Math.random() * (w + 220);
        }
        const nx = d.x / w;
        const ny = d.y / h;
        const centerX = Math.max(0, 1 - Math.abs(nx - 0.5) / 0.30);
        const centerY = ny > 0.08 && ny < 0.82 ? 1 : 0;
        const safeScale = 1 - centerX * centerY * 0.64;
        const alpha = (0.14 + d.depth * 0.34) * safeScale;
        ctx.strokeStyle = d.alt ? `rgba(${pal.glowRgb}, ${alpha.toFixed(3)})` : `rgba(${pal.rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.65 + d.depth * 0.9;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * slopeX, d.y - d.len);
        ctx.stroke();
    }
    ctx.restore();
}

function renderDeepBiolumeFrame(nowMs) {
    const ctx = agyWallpaperState.ctx;
    const w = agyWallpaperState.width || 1440;
    const h = agyWallpaperState.height || 810;
    if (!ctx || !w || !h) return;

    const pal = resolveWallpaperPalette(agyWallpaperState.accent, agyWallpaperState.themeId);
    const t = ((nowMs || 0) - agyWallpaperState.startTs) * 0.001;
    if (!agyWallpaperState.biolumeSpores || agyWallpaperState.biolumeSpores.length !== 64) {
        const rand = createSeededRand(883102);
        const spores = [];
        for (let i = 0; i < 64; i++) {
            const depth = 0.25 + rand() * 0.75;
            spores.push({
                x: rand() * w,
                y: rand() * h,
                r: 1.1 + depth * 2.6,
                vy: -(6 + depth * 14),
                phase: rand() * Math.PI * 2,
                sway: 10 + rand() * 20,
                alt: rand() > 0.45
            });
        }
        agyWallpaperState.biolumeSpores = spores;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Slow deep-sea bioluminescent caustic currents (no cursor interaction)
    for (let i = 0; i < 3; i++) {
        const cx = w * (0.22 + i * 0.28) + Math.sin(t * (0.18 + i * 0.05) + i) * w * 0.06;
        const cy = h * (0.28 + (i % 2) * 0.42) + Math.cos(t * (0.16 + i * 0.04)) * h * 0.07;
        const rad = Math.max(w, h) * (0.26 + i * 0.05);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, i === 1 ? `rgba(${pal.glowRgb}, 0.22)` : `rgba(${pal.rgb}, 0.24)`);
        g.addColorStop(0.55, `rgba(${pal.rgb}, 0.06)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    }

    const dt = 0.032;
    const spores = agyWallpaperState.biolumeSpores;
    for (let i = 0; i < spores.length; i++) {
        const s = spores[i];
        s.phase += 0.65 * dt;
        s.y += s.vy * dt;
        const drawX = s.x + Math.sin(s.phase) * s.sway;
        if (s.y < -20) {
            s.y = h + 20;
            s.x = Math.random() * w;
        }
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase * 1.4));
        const haloR = s.r * 5.2;
        const rgb = s.alt ? pal.glowRgb : pal.rgb;
        const g = ctx.createRadialGradient(drawX, s.y, 0, drawX, s.y, haloR);
        g.addColorStop(0, `rgba(255, 255, 255, ${(0.55 * pulse).toFixed(3)})`);
        g.addColorStop(0.32, `rgba(${rgb}, ${(0.42 * pulse).toFixed(3)})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(drawX, s.y, haloR, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

function renderLiveWallpaperFrame(ts) {
    if (agyWallpaperState.mode === 'aether-cipher') {
        renderAetherCipherFrame(ts);
        return;
    }
    if (agyWallpaperState.mode === 'hyperspace-warp') {
        renderHyperspaceWarpFrame(ts);
        return;
    }
    if (agyWallpaperState.mode === 'kyoto-rain') {
        renderKyotoRainFrame(ts);
        return;
    }
    if (agyWallpaperState.mode === 'deep-biolume') {
        renderDeepBiolumeFrame(ts);
        return;
    }
    if (agyWallpaperState.mode === 'neural-matrix' && typeof renderNeuralMatrixFrame === 'function') {
        renderNeuralMatrixFrame(
            agyWallpaperState.ctx,
            agyWallpaperState.width || 1440,
            agyWallpaperState.height || 810,
            ts,
            agyWallpaperState,
            resolveWallpaperPalette(agyWallpaperState.accent, agyWallpaperState.themeId)
        );
        return;
    }
    renderOpticalPrismFrame(ts);
}

function opticalPrismTick(ts) {
    if (!agyWallpaperState.running) return;
    // Cap cleanly at ~30fps for ultra-low CPU usage
    if (!agyWallpaperState.lastFrameTs || ts - agyWallpaperState.lastFrameTs >= 32) {
        agyWallpaperState.lastFrameTs = ts;
        try { renderLiveWallpaperFrame(ts); } catch {}
    }
    if (typeof requestAnimationFrame === 'function') {
        agyWallpaperState.rafId = requestAnimationFrame(opticalPrismTick);
    }
}

function destroyWallpaperLayer() {
    stopOpticalPrismLoop();
    if (typeof window !== 'undefined') {
        if (agyWallpaperState.onResize) window.removeEventListener('resize', agyWallpaperState.onResize);
        if (agyWallpaperState.onMouseMove) window.removeEventListener('mousemove', agyWallpaperState.onMouseMove);
        if (agyWallpaperState.onMouseLeave) window.removeEventListener('mouseleave', agyWallpaperState.onMouseLeave);
        if (agyWallpaperState.onMouseDown) window.removeEventListener('mousedown', agyWallpaperState.onMouseDown);
    }
    agyWallpaperState.onResize = null;
    agyWallpaperState.onMouseMove = null;
    agyWallpaperState.onMouseLeave = null;
    agyWallpaperState.onMouseDown = null;
    agyWallpaperState.canvas = null;
    agyWallpaperState.ctx = null;
    agyWallpaperState.ripples = [];
    agyWallpaperState.warpColorInit = false;
    if (typeof document !== 'undefined') {
        if (agyWallpaperState.onVisibility) {
            document.removeEventListener('visibilitychange', agyWallpaperState.onVisibility);
            agyWallpaperState.onVisibility = null;
        }
        const el = document.getElementById('antigravity-studio-wallpaper-layer');
        if (el) el.remove();
    }
    agyWallpaperState.mode = 'none';
}

function shouldPauseCanvasVisuals() {
    if (typeof document !== 'undefined' && document.hidden) return true;
    if (agyWallpaperState.pauseOnBlur && typeof agyIsWindowActive === 'function' && !agyIsWindowActive()) {
        return true;
    }
    return false;
}

function syncVisualActivityPause() {
    const pauseNow = shouldPauseCanvasVisuals();
    if (pauseNow) {
        stopOpticalPrismLoop();
        agyFxState.paused = true;
        stopFxLoop();
        return;
    }
    if (!prefersReducedMotion() && AGY_LIVE_WALLPAPER_MODES.has(agyWallpaperState.mode) && agyWallpaperState.canvas && !agyWallpaperState.running) {
        agyWallpaperState.running = true;
        agyWallpaperState.lastFrameTs = 0;
        if (typeof requestAnimationFrame === 'function') {
            agyWallpaperState.rafId = requestAnimationFrame(opticalPrismTick);
        }
    }
    agyFxState.paused = false;
    if (!prefersReducedMotion() && agyFxState.canvas && (AGY_CANVAS_AMBIENT_MODES.has(agyFxState.mode) || agyFxState.sparks.length > 0 || agyFxState.ripples.length > 0)) {
        wakeFxLoop();
    }
}

function mountWallpaperLayer(cfg) {
    if (typeof document === 'undefined' || !document.body || !isTopBrowserWindow()) return;
    const mode = cfg.wallpaper || 'none';
    const accent = cfg.accent || 'blue';
    const activeTheme = getThemePreset(cfg.theme, cfg);
    const isLight = Boolean(activeTheme && activeTheme.isLight);
    agyWallpaperState.isLight = isLight;
    agyWallpaperState.themeId = activeTheme ? activeTheme.id : 'default';
    agyWallpaperState.pauseOnBlur = cfg.pauseFxOnBlur !== false;

    if (typeof agySubscribeWindowActivity === 'function') {
        agySubscribeWindowActivity('visual-fx', syncVisualActivityPause);
    }

    if (mode === 'none') {
        destroyWallpaperLayer();
        return;
    }

    if (AGY_LIVE_WALLPAPER_MODES.has(mode)) {
        const existing = document.getElementById('antigravity-studio-wallpaper-layer');
        if (existing && agyWallpaperState.mode === mode && agyWallpaperState.canvas) {
            agyWallpaperState.accent = accent;
            agyWallpaperState.isLight = isLight;
            if (prefersReducedMotion()) renderLiveWallpaperFrame(getPerfNow());
            else syncVisualActivityPause();
            return;
        }
        destroyWallpaperLayer();
        const layer = document.createElement('div');
        layer.id = 'antigravity-studio-wallpaper-layer';
        layer.setAttribute('aria-hidden', 'true');
        layer.setAttribute('data-wp-mode', mode);
        layer.setAttribute('data-wp-animated', '0');

        const canvas = document.createElement('canvas');
        canvas.id = 'antigravity-studio-wallpaper-canvas';
        canvas.className = 'agy-wp-media';
        layer.appendChild(canvas);
        document.body.appendChild(layer);

        agyWallpaperState.mode = mode;
        agyWallpaperState.accent = accent;
        agyWallpaperState.canvas = canvas;
        agyWallpaperState.ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
        agyWallpaperState.startTs = getPerfNow();
        agyWallpaperState.lastFrameTs = 0;
        resizeOpticalPrismCanvas();

        agyWallpaperState.onResize = () => {
            resizeOpticalPrismCanvas();
            if (prefersReducedMotion()) renderLiveWallpaperFrame(getPerfNow());
        };
        agyWallpaperState.onMouseDown = (ev) => {
            if (!ev) return;
            // Do not fire background shockwave ripples when clicking buttons, settings, inputs, or sidebar items
            const t = ev.target;
            if (t && t.closest && t.closest('button, a, input, textarea, select, [role="button"], [role="switch"], [role="tab"], [role="option"], [data-agy-native-settings="1"], [data-testid="settings-sidebar"], aside, nav, [id^="antigravity-studio-"]')) {
                return;
            }
            if (agyWallpaperState.ripples.length >= 4) agyWallpaperState.ripples.shift();
            agyWallpaperState.ripples.push({ x: ev.clientX, y: ev.clientY, born: getPerfNow(), age: 0 });
        };
        agyWallpaperState.onVisibility = () => syncVisualActivityPause();

        if (typeof window !== 'undefined') {
            window.addEventListener('resize', agyWallpaperState.onResize, { passive: true });
            window.addEventListener('mousedown', agyWallpaperState.onMouseDown, { passive: true });
        }
        document.addEventListener('visibilitychange', agyWallpaperState.onVisibility);

        if (prefersReducedMotion() || shouldPauseCanvasVisuals() || typeof requestAnimationFrame !== 'function') {
            renderLiveWallpaperFrame(agyWallpaperState.startTs + 4200);
            return;
        }
        agyWallpaperState.running = true;
        agyWallpaperState.rafId = requestAnimationFrame(opticalPrismTick);
        return;
    }

    if (mode === 'custom') {
        const meta = readStoredCustomWallpaper();
        if (!meta) {
            destroyWallpaperLayer();
            return;
        }
        const existing = document.getElementById('antigravity-studio-wallpaper-layer');
        if (existing && agyWallpaperState.mode === 'custom' && existing.getAttribute('data-wp-src') === (meta.objectUrl || meta.name)) {
            return;
        }
        destroyWallpaperLayer();
        const layer = document.createElement('div');
        layer.id = 'antigravity-studio-wallpaper-layer';
        layer.setAttribute('aria-hidden', 'true');
        layer.setAttribute('data-wp-mode', 'custom');
        layer.setAttribute('data-wp-src', meta.objectUrl || meta.name);
        layer.setAttribute('data-wp-animated', meta.kind === 'video' ? '0' : '1');

        if (meta.kind === 'video' && meta.objectUrl) {
            const vid = document.createElement('video');
            vid.id = 'antigravity-studio-wallpaper-video';
            vid.className = 'agy-wp-media';
            vid.src = meta.objectUrl;
            vid.autoplay = true;
            vid.loop = true;
            vid.muted = true;
            vid.playsInline = true;
            layer.appendChild(vid);
            agyWallpaperState.onVisibility = () => {
                try {
                    if (document.hidden) vid.pause();
                    else if (!prefersReducedMotion()) vid.play().catch(() => {});
                } catch {}
            };
            document.addEventListener('visibilitychange', agyWallpaperState.onVisibility);
            if (!prefersReducedMotion() && typeof vid.play === 'function') {
                try { vid.play().catch(() => {}); } catch {}
            }
        } else if (meta.dataUrl) {
            const img = document.createElement('img');
            img.id = 'antigravity-studio-wallpaper-img';
            img.className = 'agy-wp-media';
            img.alt = '';
            img.src = meta.dataUrl;
            layer.appendChild(img);
        }
        document.body.appendChild(layer);
        agyWallpaperState.mode = 'custom';
        return;
    }

    // Built-in procedural scenic wallpaper (rendered once to canvas — 0% ongoing JS CPU!)
    const existing = document.getElementById('antigravity-studio-wallpaper-layer');
    const nextThemeId = activeTheme ? activeTheme.id : 'default';
    if (existing && agyWallpaperState.mode === mode && agyWallpaperState.accent === accent && existing.getAttribute('data-wp-theme') === nextThemeId) {
        return;
    }

    destroyWallpaperLayer();
    const layer = document.createElement('div');
    layer.id = 'antigravity-studio-wallpaper-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.setAttribute('data-wp-mode', mode);
    layer.setAttribute('data-wp-theme', nextThemeId);
    layer.setAttribute('data-wp-animated', '1');

    const canvas = document.createElement('canvas');
    canvas.id = 'antigravity-studio-wallpaper-canvas';
    canvas.className = 'agy-wp-media';
    canvas.width = 1600;
    canvas.height = 900;
    layer.appendChild(canvas);
    document.body.appendChild(layer);

    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (ctx) {
        const pal = resolveWallpaperPalette(accent, nextThemeId);
        if (mode === 'prism-waves') renderPrismWavesWallpaper(ctx, 1600, 900, pal);
        else if (mode === 'deep-nebula') renderDeepNebulaWallpaper(ctx, 1600, 900, pal);
        else if (mode === 'synth-grid') renderSynthGridWallpaper(ctx, 1600, 900, pal);
    }

    agyWallpaperState.mode = mode;
    agyWallpaperState.accent = accent;
}

function destroySpecularGlass() {
    agySpecularState.active = false;
    if (agySpecularState.rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(agySpecularState.rafId);
    }
    agySpecularState.rafId = 0;
    if (agySpecularState.lastEl && typeof agySpecularState.lastEl.removeAttribute === 'function') {
        try { agySpecularState.lastEl.removeAttribute('data-agy-specular'); } catch {}
    }
    agySpecularState.lastEl = null;
    agySpecularState.pendingTarget = null;
    if (typeof window !== 'undefined') {
        if (agySpecularState.onMove) window.removeEventListener('pointermove', agySpecularState.onMove);
        if (agySpecularState.onLeave) window.removeEventListener('pointerleave', agySpecularState.onLeave);
    }
    agySpecularState.onMove = null;
    agySpecularState.onLeave = null;
}

function mountSpecularGlass(enabled) {
    if (typeof document === 'undefined' || !document.body || !isTopBrowserWindow()) return;
    if (!enabled || prefersReducedMotion()) {
        destroySpecularGlass();
        return;
    }
    if (agySpecularState.active) return;
    agySpecularState.active = true;

    const SPECULAR_SEL = '.agy-card, .agy-ns-card, #antigravity-studio-stats-pop, #antigravity-studio-chips-pop, #antigravity-studio-bm-drawer';
    const flush = () => {
        agySpecularState.rafId = 0;
        if (!agySpecularState.active) return;
        const t = agySpecularState.pendingTarget;
        const host = t && t.nodeType === 1 && typeof t.closest === 'function' ? t.closest(SPECULAR_SEL) : null;
        if (agySpecularState.lastEl && agySpecularState.lastEl !== host) {
            try { agySpecularState.lastEl.removeAttribute('data-agy-specular'); } catch {}
            agySpecularState.lastEl = null;
        }
        if (host && typeof host.getBoundingClientRect === 'function') {
            const r = host.getBoundingClientRect();
            if (r && r.width > 0 && r.height > 0) {
                host.setAttribute('data-agy-specular', '1');
                if (host.style && typeof host.style.setProperty === 'function') {
                    host.style.setProperty('--agy-sx', `${Math.round(agySpecularState.pendingX - r.left)}px`);
                    host.style.setProperty('--agy-sy', `${Math.round(agySpecularState.pendingY - r.top)}px`);
                }
                agySpecularState.lastEl = host;
            }
        }
    };

    agySpecularState.onMove = (ev) => {
        if (!ev || !agySpecularState.active) return;
        agySpecularState.pendingX = ev.clientX;
        agySpecularState.pendingY = ev.clientY;
        agySpecularState.pendingTarget = ev.target;
        if (typeof requestAnimationFrame === 'function') {
            if (!agySpecularState.rafId) agySpecularState.rafId = requestAnimationFrame(flush);
        } else {
            flush();
        }
    };
    agySpecularState.onLeave = () => {
        if (agySpecularState.lastEl) {
            try { agySpecularState.lastEl.removeAttribute('data-agy-specular'); } catch {}
            agySpecularState.lastEl = null;
        }
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('pointermove', agySpecularState.onMove, { passive: true });
        window.addEventListener('pointerleave', agySpecularState.onLeave, { passive: true });
    }
}

function destroyCrtOverlay() {
    if (typeof document !== 'undefined') {
        const el = document.getElementById('antigravity-studio-crt-layer');
        if (el) el.remove();
    }
}

function mountCrtOverlay(crtMode) {
    if (typeof document === 'undefined' || !document.body || !isTopBrowserWindow()) return;
    if (crtMode !== 'crt-retro') {
        destroyCrtOverlay();
        return;
    }
    if (document.getElementById('antigravity-studio-crt-layer')) return;
    const layer = document.createElement('div');
    layer.id = 'antigravity-studio-crt-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
}

function destroyFilmGrainOverlay() {
    if (typeof document !== 'undefined') {
        const el = document.getElementById('antigravity-studio-grain-layer');
        if (el) el.remove();
    }
}

function mountFilmGrainOverlay(enabled) {
    if (typeof document === 'undefined' || !document.body || !isTopBrowserWindow()) return;
    if (!enabled) {
        destroyFilmGrainOverlay();
        return;
    }
    if (document.getElementById('antigravity-studio-grain-layer')) return;
    const layer = document.createElement('div');
    layer.id = 'antigravity-studio-grain-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
}

function destroyAmbientFx() {
    agyFxState.mode = 'none';
    agyFxState.cursorGlow = false;
    agyFxState.typingSparks = false;
    agyFxState.composerGlow = false;
    destroyWallpaperLayer();
    destroyAuroraLayer();
    destroyCanvasFx();
    destroyComposerAura();
    destroySpecularGlass();
    destroyCrtOverlay();
    destroyFilmGrainOverlay();
}

function seedParticles(mode, count, width, height) {
    const list = [];
    const w = Math.max(width || 1280, 320);
    const h = Math.max(height || 720, 240);
    for (let i = 0; i < count; i++) {
        if (mode === 'fireflies') {
            const sizeBias = Math.pow(Math.random(), 1.45);
            const x = Math.random() * w;
            const y = Math.random() * h;
            list.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 16,
                vy: (Math.random() - 0.5) * 14,
                r: 0.9 + sizeBias * 1.7,
                glowR: 6 + sizeBias * 13,
                phase: Math.random() * Math.PI * 2,
                phaseSpeed: 0.7 + Math.random() * 1.05,
                driftAngle: Math.random() * Math.PI * 2,
                driftSpeed: 0.25 + Math.random() * 0.45,
                warm: Math.random() < 0.48,
                trail: [{ x, y }, { x, y }, { x, y }]
            });
        } else if (mode === 'stardust') {
            const depth = 0.28 + Math.random() * 0.72;
            list.push({
                x: Math.random() * w,
                y: Math.random() * h,
                depth,
                r: 0.8 + depth * 1.9,
                vy: -(6 + depth * 16),
                swayPhase: Math.random() * Math.PI * 2,
                swayAmp: 6 + depth * 12,
                twinklePhase: Math.random() * Math.PI * 2,
                twinkleSpeed: 0.6 + Math.random() * 0.9,
                sparkle: depth > 0.76 && Math.random() < 0.38
            });
        } else if (mode === 'constellation') {
            const angle = Math.random() * Math.PI * 2;
            const speed = 7 + Math.random() * 13;
            list.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                r: 1.1 + Math.random() * 1.5,
                phase: Math.random() * Math.PI * 2,
                phaseSpeed: 0.5 + Math.random() * 0.9
            });
        } else if (mode === 'sakura') {
            const depth = 0.35 + Math.random() * 0.65;
            list.push({
                x: Math.random() * w,
                y: Math.random() * h,
                depth,
                vx: -(8 + depth * 14),
                vy: 14 + depth * 22,
                size: 4.5 + depth * 5.5,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 1.3,
                flip: Math.random() * Math.PI * 2,
                flipSpeed: 1.2 + Math.random() * 1.6,
                swayPhase: Math.random() * Math.PI * 2,
                roseTint: Math.random() < 0.65
            });
        }
    }
    return list;
}

function resizeFxCanvas() {
    if (!agyFxState.canvas || typeof window === 'undefined') return;
    const w = Math.max(window.innerWidth || 1280, 1);
    const h = Math.max(window.innerHeight || 720, 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    agyFxState.width = w;
    agyFxState.height = h;
    agyFxState.dpr = dpr;
    agyFxState.canvas.width = Math.round(w * dpr);
    agyFxState.canvas.height = Math.round(h * dpr);
    if (agyFxState.ctx && typeof agyFxState.ctx.setTransform === 'function') {
        agyFxState.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
}

function spawnSparks(x, y, count, boost) {
    if (!agyFxState.canvas) return;
    const cap = 72;
    for (let i = 0; i < count; i++) {
        if (agyFxState.sparks.length >= cap) agyFxState.sparks.shift();
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * (boost ? Math.PI * 1.4 : Math.PI * 0.9);
        const speed = (boost ? 48 : 26) + Math.random() * (boost ? 64 : 36);
        agyFxState.sparks.push({
            x: x + (Math.random() - 0.5) * 8,
            y: y + (Math.random() - 0.5) * 4,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (boost ? 14 : 6),
            r: 1.0 + Math.random() * (boost ? 1.8 : 1.2),
            life: 0,
            maxLife: (boost ? 0.58 : 0.42) + Math.random() * 0.25,
            warm: Math.random() < 0.35
        });
    }
    agyFxState.lastInteractionTs = Date.now();
    wakeFxLoop();
}

function getCaretScreenPoint(target) {
    try {
        if (typeof window !== 'undefined' && typeof window.getSelection === 'function') {
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
                const range = sel.getRangeAt(0).cloneRange();
                range.collapse(true);
                const rects = range.getClientRects && range.getClientRects();
                const r = (rects && rects.length > 0) ? rects[0] : range.getBoundingClientRect();
                if (r && (r.left > 0 || r.top > 0)) {
                    return { x: r.left, y: r.top + (r.height || 14) * 0.5 };
                }
            }
        }
    } catch {}
    if (target && typeof target.getBoundingClientRect === 'function') {
        const tr = target.getBoundingClientRect();
        if (tr.width > 0) {
            return { x: tr.left + Math.min(tr.width * 0.35, 180), y: tr.top + Math.min(tr.height * 0.5, 22) };
        }
    }
    return null;
}

function renderFxFrame(dtSec) {
    const ctx = agyFxState.ctx;
    if (!ctx) return;
    const w = agyFxState.width;
    const h = agyFxState.height;
    const palette = getAccentPalette(agyFxState.accent);
    const intensityCfg = AGY_FX_INTENSITY_CONFIG[agyFxState.intensity] || AGY_FX_INTENSITY_CONFIG.medium;
    const alphaScale = intensityCfg.alpha;
    const particles = agyFxState.particles;

    ctx.clearRect(0, 0, w, h);

    // 1. Ambient Scene
    if (agyFxState.mode === 'fireflies') {
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.driftAngle += (Math.random() - 0.5) * 0.9 * dtSec + p.driftSpeed * 0.25 * dtSec;
            p.vx += Math.cos(p.driftAngle) * 12 * dtSec;
            p.vy += Math.sin(p.driftAngle) * 12 * dtSec;

            if (agyFxState.mouseActive) {
                const dx = p.x - agyFxState.mouseX;
                const dy = p.y - agyFxState.mouseY;
                const distSq = dx * dx + dy * dy;
                if (distSq > 4 && distSq < 16900) {
                    const dist = Math.sqrt(distSq);
                    const force = ((130 - dist) / 130) * 65 * dtSec;
                    p.vx += (dx / dist) * force;
                    p.vy += (dy / dist) * force;
                }
            }

            const damp = Math.pow(0.45, dtSec);
            p.vx *= damp;
            p.vy *= damp;
            p.x += p.vx * dtSec;
            p.y += p.vy * dtSec;

            const pad = 28;
            let wrapped = false;
            if (p.x < -pad) { p.x = w + pad; wrapped = true; }
            else if (p.x > w + pad) { p.x = -pad; wrapped = true; }
            if (p.y < -pad) { p.y = h + pad; wrapped = true; }
            else if (p.y > h + pad) { p.y = -pad; wrapped = true; }

            if (wrapped) {
                for (let t = 0; t < p.trail.length; t++) { p.trail[t].x = p.x; p.trail[t].y = p.y; }
            } else if (dtSec > 0) {
                const recycled = p.trail.pop();
                if (recycled) {
                    recycled.x = p.x;
                    recycled.y = p.y;
                    p.trail.unshift(recycled);
                } else {
                    p.trail.unshift({ x: p.x, y: p.y });
                }
            }

            p.phase += p.phaseSpeed * dtSec;
            const pulse = 0.24 + 0.76 * (0.5 + 0.5 * Math.sin(p.phase));
            const glowAlpha = 0.36 * pulse * alphaScale;
            const coreAlpha = 0.85 * pulse * alphaScale;
            const rgb = p.warm ? '255, 224, 148' : palette.rgb;
            const coreRgb = p.warm ? '255, 248, 224' : palette.glowRgb;
            const haloR = p.glowR * (0.82 + 0.28 * pulse);

            // Soft gossamer tail
            if (p.trail.length > 1) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                for (let t = 1; t < p.trail.length; t++) {
                    ctx.lineTo(p.trail[t].x, p.trail[t].y);
                }
                ctx.strokeStyle = `rgba(${rgb}, ${(glowAlpha * 0.45).toFixed(3)})`;
                ctx.lineWidth = Math.max(0.8, p.r * 0.75);
                ctx.lineCap = 'round';
                ctx.stroke();
            }

            drawCachedGlowSprite(ctx, p.x, p.y, haloR, coreRgb, rgb, Math.min(coreAlpha, 0.92));

            ctx.fillStyle = `rgba(255, 255, 255, ${(coreAlpha * 0.85).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * (0.8 + 0.25 * pulse), 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (agyFxState.mode === 'stardust') {
        const pxShift = agyFxState.mouseActive ? (agyFxState.mouseX - w * 0.5) * 0.018 : 0;
        const pyShift = agyFxState.mouseActive ? (agyFxState.mouseY - h * 0.5) * 0.014 : 0;

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.swayPhase += 0.55 * dtSec;
            p.twinklePhase += p.twinkleSpeed * dtSec;
            p.y += p.vy * dtSec;
            p.x += Math.sin(p.swayPhase) * p.swayAmp * 0.35 * dtSec;

            if (p.y < -18) { p.y = h + 18; p.x = Math.random() * w; }
            if (p.x < -18) p.x = w + 18;
            else if (p.x > w + 18) p.x = -18;

            const drawX = p.x + pxShift * p.depth;
            const drawY = p.y + pyShift * p.depth;
            const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(p.twinklePhase));
            const a = (0.24 + p.depth * 0.56) * twinkle * alphaScale;
            const haloR = p.r * 3.6;

            drawCachedGlowSprite(ctx, drawX, drawY, haloR, palette.glowRgb, palette.rgb, Math.min(a * 1.1, 0.92));

            if (p.sparkle && twinkle > 0.72) {
                const arm = p.r * 2.8 * twinkle;
                ctx.strokeStyle = `rgba(255, 255, 255, ${(a * 0.58).toFixed(3)})`;
                ctx.lineWidth = 0.75;
                ctx.beginPath();
                ctx.moveTo(drawX - arm, drawY);
                ctx.lineTo(drawX + arm, drawY);
                ctx.moveTo(drawX, drawY - arm);
                ctx.lineTo(drawX, drawY + arm);
                ctx.stroke();
            }
        }
    } else if (agyFxState.mode === 'constellation') {
        const linkDist = 142;
        const linkDistSq = linkDist * linkDist;
        const mouseDist = 185;
        const mouseDistSq = mouseDist * mouseDist;

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx * dtSec;
            p.y += p.vy * dtSec;
            p.phase += p.phaseSpeed * dtSec;
            if (p.x < 0) { p.x = 0; p.vx = Math.abs(p.vx); }
            else if (p.x > w) { p.x = w; p.vx = -Math.abs(p.vx); }
            if (p.y < 0) { p.y = 0; p.vy = Math.abs(p.vy); }
            else if (p.y > h) { p.y = h; p.vy = -Math.abs(p.vy); }
        }

        ctx.lineWidth = 0.8;
        for (let i = 0; i < particles.length; i++) {
            const a = particles[i];
            for (let j = i + 1; j < particles.length; j++) {
                const b = particles[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const d2 = dx * dx + dy * dy;
                if (d2 < linkDistSq) {
                    const ratio = 1 - Math.sqrt(d2) / linkDist;
                    ctx.strokeStyle = `rgba(${palette.rgb}, ${(ratio * 0.28 * alphaScale).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
            if (agyFxState.mouseActive) {
                const mdx = a.x - agyFxState.mouseX;
                const mdy = a.y - agyFxState.mouseY;
                const md2 = mdx * mdx + mdy * mdy;
                if (md2 < mouseDistSq) {
                    const mRatio = 1 - Math.sqrt(md2) / mouseDist;
                    ctx.strokeStyle = `rgba(${palette.glowRgb}, ${(mRatio * 0.44 * alphaScale).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(agyFxState.mouseX, agyFxState.mouseY);
                    ctx.stroke();
                }
            }
        }

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const glow = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase));
            const haloR = p.r * 4.5;
            drawCachedGlowSprite(ctx, p.x, p.y, haloR, palette.glowRgb, palette.rgb, 0.82 * glow * alphaScale);
        }
    } else if (agyFxState.mode === 'sakura') {
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.swayPhase += 0.9 * dtSec;
            p.rot += p.rotSpeed * dtSec;
            p.flip += p.flipSpeed * dtSec;
            p.x += (p.vx + Math.sin(p.swayPhase) * 14) * dtSec;
            p.y += p.vy * dtSec;

            if (agyFxState.mouseActive) {
                const dx = p.x - agyFxState.mouseX;
                const dy = p.y - agyFxState.mouseY;
                const d2 = dx * dx + dy * dy;
                if (d2 > 4 && d2 < 14400) {
                    const d = Math.sqrt(d2);
                    const push = ((120 - d) / 120) * 58 * dtSec;
                    p.x += (dx / d) * push;
                    p.y += (dy / d) * push * 0.6;
                }
            }

            if (p.y > h + 24) { p.y = -20; p.x = Math.random() * (w + 180); }
            if (p.x < -24) { p.x = w + 20; p.y = Math.random() * h * 0.8; }

            const flipScale = 0.32 + 0.68 * Math.abs(Math.cos(p.flip));
            const alpha = (0.32 + p.depth * 0.44) * alphaScale;
            const rgb = p.roseTint ? '253, 164, 195' : palette.glowRgb;
            const edgeRgb = p.roseTint ? '244, 114, 182' : palette.rgb;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.scale(1, flipScale);
            const s = p.size;
            const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.4);
            grad.addColorStop(0, `rgba(255, 240, 246, ${(alpha * 0.95).toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(${rgb}, ${(alpha * 0.72).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${edgeRgb}, ${(alpha * 0.12).toFixed(3)})`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, -s);
            ctx.quadraticCurveTo(s * 0.95, -s * 0.35, s * 0.55, s * 0.75);
            ctx.quadraticCurveTo(0, s * 0.38, -s * 0.55, s * 0.75);
            ctx.quadraticCurveTo(-s * 0.95, -s * 0.35, 0, -s);
            ctx.fill();
            ctx.restore();
        }
    }

    // 2. Optical Cursor Spotlight + Click Ripples
    if (agyFxState.cursorGlow && agyFxState.mouseActive) {
        if (agyFxState.glowX < -1000) {
            agyFxState.glowX = agyFxState.mouseX;
            agyFxState.glowY = agyFxState.mouseY;
        } else {
            const follow = 1 - Math.pow(0.0012, dtSec || 0.016);
            agyFxState.glowX += (agyFxState.mouseX - agyFxState.glowX) * follow;
            agyFxState.glowY += (agyFxState.mouseY - agyFxState.glowY) * follow;
        }
        const spotR = 155;
        const spot = ctx.createRadialGradient(agyFxState.glowX, agyFxState.glowY, 0, agyFxState.glowX, agyFxState.glowY, spotR);
        spot.addColorStop(0, `rgba(${palette.glowRgb}, 0.16)`);
        spot.addColorStop(0.35, `rgba(${palette.rgb}, 0.075)`);
        spot.addColorStop(1, `rgba(${palette.rgb}, 0)`);
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.arc(agyFxState.glowX, agyFxState.glowY, spotR, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = agyFxState.ripples.length - 1; i >= 0; i--) {
        const rp = agyFxState.ripples[i];
        rp.life += dtSec;
        if (rp.life >= rp.maxLife) {
            agyFxState.ripples.splice(i, 1);
            continue;
        }
        const t = rp.life / rp.maxLife;
        const easeOut = 1 - Math.pow(1 - t, 3);
        const rad = 4 + easeOut * 44;
        const a = (1 - t) * 0.48;
        ctx.strokeStyle = `rgba(${palette.glowRgb}, ${a.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, 1.8 * (1 - t));
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 3. Micro-Sparks (Typing + Cursor Motion)
    for (let i = agyFxState.sparks.length - 1; i >= 0; i--) {
        const sp = agyFxState.sparks[i];
        sp.life += dtSec;
        if (sp.life >= sp.maxLife) {
            agyFxState.sparks.splice(i, 1);
            continue;
        }
        sp.vy += 42 * dtSec;
        sp.vx *= Math.pow(0.25, dtSec);
        sp.x += sp.vx * dtSec;
        sp.y += sp.vy * dtSec;
        const t = sp.life / sp.maxLife;
        const a = (1 - t) * (1 - t) * 0.9;
        const rgb = sp.warm ? '255, 232, 170' : palette.glowRgb;
        const hr = sp.r * 3.4;
        const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, hr);
        g.addColorStop(0, `rgba(255, 255, 255, ${a.toFixed(3)})`);
        g.addColorStop(0.4, `rgba(${rgb}, ${(a * 0.65).toFixed(3)})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, hr, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawCachedGlowSprite(ctx, x, y, r, coreRgb, outerRgb, alpha) {
    if (alpha <= 0.005 || r <= 0) return;
    if (typeof ctx.drawImage === 'function' && typeof document !== 'undefined' && typeof document.createElement === 'function') {
        const key = `${coreRgb}|${outerRgb}`;
        let sprite = agyFxState.spriteCache[key];
        if (!sprite) {
            try {
                const off = document.createElement('canvas');
                off.width = 64;
                off.height = 64;
                const octx = typeof off.getContext === 'function' ? off.getContext('2d') : null;
                if (octx && typeof octx.createRadialGradient === 'function') {
                    const g = octx.createRadialGradient(32, 32, 0, 32, 32, 32);
                    g.addColorStop(0, `rgba(${coreRgb}, 1)`);
                    g.addColorStop(0.35, `rgba(${outerRgb}, 0.44)`);
                    g.addColorStop(0.7, `rgba(${outerRgb}, 0.12)`);
                    g.addColorStop(1, `rgba(${outerRgb}, 0)`);
                    octx.fillStyle = g;
                    octx.fillRect(0, 0, 64, 64);
                    sprite = off;
                    const keys = Object.keys(agyFxState.spriteCache);
                    if (keys.length > 24) agyFxState.spriteCache = Object.create(null);
                    agyFxState.spriteCache[key] = sprite;
                }
            } catch {}
        }
        if (sprite) {
            const prevAlpha = ctx.globalAlpha;
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
            ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
            ctx.globalAlpha = prevAlpha;
            return;
        }
    }
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${coreRgb}, ${alpha.toFixed(3)})`);
    grad.addColorStop(0.4, `rgba(${outerRgb}, ${(alpha * 0.42).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${outerRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
}

function fxTick(ts) {
    if (!agyFxState.running || agyFxState.paused) return;
    const hasContinuousScene = AGY_CANVAS_AMBIENT_MODES.has(agyFxState.mode);
    // Cap continuous ambient loops to ~45 FPS so 120/144/240Hz monitors do not multiply Canvas2D CPU cost
    if (agyFxState.lastTs && (ts - agyFxState.lastTs) < 21 && hasContinuousScene && agyFxState.sparks.length === 0 && agyFxState.ripples.length === 0) {
        if (typeof requestAnimationFrame === 'function') {
            agyFxState.rafId = requestAnimationFrame(fxTick);
        }
        return;
    }
    const dtMs = agyFxState.lastTs ? Math.min(Math.max(ts - agyFxState.lastTs, 8), 50) : 16;
    agyFxState.lastTs = ts;
    renderFxFrame(dtMs / 1000);

    // Idle sleep optimization when only reactive effects (cursorGlow / typingSparks) are enabled
    if (!hasContinuousScene) {
        const cursorSettled = !agyFxState.cursorGlow || !agyFxState.mouseActive ||
            (Math.abs(agyFxState.mouseX - agyFxState.glowX) < 0.6 && Math.abs(agyFxState.mouseY - agyFxState.glowY) < 0.6);
        const idleLongEnough = Date.now() - agyFxState.lastInteractionTs > 420;
        if (agyFxState.sparks.length === 0 && agyFxState.ripples.length === 0 && cursorSettled && idleLongEnough) {
            stopFxLoop();
            return;
        }
    }

    if (typeof requestAnimationFrame === 'function') {
        agyFxState.rafId = requestAnimationFrame(fxTick);
    }
}

function mountAuroraLayer(enabled) {
    if (typeof document === 'undefined' || !document.body || !isTopBrowserWindow()) return;
    if (!enabled) {
        destroyAuroraLayer();
        return;
    }
    if (document.getElementById('antigravity-studio-aurora-layer')) return;
    const layer = document.createElement('div');
    layer.id = 'antigravity-studio-aurora-layer';
    layer.setAttribute('aria-hidden', 'true');
    ['a', 'b', 'c'].forEach((k) => {
        const blob = document.createElement('div');
        blob.className = `agy-fx-aurora-blob agy-fx-aurora-${k}`;
        layer.appendChild(blob);
    });
    document.body.appendChild(layer);
}

function mountAmbientFx(cfg) {
    if (typeof document === 'undefined' || !document.body) return;
    if (!isTopBrowserWindow()) return;

    const mode = cfg.ambientFx || 'none';
    const intensity = cfg.ambientIntensity || 'medium';
    const accent = cfg.accent || 'blue';
    const cursorGlow = Boolean(cfg.cursorGlow);
    const typingSparks = Boolean(cfg.typingSparks);

    mountAuroraLayer(mode === 'aurora');

    const needsCanvas = AGY_CANVAS_AMBIENT_MODES.has(mode) || cursorGlow || typingSparks;
    if (!needsCanvas) {
        agyFxState.mode = mode;
        agyFxState.intensity = intensity;
        agyFxState.accent = accent;
        agyFxState.cursorGlow = false;
        agyFxState.typingSparks = false;
        destroyCanvasFx();
        return;
    }

    const canvasExists = Boolean(agyFxState.canvas && document.getElementById('antigravity-studio-fx-layer'));
    const sameScene = canvasExists && agyFxState.mode === mode && agyFxState.intensity === intensity;

    agyFxState.accent = accent;
    agyFxState.cursorGlow = cursorGlow;
    agyFxState.typingSparks = typingSparks;

    if (sameScene) {
        if (prefersReducedMotion()) {
            renderFxFrame(0);
        } else if (AGY_CANVAS_AMBIENT_MODES.has(mode)) {
            wakeFxLoop();
        }
        return;
    }

    const prevMode = agyFxState.mode;
    const prevIntensity = agyFxState.intensity;
    agyFxState.mode = mode;
    agyFxState.intensity = intensity;

    if (!canvasExists) {
        destroyCanvasFx();
        const layer = document.createElement('div');
        layer.id = 'antigravity-studio-fx-layer';
        layer.setAttribute('data-fx-mode', mode);
        layer.setAttribute('aria-hidden', 'true');
        layer.style.position = 'fixed';
        layer.style.inset = '0';
        layer.style.pointerEvents = 'none';
        layer.style.zIndex = '2147482900';
        layer.style.overflow = 'hidden';
        layer.style.mixBlendMode = 'screen';

        const canvas = document.createElement('canvas');
        canvas.id = 'antigravity-studio-fx-canvas';
        canvas.style.display = 'block';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.pointerEvents = 'none';
        layer.appendChild(canvas);
        document.body.appendChild(layer);

        agyFxState.canvas = canvas;
        agyFxState.ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
        resizeFxCanvas();

        agyFxState.onResize = () => {
            resizeFxCanvas();
            if (prefersReducedMotion()) renderFxFrame(0);
        };
        agyFxState.onMouseMove = (ev) => {
            if (!ev) return;
            const nx = ev.clientX;
            const ny = ev.clientY;
            if (agyFxState.cursorGlow && agyFxState.prevMouseX > -1000) {
                const dist = Math.hypot(nx - agyFxState.prevMouseX, ny - agyFxState.prevMouseY);
                if (dist > 22) {
                    spawnSparks(nx, ny, 1, false);
                }
            }
            agyFxState.prevMouseX = nx;
            agyFxState.prevMouseY = ny;
            agyFxState.mouseX = nx;
            agyFxState.mouseY = ny;
            agyFxState.mouseActive = true;
            agyFxState.lastInteractionTs = Date.now();
            if (agyFxState.cursorGlow) wakeFxLoop();
        };
        agyFxState.onMouseLeave = () => {
            agyFxState.mouseActive = false;
            agyFxState.prevMouseX = -9999;
            agyFxState.prevMouseY = -9999;
        };
        agyFxState.onMouseDown = (ev) => {
            if (!ev || !agyFxState.cursorGlow) return;
            if (agyFxState.ripples.length >= 12) agyFxState.ripples.shift();
            agyFxState.ripples.push({ x: ev.clientX, y: ev.clientY, life: 0, maxLife: 0.48 });
            agyFxState.lastInteractionTs = Date.now();
            wakeFxLoop();
        };
        agyFxState.onKeyDown = (ev) => {
            if (!ev || !agyFxState.typingSparks || ev.ctrlKey || ev.metaKey || ev.altKey) return;
            const t = ev.target;
            if (!t || t.nodeType !== 1 || isProtectedUiNode(t)) return;
            const isEditable = t.tagName === 'TEXTAREA' || t.isContentEditable || (t.getAttribute && t.getAttribute('contenteditable') === 'true');
            if (!isEditable) return;
            const isEnter = ev.key === 'Enter' && !ev.shiftKey;
            const isPrintable = typeof ev.key === 'string' && ev.key.length === 1;
            if (!isEnter && !isPrintable) return;
            const pt = getCaretScreenPoint(t);
            if (pt) {
                spawnSparks(pt.x, pt.y, isEnter ? 10 : 2, isEnter);
            }
        };
        agyFxState.onVisibility = () => {
            if (typeof document === 'undefined') return;
            if (document.hidden) {
                agyFxState.paused = true;
                stopFxLoop();
            } else {
                agyFxState.paused = false;
                if (AGY_CANVAS_AMBIENT_MODES.has(agyFxState.mode) || agyFxState.sparks.length > 0 || agyFxState.ripples.length > 0) {
                    wakeFxLoop();
                }
            }
        };

        if (typeof window !== 'undefined') {
            window.addEventListener('resize', agyFxState.onResize, { passive: true });
            window.addEventListener('mousemove', agyFxState.onMouseMove, { passive: true });
            window.addEventListener('mouseleave', agyFxState.onMouseLeave, { passive: true });
            window.addEventListener('mousedown', agyFxState.onMouseDown, { passive: true });
        }
        document.addEventListener('visibilitychange', agyFxState.onVisibility);
        document.addEventListener('keydown', agyFxState.onKeyDown, true);
    } else {
        const layer = document.getElementById('antigravity-studio-fx-layer');
        if (layer) layer.setAttribute('data-fx-mode', mode);
    }

    if (AGY_CANVAS_AMBIENT_MODES.has(mode)) {
        if (prevMode !== mode || prevIntensity !== intensity || agyFxState.particles.length === 0) {
            const intensityCfg = AGY_FX_INTENSITY_CONFIG[intensity] || AGY_FX_INTENSITY_CONFIG.medium;
            const count = intensityCfg[mode] || 36;
            agyFxState.particles = seedParticles(mode, count, agyFxState.width, agyFxState.height);
        }
    } else {
        agyFxState.particles = [];
    }

    if (prefersReducedMotion()) {
        stopFxLoop();
        renderFxFrame(0);
        return;
    }

    if (document.hidden) {
        agyFxState.paused = true;
        stopFxLoop();
        return;
    }

    if (AGY_CANVAS_AMBIENT_MODES.has(mode)) {
        wakeFxLoop();
    } else {
        renderFxFrame(0);
    }
}

let agyTodTimer = 0;

function resolveTimeOfDayPalette(hourOverride) {
    const h = typeof hourOverride === 'number' && Number.isFinite(hourOverride)
        ? ((Math.floor(hourOverride) % 24) + 24) % 24
        : new Date().getHours();
    if (h >= 6 && h < 12) {
        return { period: 'morning', labelRu: 'Утро', labelEn: 'Morning', theme: 'frost-light', accent: 'cyan' };
    }
    if (h >= 12 && h < 18) {
        return { period: 'day', labelRu: 'День', labelEn: 'Day', theme: 'warm-paper', accent: 'blue' };
    }
    if (h >= 18 && h < 22) {
        return { period: 'evening', labelRu: 'Вечер', labelEn: 'Evening', theme: 'warm-night', accent: 'amber' };
    }
    return { period: 'night', labelRu: 'Ночь', labelEn: 'Night', theme: 'midnight-nebula', accent: 'violet' };
}

function applyCustomCssStyle(cssOverride) {
    if (typeof document === 'undefined') return;
    const raw = typeof cssOverride === 'string'
        ? cssOverride
        : (typeof getCustomCss === 'function' ? getCustomCss() : '');
    const css = typeof sanitizeCustomCss === 'function' ? sanitizeCustomCss(raw) : String(raw || '').trim();
    const id = 'antigravity-studio-custom-css';
    let el = document.getElementById(id);
    if (!css) {
        if (el) el.remove();
        return;
    }
    if (!el) {
        el = document.createElement('style');
        el.id = id;
        (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = css;
}

function applyVisualSuite(settingsOverride) {
    if (typeof document === 'undefined') return;
    const rawCfg = settingsOverride || (typeof getAgySettings === 'function' ? getAgySettings() : {});
    let cfg = rawCfg;
    if (rawCfg.timeOfDayTheme) {
        const tod = resolveTimeOfDayPalette();
        cfg = Object.assign({}, rawCfg, { theme: tod.theme, accent: tod.accent });
        if (!agyTodTimer && typeof setInterval === 'function') {
            agyTodTimer = setInterval(() => {
                if (typeof document !== 'undefined' && document.hidden) return;
                const cur = typeof getAgySettings === 'function' ? getAgySettings() : null;
                if (cur && cur.timeOfDayTheme) applyVisualSuite(cur);
            }, 5 * 60 * 1000);
            if (agyTodTimer && typeof agyTodTimer.unref === 'function') agyTodTimer.unref();
        }
    } else if (agyTodTimer) {
        clearInterval(agyTodTimer);
        agyTodTimer = 0;
    }
    const resolvedComposerFx = (cfg.composerFx && cfg.composerFx !== 'off')
        ? cfg.composerFx
        : (cfg.composerGlow ? 'prism-spin' : 'off');
    agyFxState.composerGlow = resolvedComposerFx !== 'off';

    const css = buildVisualThemeCss(cfg);
    let styleEl = document.getElementById('antigravity-studio-visual-style');

    if (css) {
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = 'antigravity-studio-visual-style';
            (document.head || document.documentElement).appendChild(styleEl);
        }
        styleEl.textContent = css;
    } else if (styleEl) {
        styleEl.remove();
    }

    const root = document.documentElement;
    const activePreset = getThemePreset(cfg.theme, cfg);
    if (root && typeof root.setAttribute === 'function') {
        if (cfg.theme && cfg.theme !== 'default') {
            root.setAttribute('data-agy-theme', cfg.theme);
        } else if (typeof root.removeAttribute === 'function') {
            root.removeAttribute('data-agy-theme');
        }
        if (activePreset && activePreset.isLight) {
            root.setAttribute('data-agy-color-scheme', 'light');
        } else if (typeof root.removeAttribute === 'function') {
            root.removeAttribute('data-agy-color-scheme');
        }
        if (cfg.accent && cfg.accent !== 'blue') {
            root.setAttribute('data-agy-accent', cfg.accent);
        } else if (typeof root.removeAttribute === 'function') {
            root.removeAttribute('data-agy-accent');
        }
    }

    const pillWrap = document.getElementById('antigravity-studio-switcher-wrap');
    if (pillWrap && typeof pillWrap.setAttribute === 'function') {
        pillWrap.setAttribute('data-autohide', cfg.autoHidePill ? '1' : '0');
    }

    applyCustomCssStyle();
    mountWallpaperLayer(cfg);
    mountComposerAura(resolvedComposerFx);
    mountSpecularGlass(Boolean(cfg.specularGlass) || Boolean(activePreset && activePreset.isGlass));
    mountCrtOverlay(cfg.crtBloom || 'off');
    mountFilmGrainOverlay(Boolean(cfg.filmGrain));
    mountAmbientFx(cfg);
}

if (typeof window !== 'undefined') {
    window.__antigravity_studio_fx = {
        getState: () => ({
            mode: agyFxState.mode,
            wallpaper: agyWallpaperState.mode,
            intensity: agyFxState.intensity,
            accent: agyFxState.accent,
            cursorGlow: agyFxState.cursorGlow,
            typingSparks: agyFxState.typingSparks,
            composerFx: agyAuraState.mode,
            composerGlow: agyFxState.composerGlow,
            specularGlass: agySpecularState.active,
            running: agyFxState.running,
            paused: agyFxState.paused,
            particleCount: agyFxState.particles.length,
            sparkCount: agyFxState.sparks.length
        }),
        apply: () => applyVisualSuite(),
        applyPreset: applyThemePresetBundle,
        destroy: destroyAmbientFx,
        resolveComposerCard,
        resolveTimeOfDayPalette,
        setCustomWallpaperFile,
        clearCustomWallpaper,
        getCustomWallpaperMeta: () => readStoredCustomWallpaper(),
        THEMES: Object.keys(AGY_THEME_PRESETS),
        ACCENTS: Object.keys(AGY_ACCENT_PALETTES),
        WALLPAPERS: AGY_WALLPAPER_PRESETS.map((w) => w.id),
        FX_MODES: AGY_FX_MODES.map((m) => m.id),
        COMPOSER_FX_MODES: AGY_COMPOSER_FX_MODES.map((m) => m.id)
    };
}
