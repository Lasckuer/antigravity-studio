<div align="center">

<img src="../assets/logo.svg" width="96" height="96" alt="Antigravity Studio Logo" />

# Antigravity Studio

**Темы, 0-CDP кокпит контекста и токенов, Секрет-щит, Шторка приватности, Миникарта чата, Живое превью кода и Нативные настройки для Google Antigravity 2.x**

🌐 **README:** [English](../README.md) · **Русский**

<br />

7 тёмных и светлых тем · Живые фоны и FX · Топбар-кокпит контекста (`0 CDP` · X-Ray · 30-дн. Heatmap) · Секрет-щит и Щит команд · Шторка приватности (`Alt+Shift+H`) · Миникарта · Живое превью (`👁`) · Быстрые чипы (`Alt+Shift+Q`) · Нативная интеграция в 7 вкладок Настроек

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?label=release&style=flat-square&color=38BDF8&labelColor=0F172A" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/stargazers"><img src="https://img.shields.io/github/stars/Lasckuer/antigravity-studio?style=flat-square&color=FACC15&labelColor=0F172A" alt="GitHub Stars" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&label=tests&labelColor=0F172A" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/ports%20%7C%20telemetry-0%20%7C%200-22C55E?style=flat-square&labelColor=0F172A" alt="0 портов, 0 телеметрии" />
  <img src="https://img.shields.io/badge/native%20languages-all%2030-38BDF8?style=flat-square&labelColor=0F172A" alt="Все 30 нативных языков" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-64748B?style=flat-square&labelColor=0F172A" alt="Платформы" />
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-22C55E?style=flat-square&labelColor=0F172A" alt="MIT License" /></a>
</p>

[**Changelog**](../CHANGELOG.md) · [**Безопасность**](../SECURITY.md) · [**Идеи и баги**](https://github.com/Lasckuer/antigravity-studio/issues)

<br />

<img src="../assets/antigravity-signature.webp" width="100%" alt="Antigravity Studio Showcase — Dark & Light" />

<sub><i><b>Нативные Настройки</b> · <b>Топбар-кокпит контекста (0 CDP · X-Ray · 30-дн. Heatmap)</b> · <b>Эфир-горизонт</b> · <b>Warm Paper</b> · <b>Frost Light</b> · <b>Жидкая призма</b> · <b>Шторка приватности</b> · <b>Секрет-щит</b>.</i></sub>

</div>

<br />

| Визуальный движок | Контекст и телеметрия | Приватность и безопасность | Надёжность и откат |
| :---: | :---: | :---: | :---: |
| **7 тем · 7 фонов · 5 FX**<br><sub>Тёмные и светлые · PNG/GIF/MP4 · `AGY-STYLE`</sub> | **0 CDP · 0 демонов**<br><sub>Синхронизация 1:1 · таймер KV 5 мин · Heatmap 30 дн.</sub> | **0 портов · 0 сети**<br><sub>Секрет-щит · Щит команд · Шторка приватности</sub> | **Boot Fuse + SHA-256**<br><sub>Патч 3 файлов ASAR · откат к `app.asar.bak`</sub> |

---

> [!NOTE]
> **Создан для официальной мультиязычности Google Antigravity (30 языков):** Antigravity Studio **не содержит DOM-переводчика и словарей** (~467 КБ лёгкий бандл). Он не вмешивается в родную локализацию, меню и диалоги Antigravity, а собственные карточки и виджеты Studio автоматически подстраиваются под **Русский** или **English** (переключается в **Настройки → Общие**).

> [!TIP]
> **Понравился проект?** Поставьте ⭐ **Star** в правом верхнем углу — это помогает другим разработчикам найти проект! Нашли баг или есть идея? Напишите в [**GitHub Issues**](https://github.com/Lasckuer/antigravity-studio/issues).

---

## ✨ Ключевые возможности

- **⚙️ Нативная интеграция в 7 официальных вкладок Настроек:** родные карточки `.agy-card` распределены по вкладкам **Общие**, **Внешний вид**, **Голос**, **Горячие клавиши**, **Уведомления**, **Модели и использование** и **Разрешения** — без лишних вкладок в сайдбаре и без угловых капсул.
- **📊 Топбар-кокпит контекста и токенов (`0 CDP`):** 4 вкладки (**Контекст X-Ray**, **Шаги**, **Модели**, **30 дней**) на асинхронном чтении локального `transcript.jsonl` — синхронизация 1:1 с окном контекста IDE, 5-мин. таймер KV-кэша, реальный `tok/s`, вставка `/compact` в 1 клик, недавние сессии и офлайн-экспорт `CSV`/`JSON`.
- **🎨 Визуальный движок и темы:** 7 светлых и тёмных палитр (**Obsidian Glass**, **Midnight Nebula**, **Emerald Dark**, **Warm Night**, **Warm Paper**, **Frost Light**), 6 акцентов, 6 процедурных фонов + локальные обои PNG/GIF/MP4, 5 режимов частиц, Атмосфера по времени суток, Призма поля ввода, Сияние курсора, Искры при печати, локальные шрифты UI/кода, коды стилей `AGY-STYLE:...` и безопасный Live Custom CSS.
- **🛡️ Безопасность и приватность:**
  - **Секрет-щит (Secret Guard):** предупреждает об API-ключах, JWT, приватных ключах и паролях в промпте до отправки.
  - **Щит опасных команд ИИ:** подсвечивает рискованные shell, Git и SQL команды в ответах агента.
  - **Шторка приватности (`Alt+Shift+H`):** точечное размытие путей, IP, ключей и email через `CSS.highlights` без изменения DOM.
- **🧭 Инструменты чата и продуктивности:**
  - **Миникарта чата (Turn Minimap):** вертикальная шкала ходов, тяжёлых ответов, ошибок `⚠` и закладок `★`.
  - **Живое превью кода (`👁`):** песочница `SVG`/`HTML` (`<iframe sandbox="">` с `default-src 'none'`), дерево `JSON` и сортируемые таблицы `CSV`.
  - **Быстрые чипы и черновик (`Alt+Shift+Q`):** 1-клик промпты над полем ввода и сохранённые сниппеты.
  - **Закладки чата и экспорт в Markdown (`Alt+Shift+B` / `Alt+Shift+M`):** закрепление важных ответов и локальный экспорт диалога.
  - **Токенометр промпта, сворачивание длинного кода, навигация по промптам (`Alt+↑` / `Alt+↓`), луч активных чатов в сайдбаре и бейдж `(N)`.**
- **🔒 Boot Fuse и минимальный патч 3 файлов:** все 17 модулей работают в изолированных контурах; внутри `app.asar` затрагиваются только `dist/preload.js`, `dist/utils.js` и `dist/ipcHandlers.js`.

---

## ⚡ Быстрая установка в 1 команду

> **Требования:** **Node.js 18+** и **Google Antigravity 2.x**. Установщик скачивает **только иммутабельные GitHub Releases**, проверяет **`SHA256SUMS.txt`** до запуска и ставит `@electron/asar` с `--ignore-scripts`.

**Windows (PowerShell):**
```powershell
irm https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.ps1 | iex
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.sh | bash
```

> [!IMPORTANT]
> **Запускайте установщик в своём терминале — не просите встроенного ИИ-агента Antigravity перезапускать сам себя.**  
> Закрытие `Antigravity` из активного чата прервёт сессию. Выполните команду в обычном PowerShell / Terminal, а дальнейшие обновления ставьте в 1 клик в **Настройки → Общие**.

<details>
<summary><b>📌 Конкретная версия · 🛟 Повторное применение после обновления IDE · 🗑️ Полное удаление</b></summary>

- **Закрепить релиз:** `install.ps1 -Tag v1.0.0` (Windows) или `install.sh --tag v1.0.0` (macOS/Linux).
- **Обновление вручную:** `node "$env:USERPROFILE\.antigravity-studio\update.cjs"` (Windows) / `node ~/.antigravity-studio/update.cjs` (macOS/Linux).
- **После официального обновления Antigravity:** все настройки, закладки, сниппеты, обои и CSS сохраняются в `app_storage.json`. Перезапустите IDE через ярлык или выполните `node ~/.antigravity-studio/patcher.cjs --restart`.
- **Чистый заводской откат (восстанавливает `app.asar.bak` и оригинальные ярлыки):**
  - Windows: `node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --unpatch`
  - macOS / Linux: `node ~/.antigravity-studio/patcher.cjs --unpatch`

</details>

---

## 🖼️ Визуальный обзор

<table>
  <tr>
    <th width="50%">01 · Эфир-горизонт · Dark</th>
    <th width="50%">02 · Эфир-горизонт · Light</th>
  </tr>
  <tr>
    <td><img src="../assets/preview-aether-dark.png" width="100%" alt="Aether Cipher Dark" /></td>
    <td><img src="../assets/preview-aether-light.png" width="100%" alt="Aether Cipher Light" /></td>
  </tr>
  <tr>
    <th>03 · Warm Paper (Светлая)</th>
    <th>04 · Frost Light</th>
  </tr>
  <tr>
    <td><img src="../assets/preview-v2-warm-paper-3d.png" width="100%" alt="Warm Paper" /></td>
    <td><img src="../assets/preview-v2-frost-light.png" width="100%" alt="Frost Light" /></td>
  </tr>
  <tr>
    <th>05 · Нейро-матрица и импульс</th>
    <th>06 · Секрет-щит и приватность</th>
  </tr>
  <tr>
    <td><img src="../assets/preview-neural-matrix-3d.png" width="100%" alt="Neural Matrix" /></td>
    <td><img src="../assets/preview-secret-guard-3d.png" width="100%" alt="Secret Guard" /></td>
  </tr>
  <tr>
    <th>07 · Жидкая призма</th>
    <th>08 · Фон Synth Grid</th>
  </tr>
  <tr>
    <td><img src="../assets/preview-liquid-prism.png" width="100%" alt="Liquid Prism" /></td>
    <td><img src="../assets/preview-synth-grid.png" width="100%" alt="Synth Grid" /></td>
  </tr>
</table>

---

## ⌨️ Горячие клавиши

| Сочетание | Действие |
| :--- | :--- |
| `Alt + Shift + H` | Шторка приватности (размытие секретов и путей) |
| `Alt + Shift + Q` | Быстрые чипы, сниппеты промптов и черновик |
| `Alt + Shift + B` | Панель закладок чата |
| `Alt + Shift + M` | Экспорт текущего диалога в Markdown (`.md`) |
| `Alt + ↑` / `Alt + ↓` | Переход к предыдущему / следующему промпту |

---

## 🛠️ Разработка и команды

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                # сборка бандла + полный офлайн-прогон тестов безопасности и DOM
npm run patch:build-only # тестовая сборка ASAR без изменения установленного Antigravity
npm run patch:restart   # сборка, патч app.asar и перезапуск Antigravity
npm run doctor          # офлайн-диагностика
npm run unpatch         # восстановление заводского app.asar.bak
```

---

## 📄 Лицензия

Распространяется под лицензией [MIT](../LICENSE).
