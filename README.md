<div align="center">

<img src="./assets/logo.svg" width="96" height="96" alt="Antigravity Studio Logo" />

# Antigravity Studio

**The local visual engine, 0-CDP observability cockpit, security shield & RAM saver for Google Antigravity 2.x**

**English** · [Русский](./docs/README_ru.md)

22 theme bundles + Theme Builder · Command Palette & Global Local Chat Search (`Alt+Shift+K`) · AI-reactive 3D Warp, Neural Matrix, Kyoto Rain & Deep Biolume · Cockpit 2.0 & Smart `/handoff` · Zen Mode · Editable Shortcuts · Offline PNG Cards & Web Audio · Secret Shield · Zero-Lag Microkernel

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?style=flat-square&color=38BDF8&labelColor=0B1120&label=Release" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&color=22C55E&labelColor=0B1120&label=CI" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/CDP%20%7C%20Network-0%20%7C%200-22C55E?style=flat-square&labelColor=0B1120" alt="0 CDP, 0 Network" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-475569?style=flat-square&labelColor=0B1120" alt="Platforms" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-A78BFA?style=flat-square&labelColor=0B1120" alt="MIT License" /></a>
</p>

[**Install**](#-30-second-quick-install) · [**22 Themes**](#01--22-theme-preset-bundles-custom-builder--daylight-suite) · [**AI Backdrops & FX**](#02--ai-reactive-backdrops--interactive-composer-fx) · [**Cockpit & Palette**](#03--0-cdp-context-cockpit-20-command-palette--ram-saver) · [**Security**](#04--local-security-privacy-shield--zero-network) · [**Why Studio?**](#-why-antigravity-studio-stock-vs-studio) · [**Changelog**](./CHANGELOG.md)

<br />

<img src="./assets/antigravity-studio-preview-en.webp" width="100%" alt="Antigravity Studio Live Animated Preview (English)" />

<sub><i>Live animated walkthrough · Zero DOM translator overhead · 100% compatible with all 30 native Antigravity languages</i></sub>

</div>

> **Independent Open-Source Project:** Antigravity Studio is a local MIT customization suite and is not affiliated with or endorsed by Google LLC. Zero API proxying, zero credential access, zero telemetry — see [Security & Zero-Network Architecture](#04--local-security-privacy-shield--zero-network).

---

## 01 · 22 Theme Preset Bundles, Custom Builder & Daylight Suite

<p align="center">
  <img src="./assets/readme/en/03-themes-gallery-16.png" width="100%" alt="Antigravity Studio — Curated Theme Preset Bundles" />
</p>

- **Full native UI & syntax recoloring in 1 click:** Clicking any preset applies a complete curated atmosphere — native Tailwind/shadcn tokens (`--background`, `--card`, `--sidebar`, `--secondary`, `--border`, `--primary`, segmented pill switches, Prism syntax), signature typography, theme-tinted backdrop, ambient particles, and matching composer border FX.
- **17 Dark & Glass + 5 Daylight palettes + Custom Theme Builder:** Features refractive **Liquid Glass**, **Vesper**, **Tokyo Night**, **Catppuccin Mocha**, **Kanagawa**, **Rosé Pine**, **Gruvbox Material**, **Everforest**, **Nord**, **Dracula**, **Ayu Mirage**, **Poimandres**, **Midnight Nebula**, **Emerald Dark**, **Obsidian Glass**, **Warm Night**, 5 daylight palettes (**Warm Paper**, **Frost Light**, **Catppuccin Latte**, **Rosé Pine Dawn**, **Kanagawa Lotus**), plus a 3-picker **Custom Theme Builder** (`Bg` / `Cards` / `Accent`) and pre-apply `AGY-STYLE:...` decode preview in **Advanced settings**.

<p align="center">
  <img src="./assets/readme/en/06-daylight-suite.png" width="100%" alt="5 Daylight Palettes — Warm Paper, Frost Light, Catppuccin Latte, Rosé Pine Dawn, Kanagawa Lotus" />
</p>

<details>
<summary><b>🌓 Dark &amp; Light Full-Screen Hero Comparison (auto-matches your GitHub theme)</b></summary>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/en/01-hero-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/readme/en/02-hero-light.png" />
  <img src="./assets/readme/en/01-hero-dark.png" width="100%" alt="Antigravity Studio Dark & Light Hero" />
</picture>

<table>
  <tr>
    <td width="50%"><img src="./assets/readme/en/01-hero-dark.png" width="100%" alt="Dark Mode Hero" /></td>
    <td width="50%"><img src="./assets/readme/en/02-hero-light.png" width="100%" alt="Light Mode Hero" /></td>
  </tr>
</table>

</details>

<details>
<summary><b>📋 Ready-to-Paste 1-Click Style Codes (<code>AGY-STYLE:...</code>) — apply in Advanced settings</b></summary>

Paste any code below into **Settings → Appearance → Advanced settings → Style Code**:

**Liquid Glass Studio** (`Liquid Glass` · `Liquid Prism` · `Aurora` · `Liquid Refract` · `Specular Glass`)
```text
AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoibGlxdWlkLWdsYXNzIiwiYWNjZW50IjoiY3lhbiIsIndhbGxwYXBlciI6InByaXNtLXdhdmVzIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiYXVyb3JhIiwiYW1iaWVudEludGVuc2l0eSI6InN1YnRsZSIsImNvbXBvc2VyRngiOiJsaXF1aWQtcmVmcmFjdCIsImNvbXBvc2VyR2xvdyI6dHJ1ZSwic3BlY3VsYXJHbGFzcyI6dHJ1ZSwiY3Vyc29yR2xvdyI6dHJ1ZX19
```

**Emerald Matrix CRT** (`Emerald Dark` · `Neural Matrix` · `Fireflies` · `Cyber Scan` · `CRT Retro`)
```text
AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoiZW1lcmFsZC10ZXJtaW5hbCIsImFjY2VudCI6ImVtZXJhbGQiLCJ3YWxscGFwZXIiOiJuZXVyYWwtbWF0cml4Iiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiZmlyZWZsaWVzIiwiYW1iaWVudEludGVuc2l0eSI6InN1YnRsZSIsImNvbXBvc2VyRngiOiJjeWJlci1zY2FuIiwiY29tcG9zZXJHbG93Ijp0cnVlLCJjcnRCbG9vbSI6ImNydC1yZXRybyIsInR5cGluZ1NwYXJrcyI6dHJ1ZX19
```

**Midnight AI Warp** (`Midnight Nebula` · `Hyperspace Warp 3D` · `Constellation` · `Prism Spin` · `Neon Bloom`)
```text
AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoibWlkbmlnaHQtbmVidWxhIiwiYWNjZW50IjoidmlvbGV0Iiwid2FsbHBhcGVyIjoiaHlwZXJzcGFjZS13YXJwIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiY29uc3RlbGxhdGlvbiIsImFtYmllbnRJbnRlbnNpdHkiOiJzdWJ0bGUiLCJjb21wb3NlckZ4IjoicHJpc20tc3BpbiIsImNvbXBvc2VyR2xvdyI6dHJ1ZSwic3BlY3VsYXJHbGFzcyI6dHJ1ZSwiY3J0Qmxvb20iOiJuZW9uLWJsb29tIiwiY3Vyc29yR2xvdyI6dHJ1ZSwidHlwaW5nU3BhcmtzIjp0cnVlfX0
```

**Tokyo Night Cyber** (`Tokyo Night` · `Synth Grid` · `Constellation` · `Cyber Scan` · `Neon Bloom`)
```text
AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoidG9reW8tbmlnaHQiLCJ3YWxscGFwZXIiOiJzeW50aC1ncmlkIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiY29uc3RlbGxhdGlvbiIsImNvbXBvc2VyRngiOiJjeWJlci1zY2FuIiwiY29tcG9zZXJHbG93Ijp0cnVlLCJzcGVjdWxhckdsYXNzIjp0cnVlLCJjcnRCbG9vbSI6Im5lb24tYmxvb20iLCJjdXJzb3JHbG93Ijp0cnVlLCJ0eXBpbmdTcGFya3MiOnRydWV9fQ
```

</details>

---

## 02 · AI-Reactive Backdrops & Interactive Composer FX

<p align="center">
  <img src="./assets/readme/en/04-backdrops-neural-matrix.png" width="100%" alt="Neural Matrix — Always-On AI-Reactive Canvas2D Digital Rain" />
</p>

<p align="center">
  <img src="./assets/readme/en/05-backdrops-synth-and-prism.png" width="100%" alt="Procedural Backdrops — Synth Grid, Liquid Prism, Vesper, Midnight Nebula, Rosé Pine & Warm Night" />
</p>

- **AI-Reactive 3D Hyperspace Warp & Always-On Neural Matrix:** Both scenes track real agent activity (`thinking`, `tool` file reading/analysis, `streaming` at live `tok/s`, `attention`) with continuous RGB color morphing, calm cursor-free framing, zero false triggers on Settings/chat switches, and uninterrupted motion even while typing follow-up prompts mid-turn.
- **5 Interactive Composer Border FX (`composerFx`):** Choose `Prism Spin`, `Liquid Refract` (pointer-tracked crystal highlight), `Cyber Scan` (orbital laser comet + HUD corner brackets), `Ember Trace` (dual warm molten arcs), or `Soft Breathe` — complete with live typing rhythm pulse and Enter launch wave.
- **9 Procedural Scenes + Local Media + 0% CPU Film Grain:** Built-in Canvas2D scenes (`Aether Cipher`, `Optical Prism`, `Neural Matrix`, `Hyperspace Warp (AI)`, `Kyoto Rain`, `Deep Biolume`, `Liquid Prism`, `Deep Nebula`, `Synth Grid`) or any local **PNG / GIF / MP4 / WebM** file, plus 5 ambient particle FX, cursor-tracked **Specular Glass** rims, **Neon Bloom / CRT Retro**, and static SVG **Film Grain** (100% offline, auto-pauses on window blur/hide).

---

## 03 · 0-CDP Context Cockpit 2.0, Command Palette & RAM Saver

<p align="center">
  <img src="./assets/readme/en/07-cockpit-0cdp.png" width="100%" alt="0-CDP Context & Token Cockpit — Context X-Ray, 30-Day Heatmap, Models & Turns" />
</p>

- **Command Palette & Global Local Chat Search (`Alt+Shift+K`):** Raycast-style native launcher with 3 modes (`Tab`) — instant Studio actions, **live theme/backdrop preview** (with rollback on `Esc`), and offline full-text search across all local `transcript.jsonl` chats (`0 CDP`).
- **0-CDP Context & Token Cockpit 2.0:** Docks cleanly in the titlebar — 1:1 context ring, smooth **SVG sparklines** for context growth & `tok/s`, **KV-cache miss reason** diagnostics, clickable **Session Files** list, **Smart `/handoff`** (0 LLM tokens, Secret Guard sanitized), burn-rate & turns-to-compact forecast, spike alerts, proportional tool bars, **Daily Token Budget Alert** (`1M–25M`), 30-day heatmap, `/compact`, and offline `CSV`/`JSON` export.
- **Prompt Queue, Quick Chips & Scratchpad (`Alt+Shift+Q`):** Native frameless chip strip with **Snippets** (supporting `{{clipboard}}`, `{{date}}`, `{{time}}`, `{{chat}}`), **Scratchpad**, and persistent **Prompt Queue** (auto-run on stable idle with automatic safety pauses).
- **Productivity & Focus Suite:** **Zen Focus Mode** (`Alt+Shift+Z`), **Calm Inline Diffs**, **Offline Retina PNG Share Cards** (`ray.so`-style on any code block), **Offline Web Audio Chimes** (`Glass` / `Zen` / `Radar`, smart `>15s` or unfocused filter), sandboxed **Live Code Preview** (`SVG`/`HTML`/`JSON`/`CSV`), **Chat Bookmarks & Markdown Export** (`Alt+Shift+B` / `Alt+Shift+M`), **Prompt Token Meter**, code folding, editable shortcuts, and **Sidebar Running Beam** + `(N)` badge.

<p align="center">
  <img src="./assets/readme/en/08-native-settings-suite.png" width="100%" alt="Unified Native 7-Tab Settings — General, Clean Appearance & Bottom Advanced Settings" />
</p>

- **Unified 7-Tab Native Settings:** Replaces duplicated stock *Appearance* controls safely (hiding stock Theme, Font, Font Size & Light/Dark HEX cards while preserving Language, Contrast, Seasonal & Conversation Width) and moves power-user controls (*Time-of-day*, *Specular Glass*, *Neon/CRT*, `AGY-STYLE:...`, *Live Custom CSS*) under **Advanced settings** at the bottom.
- **Built-in Memory Saver (on by default):** Applies CSS `content-visibility: auto` to off-screen messages in long conversations, renders live backdrops at `1x` DPR (~36% lower GPU VRAM), skips unnecessary `backdrop-filter` blur layers on opaque dark themes, and automatically calls `webFrame.clearCache()` when the window stays minimized for over 2 minutes.

---

## 04 · Local Security, Privacy Shield & Zero-Network

<p align="center">
  <img src="./assets/readme/en/09-security-and-privacy.png" width="100%" alt="Local Security & Privacy — Secret Guard, AI Command Shield & Smart Privacy Curtain" />
</p>

- **Secret Guard:** Scans your prompt locally before sending and flags leaked API keys, GitHub/AWS/Slack/Telegram tokens, JWTs & private keys with 1-click `[REDACTED]` masking.
- **AI Command Shield:** Highlights destructive shell (`rm -rf`), Git (`force-push`), and SQL (`DROP TABLE`) commands inside agent code blocks before you run them.
- **Smart Privacy Curtain (`Alt+Shift+H`):** Selectively blurs local file paths, IP addresses, emails, and tokens via zero-DOM `CSS.highlights` — ideal for demos and screen sharing.

> [!NOTE]
> **Zero Google Account Risk · Zero CDP Ports · Zero Outbound UI Traffic**
>
> - **No API proxying, relay, or account sharing:** Never reads OAuth tokens, cookies, or intercepts model requests — Antigravity communicates directly with Google servers as shipped.
> - **Zero open ports or background daemons:** `0` `--remote-debugging-port` flags, `0` local servers, `0` resident background processes.
> - **Zero unsafe sinks in UI bundle (enforced by CI):** `0` `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function`, or `innerHTML` across all 19 modules.
> - **Minimal 3-file ASAR patch + Zero-Lag Microkernel + Boot Fuse:** Touches only `dist/preload.js`, `dist/utils.js`, and `dist/ipcHandlers.js` with an untouched factory backup (`app.asar.bak`), a single unified DOM Event Bus & focus-aware scheduler, and independent error boundaries around every module.

```mermaid
flowchart LR
  BAK["app.asar.bak\n(Factory Backup)"] -. "1-command --unpatch" .-> ASAR["app.asar\n(Minimal 3-File Patch)"]
  ASAR --> PRE["dist/preload.js\n(Storage, RAM Saver & 19-Module Microkernel)"]
  ASAR --> UTL["dist/utils.js\n(Subframe Theme Sync)"]
  ASAR --> IPC["dist/ipcHandlers.js\n(Allowlisted Stats, Search & SHA-256 Updater)"]
  PRE --> UI["100% Local Renderer UI\n0 CDP · 0 Network · 0 eval · 0 innerHTML"]
  IPC --> LOG["Local transcript.jsonl\n(Async 0-CDP Cockpit & Search)"]
```

---

## ⚖️ Why Antigravity Studio? (Stock vs Studio)

| Area | Stock Antigravity 2.x | With Antigravity Studio |
| :--- | :--- | :--- |
| **Themes & Atmosphere** | Basic Dark/Light + manual HEX pickers | **22 curated theme bundles** + 3-picker **Custom Theme Builder**, 9 procedural backdrops (incl. **Kyoto Rain** & **Deep Biolume**), local GIF/MP4, 5 particle FX, 5 Composer FX, Specular Glass, Film Grain & CRT/Bloom |
| **Navigation & Search** | Manual sidebar scrolling | **Command Palette** (`Alt+Shift+K`) with **live theme preview**, **Global Local Chat Search** (`0 CDP`), **Zen Focus Mode** (`Alt+Shift+Z`) & **Editable Shortcuts** |
| **Context & Token Telemetry** | Basic context meter only | **0-CDP Cockpit 2.0**: SVG sparklines, **KV-cache miss reason**, **Session Files**, **Smart `/handoff`**, burn-rate, spike alerts, tool bars, daily budget alert, 30-day heatmap & CSV/JSON export |
| **Prompt Workflow & Sharing** | Single prompt box | **Prompt Queue** (persistent auto-run), **Quick Chips** (`{{clipboard}}`/`{{date}}`), **Scratchpad**, **Offline Retina PNG Cards**, **Web Audio Chimes**, **Bookmarks** & **Markdown export** |
| **Security & Screen Sharing** | Manual check before sending / sharing | **Secret Guard** (`[REDACTED]` + custom keywords/domains), **AI Command Shield** & zero-DOM **Privacy Curtain** (`Alt+Shift+H`) |
| **Performance & RAM Usage** | Keeps off-screen turns & GPU active in background | **Zero-Lag Microkernel** (1 unified DOM observer + focus-aware scheduler), **Auto-Pause Canvas2D on blur**, `content-visibility: auto`, `1x` DPR & auto `webFrame.clearCache()` |
| **Settings UX** | Separate Appearance / Light / Dark blocks | **Unified Native 7-Tab Integration** — replaces duplicated Appearance controls cleanly and tucks power-user tools under bottom **Advanced settings** |

---

## ⚡ 30-Second Quick Install

> **Requirements:** **Node.js 18+** and **Google Antigravity 2.x**.  
> Downloads **immutable GitHub Releases only**, verifies **`SHA256SUMS.txt`** before writing any file, and installs `@electron/asar` with `--ignore-scripts`.

**Windows (PowerShell):**
```powershell
irm https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.ps1 | iex
```

**macOS / Linux (Bash):**
```bash
curl -fsSL https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.sh | bash
```

> [!IMPORTANT]
> **Run the installer in your own external terminal** — do not ask Antigravity's built-in AI agent to restart itself, as closing `Antigravity` terminates the active chat session. Future updates install in **1 click** from **Settings → General**.

<details>
<summary><b>Pin version · Update manually · Re-apply after IDE update · Diagnostics · Factory uninstall</b></summary>

- **Pin a specific release:** `install.ps1 -Tag v2.0.0` (Windows) or `install.sh --tag v2.0.0` (macOS/Linux).
- **Manual update:** `node "$env:USERPROFILE\.antigravity-studio\update.cjs"` (Windows) or `node ~/.antigravity-studio/update.cjs` (macOS/Linux).
- **After an official Antigravity update:** all themes, snippets, scratchpad, bookmarks, wallpapers & custom CSS persist safely in Electron `app_storage.json`. Launch via your hooked shortcut or run `node ~/.antigravity-studio/patcher.cjs --restart`.
- **Offline diagnostics:** `node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --doctor` (Windows) / `node ~/.antigravity-studio/patcher.cjs --doctor` (macOS/Linux).
- **Clean factory uninstall (restores `app.asar.bak` & original shortcuts):**
  ```powershell
  # Windows
  node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --unpatch
  ```
  ```bash
  # macOS / Linux
  node ~/.antigravity-studio/patcher.cjs --unpatch
  ```

</details>

---

## ⌨️ Editable Keyboard Shortcuts & Development

All shortcuts are customizable in **Settings → Keyboard shortcuts** (click any pill to record a new keybinding):

| Default Shortcut | Action |
| :--- | :--- |
| `Alt + Shift + K` | Open **Command Palette, Live Theme Preview & Global Chat Search** |
| `Alt + Shift + Z` | Toggle **Zen Focus Mode** |
| `Alt + Shift + H` | Toggle **Smart Privacy Curtain** (selective zero-DOM blur) |
| `Alt + Shift + Q` | Open **Quick Chips, Snippets, Scratchpad & Prompt Queue** |
| `Alt + Shift + B` | Open **Chat Bookmarks** drawer |
| `Alt + Shift + M` | Export current conversation to **Markdown (`.md`)** |
| `Alt + ↑` / `Alt + ↓` | Jump to previous / next user prompt |

<details>
<summary><b>⚙️ Full 7-Tab Native Settings Map &amp; Local Development Commands</b></summary>

| Official Settings Tab | Antigravity Studio Controls |
| :--- | :--- |
| **General** | Command Palette (`Alt+Shift+K`), Zen Focus Mode (`Alt+Shift+Z`), Memory Saver, Pause FX on Blur, Calm Inline Diffs, Live Code Preview, Quick Chips / Scratchpad / Prompt Queue, Chat Bookmarks, Long Code Folding, Prompt Navigation, Studio UI Language (`Auto / EN / RU`), 1-Click SHA-256 Updater, Settings Export/Import/Reset |
| **Appearance** | 22 Theme Bundles, 6 Accents, 9 Procedural Backdrops + Local PNG/GIF/MP4, 5 Particle FX, 5 Composer Border FX, Cursor Glow, Typing Sparks, Font Size (`85%–120%`), Local UI/Code Fonts + Ligatures · **Advanced settings:** Time-of-Day, Specular Glass, Neon/CRT Post-FX, Film Grain (`0%` CPU), 3-Picker Custom Theme Builder, `AGY-STYLE:...` (with pre-apply preview) & Sanitized Custom CSS |
| **Voice** | Hide composer voice microphone button |
| **Keyboard shortcuts** | Native Antigravity-style editable shortcut pills with live recorder & reset |
| **Notifications** | Sidebar running beam & `(N)` badge, Offline Web Audio Chimes (`Glass` / `Zen` / `Radar`) + smart filter |
| **Models & Usage** | 0-CDP Context & Token Cockpit 2.0, Daily Token Budget Alert, Prompt Token Meter, Hide upgrade promo banner |
| **Permissions** | Secret Guard, AI Command Shield, Smart Privacy Curtain, Custom Secret Guard & Privacy keywords/domains |

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                 # build 19-module bundle + run 17 security & DOM tests
npm run patch:build-only # dry-run ASAR patch without touching installed Antigravity
npm run patch:restart    # build, patch app.asar & relaunch Antigravity
npm run doctor           # offline diagnostics
npm run unpatch          # restore factory app.asar.bak
```

</details>

---

<div align="center">
<sub>If Antigravity Studio makes your daily workflow cleaner and faster, consider leaving a ⭐ · Released under the <a href="./LICENSE">MIT License</a></sub>
</div>
