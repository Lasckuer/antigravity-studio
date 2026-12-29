<div align="center">

<img src="./assets/logo.svg" width="108" height="108" alt="Antigravity Studio Logo" />

# Antigravity Studio

**The local customization, observability, security & productivity suite for Google Antigravity 2.x**

🌐 **Language:** **English** · [Русский](./docs/README_ru.md)

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?label=release&style=flat-square&color=38BDF8&labelColor=0F172A" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/stargazers"><img src="https://img.shields.io/github/stars/Lasckuer/antigravity-studio?style=flat-square&color=FACC15&labelColor=0F172A" alt="GitHub Stars" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&label=tests&labelColor=0F172A" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/CDP%20%7C%20telemetry-0%20%7C%200-22C55E?style=flat-square&labelColor=0F172A" alt="0 CDP, 0 telemetry" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-64748B?style=flat-square&labelColor=0F172A" alt="Platforms" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-22C55E?style=flat-square&labelColor=0F172A" alt="MIT License" /></a>
</p>

[**Install**](#-quick-install) · [**Features**](#-what-you-get) · [**Showcase**](#%EF%B8%8F-visual-showcase) · [**Shortcuts**](#%EF%B8%8F-keyboard-shortcuts) · [**Security**](./SECURITY.md) · [**Changelog**](./CHANGELOG.md)

<br />

<img src="./assets/antigravity-signature.webp" width="100%" alt="Antigravity Studio Showcase — Dark & Light" />

<sub><i>Native 7-Tab Settings · 0-CDP Topbar Context Cockpit (X-Ray & 30-Day Heatmap) · Optical Dark & Light Themes · Privacy Curtain · Secret Guard</i></sub>

</div>

<br />

| Visual Engine | 0-CDP Telemetry | Local Security | Clean Architecture |
| :---: | :---: | :---: | :---: |
| **16 themes · 8 backdrops · 5 FX**<br><sub>11 Dark/Glass + 5 Light · 5 Composer FX · `AGY-STYLE`</sub> | **Context Cockpit & Token Meter**<br><sub>1:1 context sync · 5m KV timer · 30-day Heatmap</sub> | **Zero-network protection**<br><sub>Secret Guard · Command Shield · Privacy Curtain</sub> | **Boot Fuse + SHA-256**<br><sub>3-file ASAR patch · 1-command `app.asar.bak` restore</sub> |

---

## ⚡ Quick Install

> **Requirements:** **Node.js 18+** and **Google Antigravity 2.x**.  
> The installer downloads **immutable GitHub Releases only**, verifies **`SHA256SUMS.txt`** before writing files, and installs `@electron/asar` with `--ignore-scripts`.

**Windows (PowerShell):**
```powershell
irm https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.ps1 | iex
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.sh | bash
```

> [!IMPORTANT]
> **Run the installer in your own external terminal** — do not ask Antigravity's built-in AI agent to restart itself, as closing `Antigravity` terminates the active chat session. Future updates can be installed in 1 click from **Settings → General**.

<details>
<summary><b>Pin a version · Update manually · Re-apply after IDE update · Factory rollback</b></summary>

- **Pin a specific release:** `install.ps1 -Tag v1.2.0` (Windows) or `install.sh --tag v1.2.0` (macOS/Linux).
- **Manual update:** `node "$env:USERPROFILE\.antigravity-studio\update.cjs"` (Windows) / `node ~/.antigravity-studio/update.cjs` (macOS/Linux).
- **After an official Antigravity update:** your themes, snippets, scratchpad, bookmarks, wallpapers, and custom CSS stay safely in Electron `app_storage.json`. Relaunch via your hooked shortcut or run `node ~/.antigravity-studio/patcher.cjs --restart`.
- **Clean factory uninstall (restores `app.asar.bak` and original shortcuts):**
  - Windows: `node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --unpatch`
  - macOS / Linux: `node ~/.antigravity-studio/patcher.cjs --unpatch`

</details>

---

## ✨ What You Get

### ⚙️ Native 7-Tab Settings Integration
No foreign sidebar tabs, no floating corner buttons, and zero interference with Google Antigravity's native UI or its 30 built-in languages. Every Studio option lives directly inside official Antigravity Settings cards (`.agy-card`) anchored by language-independent `data-testid` markers, with Studio's own cards adapting automatically to **English** or **Russian** (`Auto / EN / RU`):

| Official Settings Tab | Antigravity Studio Controls |
| :--- | :--- |
| **General** | Turn Minimap, Live Code Preview, Quick Chips & Scratchpad, Chat Bookmarks, Code Folding, Prompt Navigation, Studio UI Language, 1-click GitHub Releases Updater, Settings Export / Import / Reset |
| **Appearance** | 16 Dark/Glass & Light Theme Bundles, 6 Accent Palettes, 7 Procedural Backdrops (incl. AI Hyperspace Warp & Neural Matrix) + Local PNG/GIF/MP4 Wallpapers, Time-of-Day Atmosphere, 5 Particle FX, 5 Composer Border FX, Specular Glass, Neon Bloom / CRT Retro, Cursor Glow, Typing Sparks, Chat Width & Font Scale, Local UI/Code Fonts, `AGY-STYLE:...` Codes, Sanitized Custom CSS |
| **Voice** | Hide composer voice microphone button |
| **Keyboard shortcuts** | Built-in Antigravity Studio hotkey reference |
| **Notifications** | Sidebar running beam & taskbar unread `(N)` badge |
| **Models & Usage** | 0-CDP Context & Token Cockpit, Daily Token Budget Alert, Live Prompt Token Meter, Hide upgrade promo banner |
| **Permissions** | Secret Guard, AI Command Shield, Smart Privacy Curtain |

---

### 📊 0-CDP Context & Token Cockpit
Docked cleanly into Antigravity's top titlebar with zero CDP ports and zero background daemons — reads local `transcript.jsonl` asynchronously:
- **1:1 Context Ring, Burn-Rate & 5-Min KV-Cache Timer:** live fill percentage synced directly with Antigravity's context indicator, projected turns to 97% compaction, context spike alerts, real-time cache warmth countdown, and `tok/s`.
- **4 Analytical Views:** **Context X-Ray** (cache / input / output / thinking composition + top tool activity + optional daily token budget bar), **Turns** (proportional tool activity bars + spike-highlighted request ledger), **Models** (per-model & API cost breakdown), and **30 Days** (activity heatmap + trends).
- **Quick Actions:** 1-click `/compact` composer insert, recent sessions switcher, and offline `CSV` / `JSON` export.

---

### 🎨 Visual Engine & Optical Themes
- **16 Curated Theme Bundles (11 Dark/Glass + 5 Light):** `Default`, `Liquid Glass`, `Vesper`, `Kanagawa`, `Catppuccin Mocha`, `Rosé Pine`, `Tokyo Night`, `Obsidian Glass`, `Midnight Nebula`, `Emerald Dark`, `Warm Night`, plus 5 daylight themes (`Warm Paper`, `Frost Light`, `Catppuccin Latte`, `Rosé Pine Dawn`, `Kanagawa Lotus`). Each preset applies a full UI palette (tokens, segmented switches, syntax highlighting), signature typography, backdrop, particle FX, and composer border FX in 1 click.
- **AI-Reactive Backdrops & FX:** 7 procedural Canvas2D scenes (`Aether Cipher`, `Optical Prism`, always-on `Neural Matrix` digital rain, 3D `Hyperspace Warp (AI)`, `Liquid Prism`, `Deep Nebula`, `Synth Grid`) or your own local **PNG / GIF / MP4 / WebM**, plus 5 ambient particle FX (`Fireflies`, `Stardust`, `Constellation`, `Petals`, `Aurora`), pointer-tracked **Specular Glass** rims, and **Optical Post-FX** (`Neon Bloom` / `CRT Retro`).
- **Composer & Typography Craft:** 5 interactive **Composer Border FX** (`Prism Spin`, `Liquid Refract`, `Cyber Scan`, `Ember Trace`, `Soft Breathe`) with typing pulse & Enter launch burst, Cursor Glow, Typing Sparks, adaptive Chat Width (`Auto / Wide / Full`), Chat Font Scale (`90%–120%`), local UI/code font selectors with ligatures toggle, 1-line `AGY-STYLE:...` sharing, and sanitized **Live Custom CSS**.

---

### 🛡️ Security & Privacy Suite
- **Secret Guard:** scans your prompt locally before sending and flags leaked API keys, GitHub/AWS/Slack/Telegram tokens, JWTs, private keys, and URL credentials with 1-click `[REDACTED]` masking.
- **AI Command Shield:** highlights destructive shell, Git, and SQL commands inside agent code blocks before you run them.
- **Smart Privacy Curtain (`Alt+Shift+H`):** zero-DOM `CSS.highlights` selective blur over file paths, IP addresses, emails, and tokens — ideal for screen sharing and demos.

---

### 🧭 Chat & Productivity Tools
- **Quick Chips, Snippets, Scratchpad & Prompt Queue (`Alt+Shift+Q`):** frameless native inline chip bar floating cleanly above the chat composer, dedicated **Snippets**, **Scratchpad**, and **Prompt Queue** triggers (sequential auto-run with idle detection, attention pause, and Secret Guard protection), anchored popover with `Ctrl+Enter`, and automatic hiding over Settings or covering overlays.
- **Turn Minimap:** subtle right-edge vertical map of prompts, heavy responses, errors (`⚠`), and bookmarks (`★`).
- **Sandboxed Live Code Preview (`👁`):** offline `SVG` / `HTML` preview (`<iframe sandbox="">` with `default-src 'none'`), collapsible `JSON` tree, and sortable `CSV` table.
- **Chat Bookmarks & Markdown Export (`Alt+Shift+B` / `Alt+Shift+M`):** pin important messages per conversation and export clean `.md` transcripts locally.
- **Prompt Token Meter:** live multilingual token estimate (accounting for Cyrillic/code density) with 1-click repeated log & ANSI escape compression.
- **Quality of Life:** sticky folding for long code blocks (48+ lines), prompt turn navigation (`Alt+↑` / `Alt+↓`), sidebar active chat beam, and taskbar unread `(N)` badge.

---

## 🖼️ Visual Showcase

<table>
  <tr>
    <th width="50%">01 · Aether Cipher · Dark</th>
    <th width="50%">02 · Aether Cipher · Light</th>
  </tr>
  <tr>
    <td><img src="./assets/preview-aether-dark.png" width="100%" alt="Aether Cipher Dark" /></td>
    <td><img src="./assets/preview-aether-light.png" width="100%" alt="Aether Cipher Light" /></td>
  </tr>
  <tr>
    <th>03 · Warm Paper (Daylight)</th>
    <th>04 · Frost Light</th>
  </tr>
  <tr>
    <td><img src="./assets/preview-v2-warm-paper-3d.png" width="100%" alt="Warm Paper" /></td>
    <td><img src="./assets/preview-v2-frost-light.png" width="100%" alt="Frost Light" /></td>
  </tr>
  <tr>
    <th>05 · Neural Matrix & Activity Pulse</th>
    <th>06 · Secret Guard & Privacy Shield</th>
  </tr>
  <tr>
    <td><img src="./assets/preview-neural-matrix-3d.png" width="100%" alt="Neural Matrix" /></td>
    <td><img src="./assets/preview-secret-guard-3d.png" width="100%" alt="Secret Guard" /></td>
  </tr>
  <tr>
    <th>07 · Liquid Prism Aura</th>
    <th>08 · Synth Grid Backdrop</th>
  </tr>
  <tr>
    <td><img src="./assets/preview-liquid-prism.png" width="100%" alt="Liquid Prism" /></td>
    <td><img src="./assets/preview-synth-grid.png" width="100%" alt="Synth Grid" /></td>
  </tr>
</table>

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + Shift + H` | Toggle Smart Privacy Curtain |
| `Alt + Shift + Q` | Open Quick Chips, Prompt Snippets & Scratchpad |
| `Alt + Shift + B` | Open Chat Bookmarks drawer |
| `Alt + Shift + M` | Export current conversation to Markdown (`.md`) |
| `Alt + ↑` / `Alt + ↓` | Jump to previous / next user prompt |

---

## 🔒 Security & Architecture Invariants

Verified automatically on every build by `npm test`:
- **Zero open ports or background daemons:** `0` CDP flags, `0` local servers, `0` background watchers.
- **Zero network / unsafe sinks in UI bundle:** `0` `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function`, or `innerHTML` assignments.
- **Minimal 3-file ASAR patch:** touches only `dist/preload.js`, `dist/utils.js`, and `dist/ipcHandlers.js` inside `app.asar` with an untouched factory backup (`app.asar.bak`) and strict IPC allowlists.
- **Boot Fuse isolation:** all 17 runtime modules mount inside fault-tolerant guards so an upstream IDE change cannot break Antigravity.
- **Verified releases:** updater and installers enforce an HTTPS host allowlist and check `SHA256SUMS.txt` before replacing any file.

---

## 🛠️ Development

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                 # build bundle + run offline security & DOM test suite
npm run patch:build-only # dry-run ASAR patch without touching installed Antigravity
npm run patch:restart    # build, patch app.asar, and relaunch Antigravity
npm run doctor           # offline diagnostics
npm run unpatch          # restore factory app.asar.bak
```

---

## 📄 License

Released under the [MIT License](./LICENSE).
