# Security Policy

## Security Architecture & Invariants

Antigravity Studio is designed with a minimal, auditable attack surface:

- **Zero CDP ports & zero background daemons:** does not open `--remote-debugging-port` or any local HTTP/WebSocket servers.
- **Zero network / `eval` / `new Function` / `innerHTML` in the UI bundle:** all themes, visual effects, telemetry parsers, and widgets run 100% locally in-process.
- **Strict IPC allowlists:**
  - Storage bridge (`window.__antigravity_studio_storage`) only reads/writes 8 allowlisted `antigravity_studio_*` keys.
  - Telemetry bridge (`window.__antigravity_studio_stats`) performs read-only async reads of UUID-validated local `transcript.jsonl` logs.
  - Updater bridge (`window.__antigravity_studio_updater`) only talks to `api.github.com` / `github.com/Lasckuer/antigravity-studio/releases` and verifies `SHA256SUMS.txt` before touching any local file.
- **Sandboxed Code Preview:** HTML/SVG previews run inside `<iframe sandbox="">` with `default-src 'none'`.
- **Sanitized Custom CSS:** blocks `@import`, `@charset`, `@namespace`, `expression()`, `image-set()`, remote `url()`, and `<style>` tag breakouts.
- **Minimal ASAR surface:** patches only 3 files (`dist/preload.js`, `dist/utils.js`, `dist/ipcHandlers.js`) and always keeps a verified clean factory backup (`app.asar.bak`).

## Reporting a Vulnerability

Please report security issues privately via GitHub Security Advisories or by opening a minimal report in [GitHub Issues](https://github.com/Lasckuer/antigravity-studio/issues) without disclosing exploit payloads publicly.
