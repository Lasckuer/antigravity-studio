# Changelog

All notable changes to **Antigravity Studio** will be documented in this file.

## [2.0.0] - 2026-12-31

### Added
- **Core v2 — Zero-Lag Microkernel (`src/core.js`):**
  - Unified `5–6` independent `document.body` `MutationObserver` instances into a single dynamically-configured DOM Event Bus with `rAF` batching (and zero-latency direct passthrough for AI live streaming).
  - Unified background intervals into a single focus & visibility-aware scheduler (`agyScheduleTask`), slowing down background polling on `window.blur` and pausing completely when minimized.
  - Added automatic Canvas2D pause on window blur & battery saver (`pauseFxOnBlur`, enabled by default in **Settings → General**) for `0%` background GPU usage.
- **Native Command Palette & Global Local Chat Search (`Alt+Shift+K`, `src/command-palette.js`):**
  - 3 modes (`Tab`): **Commands** (instant Studio actions), **Themes** (live theme & backdrop preview on hover/arrow navigation with clean rollback on `Esc`), and **Chats** (offline full-text search across all local `transcript.jsonl` sessions via allowlisted read-only IPC `antigravity-studio:search-transcripts`, `0 CDP`).
  - Native Antigravity-matched modal styling with rounded pill search input, pill keycap badges, and dynamic EN/RU tab/footer localization.
- **Cockpit 2.0 & Zero-Token Smart `/handoff` (`src/session-stats.js`, `patcher.cjs`):**
  - Replaced `div` bars with smooth **SVG Sparklines** (polyline + area fill) for Context Growth and `tok/s` speed.
  - Added **KV-Cache Miss Reason** diagnostics (`>5m idle TTL`, `model switch`, `after compaction`, `prompt prefix change`).
  - Added **Session Files** chips listing touched files with 1-click path copy.
  - Upgraded **Smart `/handoff`** (0 LLM tokens): generates a structured Markdown summary (model, context fill, recent user goals, touched files, top tools), automatically sanitized through **Secret Guard**, with 1-click **Copy** and **Insert** buttons.
- **Offline Web Audio Chimes (`src/sound-fx.js`):**
  - Synthesized `Glass`, `Zen`, and `Radar` completion & approval-attention chimes using Web Audio API (`0` audio files, `0` network), with a smart filter (`soundSmartOnly`: plays only on runs `>15s`, unfocused window, or `attention` prompts) and **Test** button in **Settings → Notifications**.
- **22 Theme Preset Bundles + Custom Theme Builder + 2 Calm Backdrops + Film Grain (`src/visual-fx.js`):**
  - Expanded from 16 to **22 curated themes** (+6 cult dark themes: **Gruvbox Material**, **Everforest**, **Nord**, **Dracula**, **Ayu Mirage**, **Poimandres**).
  - Added a 3-picker **Custom Theme Builder** (`Bg` / `Cards` / `Accent` + Light/Dark toggle) in **Appearance → Advanced settings**, plus pre-apply decode preview for `AGY-STYLE:...` codes.
  - Added 2 calm, cursor-free Canvas2D backdrops (**Kyoto Rain** and **Deep Biolume**) and a `0%` CPU static SVG **Film Grain** overlay to eliminate gradient banding.
- **Zen Focus Mode (`Alt+Shift+Z`) & Calm Inline Diffs (`src/zen-ui.js`):**
  - Hides the left sidebar and floating bars cleanly with automatic top breadcrumb header clearance (`--agy-zen-header-pad`), auto-yields when Settings is open, and places the exit pill cleanly at bottom-right.
  - Added softer pastel **Calm Inline Diffs** styling in chat responses.
- **Offline Shareable PNG Cards (`src/share-card.js`):**
  - Local `ray.so`-style Retina (`2x`) Canvas2D exporter for code blocks (`PNG` button on code blocks or via Command Palette) with 3 backdrop styles (`Theme`, `Aurora`, `Noir`), toggleable watermark, **Copy PNG**, and **Download PNG**.
- **Customizable Keyboard Shortcuts (`Settings → Keyboard shortcuts`):**
  - Layout-independent shortcut engine (`ev.code`) with native Antigravity-style clickable pill buttons (`Alt + Shift + K`), live key recording, per-shortcut reset/clear trash icons, and Reset All.
- **Snippets Template Variables & Custom Secret Guard Rules:**
  - Added `{{clipboard}}`, `{{date}}`, `{{time}}`, and `{{chat}}` variables in snippets/chips (`src/quick-chips.js`), added `antigravity_studio_queue_v1` to `app_storage.json` allowlist, and added custom keywords/domains (`customSecretWords`) in **Settings → Permissions** honored by both **Secret Guard** and **Smart Privacy Curtain**.

### Fixed
- **Cockpit Popover Flicker & Alignment:** removed `position: relative !important` from generic `[data-agy-specular="1"]` (scoping it strictly to `.agy-card`/`.agy-ns-card`) so fixed popovers never jump/blink on hover; improved right-side titlebar button scanning and eliminated redundant DOM rebuilds on open.
- **Auto-Adaptive Russian Language Detection:** improved `detectAntigravityNativeLang()` to reliably detect Cyrillic UI chrome even when Settings is closed and `<html lang="en">` is set.

## [1.3.0] - 2026-12-29

### Added
- **Built-in Memory Saver (`memorySaver`, enabled by default in Settings → General):**
  - Applies CSS `content-visibility: auto; contain-intrinsic-size: auto 180px;` to off-screen conversation turns so Chromium releases layout/paint buffers and GPU tiles in long chats.
  - Exposes safe `window.__antigravity_studio_memory.clearCache()` via `webFrame.clearCache()` in `dist/preload.js` and automatically flushes renderer image/asset caches & FX sprite caches when the window stays minimized/hidden for over 2 minutes.
  - Reduced live backdrop Canvas2D DPR to `1x` (~36% less GPU VRAM on HiDPI displays) and disabled expensive `backdrop-filter: blur()` layers on opaque dark themes (keeping frosted blur only for `Liquid Glass` and `Obsidian Glass`).
- **Unified Native Appearance Overhaul & Bottom Advanced Settings:**
  - Safely replaces duplicated stock *Appearance* controls via CSS attributes (`data-agy-native-replaced="1"`, without mutating React DOM nodes) — hides stock *Theme*, *Font*, *Font Size* rows and separate *Light theme* / *Dark theme* HEX cards while preserving native *Language*, *Contrast*, *Seasonal*, *Conversation Steps*, and *Conversation Width*.
  - Moves stock **Advanced settings** to the bottom of *Appearance* via CSS flex ordering (`data-agy-native-advanced="1"`) and groups power-user Studio controls (*Time-of-day atmosphere*, *Specular glass rims*, *Optical post-FX*, `AGY-STYLE:...`, and *Live Custom CSS*) inside it so they expand/collapse in sync.
  - Added `85%` step to Chat font size (`85% / 90% / 100% / 110% / 120%`).
- **Redesigned Visual README & 16-Theme Showcase:** added full localized EN/RU README screenshots, animated `.webp` previews, Stock vs Studio comparison table, Account Safety architecture diagram, and copy-paste `AGY-STYLE:...` starter codes.

### Changed
- **Removed Stock Antigravity Duplicates:** removed `src/turn-minimap.js` (now 16 studio modules) and `chatWidth` setting/DOM scanner since Google Antigravity 2.x ships native right-edge turn dots and *Chat layout → Conversation width*.
- **Calm, Cursor-Free Living Backdrops:** removed mouse parallax and cursor illumination listeners from all live backdrops (`Aether Cipher`, `Optical Prism`, `Neural Matrix`, `Hyperspace Warp`) for a steadier workspace and lower CPU usage.

### Fixed
- **Clean Segmented Pill Theming Without Grid Borders:** restricted dark-theme segmented switch styling strictly to compact tagged pill tracks (`data-agy-themed-seg="1"`), preventing unwanted square outer frames around multi-card grid radio groups (such as *Interface layout* cards).

## [1.2.0] - 2026-12-29

### Added
- **16 Curated Themes with Full UI Recoloring & 1-Click Preset Bundles:**
  - Added **Liquid Glass** (refractive frosted glass + prismatic rim dispersion), 5 cult Dark palettes (**Vesper**, **Kanagawa**, **Catppuccin Mocha**, **Rosé Pine**, **Tokyo Night**), and expanded Light themes from 2 to **5** (**Warm Paper**, **Frost Light**, **Catppuccin Latte**, **Rosé Pine Dawn**, **Kanagawa Lotus**) grouped cleanly into **Dark & Glass** and **Light** sections in **Settings → Appearance**.
  - Clicking any theme now applies a complete curated preset bundle: native Antigravity Tailwind/shadcn CSS tokens (`--background`, `--card`, `--sidebar`, `--secondary`, `--border`, `--primary`, `--surface`, segmented pill switches, Prism syntax colors), theme-matched typography stacks, backdrop tinting, ambient particle FX, optical post-FX, and composer border FX.
- **AI-Reactive 3D Hyperspace Warp & Always-On Neural Matrix:**
  - Added **Hyperspace Warp (AI)** (`hyperspace-warp`) — centered 3D starfield warp tunnel with continuous RGB color morphing across AI states (`idle`, `thinking`, `tool`, `streaming`, `attention`) and speed scaled to live `tok/s`.
  - Upgraded **Neural Matrix** (`neural-matrix`) so classic falling Matrix digital rain stays active continuously in the active theme's palette and smoothly morphs color, tempo, radar rings (`thinking`), scan beam (`tool`), and turbo rain (`streaming`).
- **5 Interactive Composer Border FX Modes (`composerFx`):**
  - Added `Prism Spin`, `Liquid Refract` (cursor-tracked crystal highlight), `Cyber Scan` (orbital laser comet + HUD corner brackets), `Ember Trace` (dual warm molten arcs), and `Soft Breathe` — with live typing rhythm pulse, Enter launch burst ring, and automatic hiding over Settings.
- **Specular Glass Rims & Optical Post-FX (`crtBloom`):**
  - Added cursor-tracked **Specular Glass** borders and **Optical Post-FX** (`Synthwave Neon Bloom` and `Ghostty CRT Phosphor` scanlines).

### Fixed
- **Accurate AI Pulse During Thinking, File Analysis & Mid-Turn Typing:** eliminated false triggers on Settings, UI clicks, and chat switches while ensuring both **Hyperspace Warp** and **Neural Matrix** activate reliably during thinking, file reading/analysis, and remain active when typing follow-up prompts mid-turn.
- **Clean Native Framing:** removed unwanted square outer borders on bare `<pre>` code wrappers, fixed full-width `[data-bubble-side="user"]` background bleed, kept header breadcrumb `<nav>` chat titles transparent, and themed native segmented pill switches in Settings.

## [1.1.0] - 2026-12-28

### Added
- **Prompt Queue (Auto-Run Chaining in `Alt+Shift+Q`):**
  - Added a dedicated **Queue** trigger with live status dot (`queued` / `running` / `attention`) in the native quick-chips bar and a 3rd **Queue** tab inside the anchored popover.
  - Queue up to 20 follow-up prompts locally (`Ctrl+Enter` to add, reorder `↑`, 1-click send now, start/pause auto-run).
  - Safe auto-send engine waits for stable idle (`>= 1.8s`) and an empty composer, and automatically pauses if the agent requires command approval/attention or if **Secret Guard** flags a leaked key in the next queued prompt.
- **0-CDP Cockpit Analytics Upgrade (`session-stats.js`):**
  - **Context Burn-Rate & Turns-to-Compact Forecast:** projects remaining turns until 97% auto-compaction based on recent positive turn deltas.
  - **Context Spike Alerts:** flags turns consuming `>= 10%` of the context window (or `>= 25k` tokens) in both the Context overview banner and the Turns ledger.
  - **Tool Activity Breakdown:** shows top session tools inline in the Context tab and proportional horizontal tool bars (`×N (%)`) in the Turns tab.
  - **Daily Token Budget Alert:** configurable daily threshold (`Off` / `1M` / `3M` / `5M` / `10M` / `25M`) in **Settings → Models & Usage** with 80% / 100% progress bar and subtle topbar pill highlight.

## [1.0.1] - 2026-12-27

### Changed
- **Quick Chips & Scratchpad (`Alt+Shift+Q`) Native Redesign:**
  - Replaced the heavy floating capsule bar with a frameless, flat inline strip using Antigravity's native design tokens (`--background`, `--secondary`, `--border`, `--foreground`, `--muted-foreground`) that adapts seamlessly to Dark and Light themes.
  - Replaced OS emojis (`📝`, `⚡`) with crisp monochrome SVG icons and separated dedicated **Snippets** and **Scratchpad** triggers (with a subtle indicator dot when a draft is saved).
  - Anchored the Snippets & Scratchpad popover directly above the active trigger button with native pill tabs, snippet previews, character/token counter, and `Ctrl+Enter` shortcuts.
  - Dynamic positioning with `ResizeObserver` on the composer card eliminates border overlap when typing multi-line prompts.

### Fixed
- **Quick Chips Over Settings:** prevented the quick chips bar and popover from rendering over official Antigravity Settings or covering overlays via Settings view detection (`data-testid="settings-sidebar"` / `settings-nav-item-*`), `document.elementFromPoint` occlusion checks, and instant visibility sync when opening or closing Settings.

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
