<div align="center">

<img src="./assets/logo.svg" width="96" height="96" alt="Antigravity Studio Logo" />

# Antigravity Studio

**The local visual engine, 0-CDP observability cockpit, security shield & RAM saver for Google Antigravity 2.x**

**English** · [Русский](./docs/README_ru.md)

16 theme preset bundles · AI-reactive 3D Warp & Neural Matrix · 5 Composer FX · 0-CDP Context Cockpit & Prompt Queue · Secret & Command Shield · Native Settings Overhaul · Built-in RAM Saver

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?style=flat-square&color=38BDF8&labelColor=0B1120&label=Release" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&color=22C55E&labelColor=0B1120&label=CI" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/CDP%20%7C%20Network-0%20%7C%200-22C55E?style=flat-square&labelColor=0B1120" alt="0 CDP, 0 Network" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-475569?style=flat-square&labelColor=0B1120" alt="Platforms" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-A78BFA?style=flat-square&labelColor=0B1120" alt="MIT License" /></a>
</p>

[**Install**](#-30-second-quick-install) · [**16 Themes**](#01--16-theme-preset-bundles--optical-engine) · [**AI Backdrops & FX**](#02--ai-reactive-backdrops--interactive-composer-fx) · [**Cockpit & Security**](#03--0-cdp-context-cockpit-prompt-queue--security) · [**Why Studio?**](#04--why-antigravity-studio-stock-vs-studio) · [**Safety**](#-account-safety--zero-network-architecture) · [**Changelog**](./CHANGELOG.md)

<br />

<!-- Automatically matches GitHub's active Dark or Light theme -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/preview-aether-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/preview-aether-light.png" />
  <img src="./assets/antigravity-signature.webp" width="100%" alt="Antigravity Studio — Dark & Light Preview" />
</picture>

<sub><i>Auto-adapts to your GitHub theme · Zero DOM translator overhead · 100% compatible with all 30 native Antigravity languages</i></sub>

</div>

> **Independent Open-Source Project:** Antigravity Studio is a local MIT customization suite and is not affiliated with or endorsed by Google LLC. Zero API proxying, zero credential access, zero telemetry — see [Account Safety & Zero-Network Architecture](#-account-safety--zero-network-architecture).

---

## 01 · 16 Theme Preset Bundles & Optical Engine

<p align="center">
  <img src="./assets/themes-palette.svg" width="100%" alt="Antigravity Studio — 16 Theme Preset Bundles (11 Dark/Glass + 5 Light)" />
</p>

- **Full native UI & syntax recoloring in 1 click:** Clicking any preset applies a cohesive bundle — native Tailwind/shadcn tokens (`--background`, `--card`, `--sidebar`, `--secondary`, `--border`, `--primary`, segmented pill switches, Prism syntax), signature typography, theme-tinted backdrop, ambient particles, and matching composer border FX.
- **11 Dark & Glass + 5 Daylight palettes:** Features refractive **Liquid Glass**, **Vesper**, **Tokyo Night**, **Catppuccin Mocha**, **Kanagawa**, **Rosé Pine**, **Midnight Nebula**, **Emerald Dark**, **Obsidian Glass**, **Warm Night**, plus 5 daylight themes (**Warm Paper**, **Frost Light**, **Catppuccin Latte**, **Rosé Pine Dawn**, **Kanagawa Lotus**).
- **Clean native Settings replacement:** Replaces duplicated stock *Appearance* controls safely (hiding stock Theme, Font, Font Size & separate Light/Dark HEX cards while keeping native Language, Contrast, Seasonal & Conversation Width) and tucks power-user controls neatly inside **Advanced settings** at the bottom.

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Warm Paper · Daylight Suite</strong><br />
      <sub>Optical paper canvas · Counter-inverted media · Crisp light Studio popovers</sub><br /><br />
      <img src="./assets/preview-v2-warm-paper-3d.png" width="100%" alt="Warm Paper Daylight Theme" />
    </td>
    <td width="50%" align="center">
      <strong>Frost Light · High-Clarity Daylight</strong><br />
      <sub>Cool daylight frost · Native segmented switches · Local UI/Code fonts</sub><br /><br />
      <img src="./assets/preview-v2-frost-light.png" width="100%" alt="Frost Light Theme" />
    </td>
  </tr>
</table>

<details>
<summary><b>📋 Ready-to-Paste 1-Click Style Codes (<code>AGY-STYLE:...</code>) — copy &amp; apply in Advanced settings</b></summary>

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

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Neural Matrix · Always-On Digital Rain</strong><br />
      <sub>Classic falling glyphs in theme colors · Smooth AI color, radar &amp; scan-beam morphs</sub><br /><br />
      <img src="./assets/preview-neural-matrix-3d.png" width="100%" alt="Neural Matrix Live AI Wallpaper" />
    </td>
    <td width="50%" align="center">
      <strong>Liquid Prism &amp; Synth Grid Worlds</strong><br />
      <sub>7 procedural Canvas2D scenes or your own local PNG / GIF / MP4 / WebM</sub><br /><br />
      <img src="./assets/preview-liquid-prism.png" width="100%" alt="Liquid Prism Wallpaper" />
    </td>
  </tr>
</table>

- **AI-Reactive 3D Hyperspace Warp & Always-On Neural Matrix:** Both scenes track real agent activity (`thinking`, `tool` file reading/analysis, `streaming` at live `tok/s`, `attention`) with continuous RGB color morphing, zero cursor wobble, zero false triggers on Settings/chat switches, and uninterrupted motion even while typing follow-up prompts mid-turn.
- **5 Interactive Composer Border FX (`composerFx`):** Choose `Prism Spin`, `Liquid Refract` (pointer-tracked crystal highlight), `Cyber Scan` (orbital laser comet + HUD corner brackets), `Ember Trace` (dual warm molten arcs), or `Soft Breathe` — complete with typing rhythm pulse and Enter launch wave.
- **Optical Post-FX & Local Media:** Add 5 ambient particle layers (`Fireflies`, `Stardust`, `Constellation`, `Petals`, `Aurora`), cursor-tracked **Specular Glass** rims, **Neon Bloom / CRT Retro**, or upload any local **PNG / GIF / MP4 / WebM** file (100% offline, auto-pauses when hidden).

<details>
<summary><b>🌌 Preview Synth Grid &amp; Full Dark/Light Showcase</b></summary>

<table>
  <tr>
    <td width="50%"><img src="./assets/preview-synth-grid.png" width="100%" alt="Synth Grid" /></td>
    <td width="50%"><img src="./assets/antigravity-signature.webp" width="100%" alt="Full Showcase" /></td>
  </tr>
</table>

</details>

---

## 03 · 0-CDP Context Cockpit, Prompt Queue & Security

<p align="center">
  <img src="./assets/preview-secret-guard-3d.png" width="100%" alt="Secret Guard, Privacy Curtain & 0-CDP Telemetry" />
</p>

- **0-CDP Topbar Context & Token Cockpit:** Docks cleanly in the titlebar and reads local `transcript.jsonl` asynchronously — 1:1 context fill ring, **Context Burn-Rate & turns-to-compact forecast**, **Context Spike alerts**, 5-minute KV-cache TTL countdown, proportional **Tool Activity bars**, configurable **Daily Token Budget Alert** (`1M–25M`), 30-day activity heatmap, 1-click `/compact`, and offline `CSV`/`JSON` export.
- **Prompt Queue, Quick Chips & Scratchpad (`Alt+Shift+Q`):** Native frameless chip bar floating cleanly above the composer with separate **Snippets**, **Scratchpad**, and **Prompt Queue** triggers (sequential auto-run on stable idle with automatic safety pauses for approval dialogs or Secret Guard alerts).
- **Local Security & Privacy Shield:** **Secret Guard** catches leaked API keys, GitHub/AWS/Slack/Telegram tokens, JWTs & private keys before sending (1-click `[REDACTED]`); **AI Command Shield** flags destructive shell/Git/SQL blocks; **Smart Privacy Curtain** (`Alt+Shift+H`) selectively blurs paths, IPs, emails & tokens via zero-DOM `CSS.highlights`.
- **Chat Utilities:** Sandboxed inline **Live Code Preview** (`SVG`/`HTML` with `default-src 'none'`, collapsible `JSON` tree, sortable `CSV` table), **Chat Bookmarks & Markdown Export** (`Alt+Shift+B` / `Alt+Shift+M`), **Prompt Token Meter** with noisy log/ANSI compression, long code block folding (48+ lines), prompt navigation (`Alt+↑`/`Alt+↓`), and **Sidebar Running Beam** + `(N)` badge.

---

## 04 · Why Antigravity Studio? (Stock vs Studio)

| Area | Stock Antigravity 2.x | With Antigravity Studio |
| :--- | :--- | :--- |
| **Themes & Atmosphere** | Basic Dark/Light + manual HEX pickers | **16 curated theme bundles** (11 Dark/Glass + 5 Light), 7 procedural backdrops, local GIF/MP4, 5 particle FX, 5 Composer FX, Specular Glass & CRT/Bloom |
| **Context & Token Telemetry** | Basic context meter only | **0-CDP Cockpit**: burn-rate, turns-to-compact, spike alerts, 5m KV-cache timer, tool bars, daily budget alert, 30-day heatmap & CSV/JSON export |
| **Prompt Workflow** | Single prompt box | **Prompt Queue** (safe auto-run), native **Quick Chips**, persistent **Scratchpad**, **Prompt Token Meter**, **Bookmarks** & **Markdown export** |
| **Security & Screen Sharing** | Manual check before sending / sharing | **Secret Guard** (`[REDACTED]` in 1 click), **AI Command Shield** & zero-DOM **Privacy Curtain** (`Alt+Shift+H`) |
| **Long-Session RAM Usage** | Keeps off-screen turns & image caches resident | **Built-in Memory Saver**: `content-visibility: auto` on off-screen messages, `1x` backdrop canvas DPR, zero unnecessary blur layers & auto `webFrame.clearCache()` while minimized |
| **Settings UX** | Separate Appearance / Light / Dark blocks | **Unified Native 7-Tab Integration** — replaces duplicated Appearance controls cleanly and groups power-user tools under bottom **Advanced settings** |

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

- **Pin a specific release:** `install.ps1 -Tag v1.3.0` (Windows) or `install.sh --tag v1.3.0` (macOS/Linux).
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

## 🔒 Account Safety & Zero-Network Architecture

> [!NOTE]
> **Zero Google Account Risk · Zero CDP Ports · Zero Outbound UI Traffic**
>
> - **No API proxying, relay, or account sharing:** Antigravity Studio never intercepts auth tokens, cookies, or model requests — Antigravity talks directly to Google servers exactly as shipped.
> - **Zero open ports or background daemons:** `0` `--remote-debugging-port` flags, `0` local HTTP/WebSocket servers, `0` resident background processes.
> - **Zero unsafe sinks in UI bundle (enforced by CI):** `0` `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function`, or `innerHTML` assignments across all 16 modules.
> - **Minimal 3-file ASAR patch + Boot Fuse:** Touches only `dist/preload.js`, `dist/utils.js`, and `dist/ipcHandlers.js` with an untouched factory backup (`app.asar.bak`) and independent error boundaries around every module.

```mermaid
flowchart LR
  BAK["app.asar.bak\n(Factory Backup)"] -. "1-command --unpatch" .-> ASAR["app.asar\n(Minimal 3-File Patch)"]
  ASAR --> PRE["dist/preload.js\n(Storage, RAM Saver & 16-Module Boot Fuse)"]
  ASAR --> UTL["dist/utils.js\n(Subframe Theme Sync)"]
  ASAR --> IPC["dist/ipcHandlers.js\n(Allowlisted Stats & SHA-256 Updater)"]
  PRE --> UI["100% Local Renderer UI\n0 CDP · 0 Network · 0 eval · 0 innerHTML"]
  IPC --> LOG["Local transcript.jsonl\n(Async 0-CDP Cockpit Read)"]
```

---

## ⌨️ Keyboard Shortcuts & Native Settings Map

| Shortcut | Action |
| :--- | :--- |
| `Alt + Shift + H` | Toggle **Smart Privacy Curtain** (selective zero-DOM blur) |
| `Alt + Shift + Q` | Open **Quick Chips, Snippets, Scratchpad & Prompt Queue** |
| `Alt + Shift + B` | Open **Chat Bookmarks** drawer |
| `Alt + Shift + M` | Export current conversation to **Markdown (`.md`)** |
| `Alt + ↑` / `Alt + ↓` | Jump to previous / next user prompt |

<details>
<summary><b>⚙️ Full 7-Tab Native Settings Map &amp; Local Development Commands</b></summary>

| Official Settings Tab | Antigravity Studio Controls |
| :--- | :--- |
| **General** | Memory Saver, Live Code Preview, Quick Chips / Scratchpad / Prompt Queue, Chat Bookmarks, Long Code Folding, Prompt Navigation, Studio UI Language (`Auto / EN / RU`), 1-Click SHA-256 Updater, Settings Export/Import/Reset |
| **Appearance** | 16 Theme Bundles, 6 Accents, 7 Procedural Backdrops + Local PNG/GIF/MP4, 5 Particle FX, 5 Composer Border FX, Cursor Glow, Typing Sparks, Font Size (`85%–120%`), Local UI/Code Fonts + Ligatures · **Advanced settings:** Time-of-Day, Specular Glass, Neon/CRT Post-FX, `AGY-STYLE:...` & Sanitized Custom CSS |
| **Voice** | Hide composer voice microphone button |
| **Keyboard shortcuts** | Built-in Antigravity Studio hotkey reference |
| **Notifications** | Sidebar running beam & taskbar unread `(N)` badge |
| **Models & Usage** | 0-CDP Context & Token Cockpit, Daily Token Budget Alert, Prompt Token Meter, Hide upgrade promo banner |
| **Permissions** | Secret Guard, AI Command Shield, Smart Privacy Curtain |

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                 # build 16-module bundle + run 16 security & DOM tests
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
