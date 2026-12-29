<div align="center">

<img src="./assets/logo.svg" width="96" height="96" alt="Antigravity Studio" />

# Antigravity Studio

**The local visual engine, 0-CDP observability cockpit, security shield & RAM saver for Google Antigravity 2.x**

<p>
  <b>English</b> · <a href="./docs/README_ru.md">Русский</a>
</p>

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?style=flat-square&color=38BDF8&labelColor=0B1120&label=release" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&color=22C55E&labelColor=0B1120&label=tests" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/CDP%20%7C%20network-0%20%7C%200-22C55E?style=flat-square&labelColor=0B1120" alt="0 CDP, 0 network" />
  <img src="https://img.shields.io/badge/OS-Windows%20%7C%20macOS%20%7C%20Linux-64748B?style=flat-square&labelColor=0B1120" alt="OS" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-A78BFA?style=flat-square&labelColor=0B1120" alt="MIT License" /></a>
</p>

<p>
  <a href="#-quick-install"><b>Install</b></a> ·
  <a href="#-16-theme-preset-bundles"><b>16 Themes</b></a> ·
  <a href="#-feature-matrix"><b>Features</b></a> ·
  <a href="#-1-click-style-codes"><b>Style Codes</b></a> ·
  <a href="#-architecture--security"><b>Architecture</b></a> ·
  <a href="./CHANGELOG.md"><b>Changelog</b></a>
</p>

<br />

<!-- Auto-adapts to GitHub's active Dark or Light theme -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/preview-aether-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/preview-aether-light.png" />
  <img src="./assets/antigravity-signature.webp" width="100%" alt="Antigravity Studio Preview" />
</picture>

<sub><i>Automatically adapts to your GitHub theme · Zero DOM translation overhead · Fully compatible with all 30 native Antigravity languages</i></sub>

</div>

<br />

<!-- Bento Feature Overview (2x2) -->
<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h3>🎨 Visual Engine &amp; 16 Theme Bundles</h3>
      11 Dark/Glass + 5 Light themes (<code>Liquid Glass</code>, <code>Vesper</code>, <code>Tokyo Night</code>, <code>Catppuccin</code>, <code>Kanagawa</code>, <code>Rosé Pine</code>…) with full native token recoloring, 7 procedural backdrops (incl. <b>AI Hyperspace Warp</b> &amp; always-on <b>Neural Matrix</b>), local PNG/GIF/MP4 wallpapers, 5 particle FX, 5 interactive <b>Composer Border FX</b>, Specular Glass &amp; CRT/Neon Bloom.
    </td>
    <td width="50%" valign="top">
      <h3>📊 0-CDP Context &amp; Token Cockpit</h3>
      Docked natively into the top titlebar with <b>0 CDP ports</b> and <b>0 background daemons</b>. Reads local <code>transcript.jsonl</code> asynchronously for 1:1 context sync, burn-rate &amp; turns-to-compact forecast, context spike alerts, 5-minute KV-cache countdown, proportional tool bars, daily token budget alerts, 30-day heatmap, <code>/compact</code> insert &amp; CSV/JSON export.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🛡️ Local Security &amp; Productivity</h3>
      <b>Secret Guard</b> catches leaked API keys, JWTs &amp; private keys before send (1-click <code>[REDACTED]</code>). <b>AI Command Shield</b> highlights destructive shell/Git/SQL blocks. <b>Smart Privacy Curtain</b> (<code>Alt+Shift+H</code>) blurs paths, IPs &amp; tokens via zero-DOM <code>CSS.highlights</code>. Plus <b>Prompt Queue</b>, <b>Quick Chips &amp; Scratchpad</b>, <b>Sandboxed Live Code Preview</b> &amp; <b>Bookmarks</b>.
    </td>
    <td width="50%" valign="top">
      <h3>⚡ Native Settings &amp; RAM Saver</h3>
      Replaces duplicated stock <i>Appearance</i> controls seamlessly (hiding stock Theme/Font/Font Size &amp; Light/Dark HEX cards while keeping Language, Contrast, Seasonal &amp; Conversation Width) and moves power-user tools under <b>Advanced settings</b>. Built-in <b>Memory Saver</b> applies <code>content-visibility: auto</code> to off-screen turns and auto-flushes renderer caches while minimized.
    </td>
  </tr>
</table>

---

## ⚡ Quick Install

> **Requirements:** **Node.js 18+** and **Google Antigravity 2.x**.  
> Downloads **immutable GitHub Releases only**, verifies **`SHA256SUMS.txt`** before writing any file, and installs `@electron/asar` with `--ignore-scripts`.

<table>
<tr>
<th width="50%">Windows (PowerShell)</th>
<th width="50%">macOS / Linux (Bash)</th>
</tr>
<tr>
<td>

```powershell
irm https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.ps1 | iex
```

</td>
<td>

```bash
curl -fsSL https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.sh | bash
```

</td>
</tr>
</table>

> [!IMPORTANT]
> **Run the installer in your own external terminal** — do not ask Antigravity's built-in AI agent to restart itself, as closing `Antigravity` ends the active chat session. Future updates install in **1 click** from **Settings → General**.

<details>
<summary><b>Pin version · Update manually · Re-apply after IDE update · Factory rollback</b></summary>

| Task | Command |
| :--- | :--- |
| **Pin specific release** | `install.ps1 -Tag v1.2.0` (Windows) · `install.sh --tag v1.2.0` (macOS/Linux) |
| **Manual update** | `node "$env:USERPROFILE\.antigravity-studio\update.cjs"` · `node ~/.antigravity-studio/update.cjs` |
| **Re-apply after Antigravity update** | Launch via hooked shortcut or run `node ~/.antigravity-studio/patcher.cjs --restart` *(all settings persist in Electron `app_storage.json`)* |
| **Factory uninstall (`app.asar.bak`)** | `node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --unpatch` · `node ~/.antigravity-studio/patcher.cjs --unpatch` |

</details>

---

## 🎨 16 Theme Preset Bundles

Clicking any theme applies a complete, curated atmosphere in 1 click: full native Antigravity UI & Prism syntax tokens, signature typography, theme-tinted backdrop, ambient particles, and matching composer border FX.

<div align="center">
  <img src="./assets/themes-palette.svg" width="100%" alt="Antigravity Studio 16 Theme Preset Bundles" />
</div>

<details>
<summary><b>🖼️ Open full visual gallery (AI Neural Matrix, Secret Guard, Warm Paper, Synth Grid, Liquid Prism)</b></summary>

<br />

<table>
  <tr>
    <th width="50%">Signature Dark &amp; Light Overview</th>
    <th width="50%">Neural Matrix · Always-On AI Rain</th>
  </tr>
  <tr>
    <td><img src="./assets/antigravity-signature.webp" width="100%" alt="Overview" /></td>
    <td><img src="./assets/preview-neural-matrix-3d.png" width="100%" alt="Neural Matrix" /></td>
  </tr>
  <tr>
    <th>Secret Guard &amp; Privacy Shield</th>
    <th>Warm Paper (Daylight)</th>
  </tr>
  <tr>
    <td><img src="./assets/preview-secret-guard-3d.png" width="100%" alt="Secret Guard" /></td>
    <td><img src="./assets/preview-v2-warm-paper-3d.png" width="100%" alt="Warm Paper" /></td>
  </tr>
  <tr>
    <th>Liquid Prism Aura</th>
    <th>Synth Grid Backdrop</th>
  </tr>
  <tr>
    <td><img src="./assets/preview-liquid-prism.png" width="100%" alt="Liquid Prism" /></td>
    <td><img src="./assets/preview-synth-grid.png" width="100%" alt="Synth Grid" /></td>
  </tr>
</table>

</details>

---

## 📋 1-Click Style Codes (`AGY-STYLE:...`)

Copy any starter code below and paste it into **Settings → Appearance → Advanced settings → Style Code**:

| Starter Preset | What It Enables | Copy-Paste Code |
| :--- | :--- | :--- |
| **Liquid Glass Studio** | `Liquid Glass` · `Liquid Prism` · `Aurora` · `Liquid Refract` · `Specular Glass` | `AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoibGlxdWlkLWdsYXNzIiwiYWNjZW50IjoiY3lhbiIsIndhbGxwYXBlciI6InByaXNtLXdhdmVzIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiYXVyb3JhIiwiYW1iaWVudEludGVuc2l0eSI6InN1YnRsZSIsImNvbXBvc2VyRngiOiJsaXF1aWQtcmVmcmFjdCIsImNvbXBvc2VyR2xvdyI6dHJ1ZSwic3BlY3VsYXJHbGFzcyI6dHJ1ZSwiY3Vyc29yR2xvdyI6dHJ1ZX19` |
| **Emerald Matrix CRT** | `Emerald Dark` · `Neural Matrix` · `Fireflies` · `Cyber Scan` · `CRT Retro` | `AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoiZW1lcmFsZC10ZXJtaW5hbCIsImFjY2VudCI6ImVtZXJhbGQiLCJ3YWxscGFwZXIiOiJuZXVyYWwtbWF0cml4Iiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiZmlyZWZsaWVzIiwiYW1iaWVudEludGVuc2l0eSI6InN1YnRsZSIsImNvbXBvc2VyRngiOiJjeWJlci1zY2FuIiwiY29tcG9zZXJHbG93Ijp0cnVlLCJjcnRCbG9vbSI6ImNydC1yZXRybyIsInR5cGluZ1NwYXJrcyI6dHJ1ZX19` |
| **Midnight AI Warp** | `Midnight Nebula` · `Hyperspace Warp 3D` · `Constellation` · `Prism Spin` · `Neon Bloom` | `AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoibWlkbmlnaHQtbmVidWxhIiwiYWNjZW50IjoidmlvbGV0Iiwid2FsbHBhcGVyIjoiaHlwZXJzcGFjZS13YXJwIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiY29uc3RlbGxhdGlvbiIsImFtYmllbnRJbnRlbnNpdHkiOiJzdWJ0bGUiLCJjb21wb3NlckZ4IjoicHJpc20tc3BpbiIsImNvbXBvc2VyR2xvdyI6dHJ1ZSwic3BlY3VsYXJHbGFzcyI6dHJ1ZSwiY3J0Qmxvb20iOiJuZW9uLWJsb29tIiwiY3Vyc29yR2xvdyI6dHJ1ZSwidHlwaW5nU3BhcmtzIjp0cnVlfX0` |
| **Tokyo Night Cyber** | `Tokyo Night` · `Synth Grid` · `Constellation` · `Cyber Scan` · `Neon Bloom` | `AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoidG9reW8tbmlnaHQiLCJ3YWxscGFwZXIiOiJzeW50aC1ncmlkIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiY29uc3RlbGxhdGlvbiIsImNvbXBvc2VyRngiOiJjeWJlci1zY2FuIiwiY29tcG9zZXJHbG93Ijp0cnVlLCJzcGVjdWxhckdsYXNzIjp0cnVlLCJjcnRCbG9vbSI6Im5lb24tYmxvb20iLCJjdXJzb3JHbG93Ijp0cnVlLCJ0eXBpbmdTcGFya3MiOnRydWV9fQ` |

---

## ✨ Feature Matrix

### Native 7-Tab Settings Integration
No foreign sidebar tabs and no floating corner pills. Studio integrates directly inside official Antigravity Settings tabs via language-independent `data-testid` anchors, adapting Studio's own UI to **English** or **Russian** (`Auto / EN / RU`):

| Official Settings Tab | What Antigravity Studio Adds |
| :--- | :--- |
| **General** | **Memory Saver** (`content-visibility` + idle cache flush), Sandboxed Live Code Preview (`SVG`/`HTML`/`JSON`/`CSV`), Quick Chips / Scratchpad / Prompt Queue, Chat Bookmarks & Markdown Export, Long Code Folding (48+ lines), Prompt Navigation, Studio UI Language, 1-Click SHA-256 Updater, Settings Backup |
| **Appearance** | 16 Theme Preset Bundles (replaces stock Theme, Font, Font Size & Light/Dark HEX cards while preserving Language, Contrast, Seasonal & Conversation Width), 6 Accents, 7 Procedural Backdrops + Local PNG/GIF/MP4, 5 Particle FX, 5 **Composer Border FX**, Cursor Glow, Typing Sparks, Local UI/Code Fonts + Ligatures · **Advanced settings (bottom):** Time-of-Day, Specular Glass, Neon Bloom / CRT, `AGY-STYLE:...` & Sanitized Custom CSS |
| **Voice** | Hide composer voice microphone button |
| **Keyboard shortcuts** | Built-in Antigravity Studio hotkey reference |
| **Notifications** | Sidebar running chat beam & taskbar unread `(N)` badge |
| **Models & Usage** | 0-CDP Context & Token Cockpit, Daily Token Budget Alert (`1M–25M`), Live Prompt Token Meter, Hide upgrade promo banner |
| **Permissions** | Secret Guard, AI Command Shield, Smart Privacy Curtain |

### ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + Shift + H` | Toggle **Smart Privacy Curtain** (selective zero-DOM blur for screen sharing) |
| `Alt + Shift + Q` | Open **Quick Chips, Snippets, Scratchpad & Prompt Queue** |
| `Alt + Shift + B` | Open **Chat Bookmarks** drawer |
| `Alt + Shift + M` | Export current conversation to clean **Markdown (`.md`)** |
| `Alt + ↑` / `Alt + ↓` | Jump to previous / next user prompt |

---

## 🔒 Architecture & Security

```mermaid
flowchart LR
  A["app.asar.bak\n(Untouched Factory Backup)"] -. "1-command --unpatch" .-> B["app.asar\n(Minimal 3-File Patch)"]
  B --> P["dist/preload.js\n(Storage, Memory & 16-Module Boot Fuse)"]
  B --> U["dist/utils.js\n(Subframe Theme Sync)"]
  B --> I["dist/ipcHandlers.js\n(Allowlisted Stats & SHA-256 Updater)"]
  P --> R["100% Local Renderer UI\n0 CDP · 0 Network · 0 eval · 0 innerHTML"]
  I --> T["Local transcript.jsonl\n(Async 0-CDP Cockpit Read)"]
```

Every build is verified offline by `npm test` (16 automated checks):
- **Zero open ports or background daemons:** `0` CDP flags, `0` local servers, `0` external telemetry.
- **Zero unsafe sinks in UI bundle:** `0` `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function`, or `innerHTML` assignments.
- **Boot Fuse isolation:** all runtime modules mount inside independent error boundaries so upstream Antigravity updates can never break the IDE.
- **Verified releases:** installers and 1-click self-updater enforce an HTTPS host allowlist and check `SHA256SUMS.txt` before touching any file.

<details>
<summary><b>🛠️ Local development & diagnostics commands</b></summary>

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                 # build 16-module bundle + run security & DOM test suite
npm run patch:build-only # dry-run ASAR patch without touching installed Antigravity
npm run patch:restart    # build, patch app.asar, and relaunch Antigravity
npm run doctor           # offline installation diagnostics
npm run unpatch          # restore factory app.asar.bak
```

</details>

---

<div align="center">
<sub>Released under the <a href="./LICENSE">MIT License</a> · Built for <a href="https://github.com/Lasckuer/antigravity-studio">Google Antigravity 2.x</a></sub>
</div>
