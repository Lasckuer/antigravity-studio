<div align="center">

<img src="./assets/logo.svg" width="96" height="96" alt="Antigravity Studio Logo" />

# Antigravity Studio

**Themes, 0-CDP Context & Token Cockpit, Secret Guard, Privacy Curtain, Turn Minimap, Live Code Preview & Native Settings Suite for Google Antigravity 2.x**

🌐 **README:** **English** · [Русский](./docs/README_ru.md)

<br />

7 Dark & Light Themes · Live Wallpapers & FX · Topbar Context Cockpit (`0 CDP` · X-Ray · 30-day Heatmap) · Secret Guard & AI Command Shield · Privacy Curtain (`Alt+Shift+H`) · Turn Minimap · Sandboxed Code Preview (`👁`) · Quick Chips (`Alt+Shift+Q`) · Native 7-Tab Settings

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?label=release&style=flat-square&color=38BDF8&labelColor=0F172A" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/stargazers"><img src="https://img.shields.io/github/stars/Lasckuer/antigravity-studio?style=flat-square&color=FACC15&labelColor=0F172A" alt="GitHub Stars" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&label=tests&labelColor=0F172A" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/ports%20%7C%20telemetry-0%20%7C%200-22C55E?style=flat-square&labelColor=0F172A" alt="0 ports, 0 telemetry" />
  <img src="https://img.shields.io/badge/native%20languages-all%2030-38BDF8?style=flat-square&labelColor=0F172A" alt="All 30 native languages" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-64748B?style=flat-square&labelColor=0F172A" alt="Platforms" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-22C55E?style=flat-square&labelColor=0F172A" alt="MIT License" /></a>
</p>

[**Changelog**](./CHANGELOG.md) · [**Security**](./SECURITY.md) · [**Issues & Ideas**](https://github.com/Lasckuer/antigravity-studio/issues)

<br />

<img src="./assets/antigravity-signature.webp" width="100%" alt="Antigravity Studio Showcase — Dark & Light" />

<sub><i><b>Native Settings Integration</b> · <b>Topbar Context Cockpit (0 CDP · X-Ray · 30-day Heatmap)</b> · <b>Aether Cipher</b> · <b>Warm Paper</b> · <b>Frost Light</b> · <b>Liquid Prism</b> · <b>Privacy Curtain</b> · <b>Secret Guard</b>.</i></sub>

</div>

<br />

| Visual Engine | Context & Telemetry | Privacy & Security | Safety & Rollback |
| :---: | :---: | :---: | :---: |
| **7 themes · 7 backdrops · 5 FX**<br><sub>Dark & Light · Local PNG/GIF/MP4 · `AGY-STYLE`</sub> | **0 CDP · 0 daemons**<br><sub>1:1 context sync · 5m KV timer · 30-day Heatmap</sub> | **0 ports · 0 network**<br><sub>Secret Guard · Command Shield · Privacy Curtain</sub> | **Boot Fuse + SHA-256**<br><sub>3-file ASAR patch · 1-command `app.asar.bak` restore</sub> |

---

> [!NOTE]
> **Built for Google Antigravity's native 30 languages:** Antigravity Studio contains **zero DOM translation overhead** (~467 KB lightweight bundle). It never touches or overrides Antigravity's native localization, menus, or dialogs, and its own Settings cards automatically adapt to **English** or **Russian** (configurable in **Settings → General**).

> [!TIP]
> **Enjoying Antigravity Studio?** Leave a ⭐ **Star** at the top right — it helps other Antigravity users discover the project! Found a bug or want a feature? Open an issue in [**GitHub Issues**](https://github.com/Lasckuer/antigravity-studio/issues).

---

## ✨ Key Features

- **⚙️ Native 7-Tab Settings Integration:** every control lives directly inside official Antigravity Settings cards (`.agy-card`) across **General**, **Appearance**, **Voice**, **Keyboard shortcuts**, **Notifications**, **Models & Usage**, and **Permissions** — zero foreign sidebar tabs and zero floating corner capsules.
- **📊 Topbar Context & Token Cockpit (`0 CDP`):** 4-tab cockpit (**Context X-Ray**, **Turns**, **Models**, **30 Days**) reading local `transcript.jsonl` logs asynchronously — 1:1 context bar sync, 5-minute KV-cache countdown, real `tok/s`, `/compact` one-click insert, recent sessions, and offline `CSV`/`JSON` export.
- **🎨 Visual Suite & Optical Themes:** 7 Dark & Light palettes (**Obsidian Glass**, **Midnight Nebula**, **Emerald Dark**, **Warm Night**, **Warm Paper**, **Frost Light**), 6 accents, 6 procedural backdrops + local PNG/GIF/MP4 wallpapers, 5 ambient particle FX, Time-of-Day atmosphere, Prism Composer Aura, Cursor Glow, Typing Sparks, local UI & code fonts, `AGY-STYLE:...` share codes, and sanitized Live Custom CSS.
- **🛡️ Security & Privacy Suite:**
  - **Secret Guard:** flags leaked API keys, JWTs, private keys, and tokens in your prompt before sending.
  - **AI Command Shield:** highlights destructive shell, Git, and SQL commands inside agent code blocks.
  - **Smart Privacy Curtain (`Alt+Shift+H`):** zero-DOM `CSS.highlights` blur for paths, IPs, tokens, and emails during screen sharing.
- **🧭 Chat & Productivity Power-Ups:**
  - **Turn Minimap:** right-edge vertical map of prompts, heavy responses, errors `⚠`, and bookmarks `★`.
  - **Inline Live Code Preview (`👁`):** sandboxed `SVG`/`HTML` (`<iframe sandbox="">` with `default-src 'none'`), collapsible `JSON` tree, and sortable `CSV` table.
  - **Quick Chips & Scratchpad (`Alt+Shift+Q`):** 1-click prompt chips above the composer and persistent snippets.
  - **Chat Bookmarks & Markdown Export (`Alt+Shift+B` / `Alt+Shift+M`):** pin replies and export conversations locally.
  - **Prompt Token Meter, Code Block Folding, Prompt Navigation (`Alt+↑` / `Alt+↓`), Sidebar Running Beam & `(N)` badge.**
- **🔒 Boot Fuse & Minimal 3-File Patch:** all 17 modules load inside fault-isolated guards; only `dist/preload.js`, `dist/utils.js`, and `dist/ipcHandlers.js` are touched inside `app.asar`.

---

## ⚡ Quick Install (1 Command)

> **Requirements:** **Node.js 18+** and **Google Antigravity 2.x**. The installer fetches **immutable GitHub Releases only**, verifies **`SHA256SUMS.txt`** before installing, and runs `npm ci --omit=dev --ignore-scripts`.

**Windows (PowerShell):**
```powershell
irm https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.ps1 | iex
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.sh | bash
```

> [!IMPORTANT]
> **Run the installer in your own terminal — do not ask Antigravity's built-in AI agent to restart itself.**  
> Closing `Antigravity` from an active chat session terminates the agent process. Run the command in PowerShell / Terminal, then use the 1-click **Check updates** button in **Settings → General** for future releases.

<details>
<summary><b>📌 Pin a version · 🛟 Re-apply after IDE update · 🗑️ Clean Uninstall</b></summary>

- **Pin a specific release:** `install.ps1 -Tag v1.0.0` (Windows) or `install.sh --tag v1.0.0` (macOS/Linux).
- **Manual update:** `node "$env:USERPROFILE\.antigravity-studio\update.cjs"` (Windows) / `node ~/.antigravity-studio/update.cjs` (macOS/Linux).
- **Re-apply after official Antigravity update:** your settings, bookmarks, snippets, wallpapers, and custom CSS stay safely in Electron `app_storage.json`. Relaunch via your hooked shortcut or run `node ~/.antigravity-studio/patcher.cjs --restart`.
- **Clean factory rollback (restores `app.asar.bak` and original shortcuts):**
  - Windows: `node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --unpatch`
  - macOS / Linux: `node ~/.antigravity-studio/patcher.cjs --unpatch`

</details>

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

## ⌨️ Built-in Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + Shift + H` | Toggle Smart Privacy Curtain (blur secrets & paths) |
| `Alt + Shift + Q` | Open Quick Chips, Prompt Snippets & Scratchpad |
| `Alt + Shift + B` | Open Chat Bookmarks drawer |
| `Alt + Shift + M` | Export current conversation to Markdown (`.md`) |
| `Alt + ↑` / `Alt + ↓` | Jump to previous / next user prompt |

---

## 🛠️ Development & Commands

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                # build bundle + run full offline security & DOM test suite
npm run patch:build-only # dry-run ASAR patch without modifying installed Antigravity
npm run patch:restart   # build, patch app.asar, and relaunch Antigravity
npm run doctor          # offline diagnostics
npm run unpatch         # restore factory app.asar.bak
```

---

## 📄 License

Released under the [MIT License](./LICENSE).
