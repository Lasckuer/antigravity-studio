# Changelog

All notable changes to **Antigravity Studio** will be documented in this file.

## [1.0.0] - 2026-12-27

### Added
- **Initial standalone release of Antigravity Studio** — pure customization, telemetry, security & UX suite for Google Antigravity 2.x (zero UI translation overhead, fully compatible with Antigravity's native 30 languages).
- **Native 7-Tab Settings Integration:** seamlessly embeds inside official Antigravity Settings tabs (`General`, `Appearance`, `Voice`, `Keyboard shortcuts`, `Notifications`, `Models & Usage`, `Permissions`) using language-independent `data-testid` anchors and native `.agy-card` styling.
- **Auto-Adaptive Mod UI Language (EN / RU):** automatically matches Antigravity's active display language (`Auto`, `English`, `Русский`) without modifying or translating Antigravity's own DOM.
- **Visual Pack & Themes:** 7 Dark & Light palettes (`Obsidian Glass`, `Midnight Nebula`, `Emerald Dark`, `Warm Night`, `Warm Paper`, `Frost Light`), 6 accents, procedural & local PNG/GIF/MP4 wallpapers, 5 ambient particle FX, Time-of-Day atmosphere, Prism Composer Aura, Cursor Glow, Typing Sparks, local UI/code fonts, `AGY-STYLE:...` share codes, and sanitized Live Custom CSS.
- **0-CDP Topbar Context & Token Cockpit:** 1:1 context window sync, 5-minute KV-cache TTL countdown, real `tok/s`, 4 tabs (`Context X-Ray`, `Turns`, `Models`, `30 Days` heatmap), `/compact` quick insert, and offline `CSV`/`JSON` export.
- **Security & Privacy Suite:** Secret Guard (detects API keys, JWTs, private keys before sending), AI Command Shield (highlights destructive shell/Git/SQL commands), and Smart Privacy Curtain (`Alt+Shift+H`, zero-DOM `CSS.highlights` blur).
- **Chat & Productivity Tools:** Turn Minimap, sandboxed Inline Live Code Preview (`SVG`/`HTML` with strict CSP, `JSON` tree, `CSV` table), Quick Chips & Scratchpad (`Alt+Shift+Q`), Chat Bookmarks & Markdown export (`Alt+Shift+B` / `Alt+Shift+M`), Prompt Token Meter, Code Block Folding, Prompt Navigation (`Alt+↑`/`Alt+↓`), and Sidebar Running Beam + `(N)` badge.
- **Minimal 3-File ASAR Patcher & Verified Auto-Updater:** touches only `dist/preload.js`, `dist/utils.js`, and `dist/ipcHandlers.js` inside `app.asar` with factory backup (`app.asar.bak`), Boot Fuse isolation across all 17 modules, and SHA-256 verified GitHub Releases self-updater.
