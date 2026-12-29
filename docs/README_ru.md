<div align="center">

<img src="../assets/logo.svg" width="96" height="96" alt="Antigravity Studio" />

# Antigravity Studio

**Локальный визуальный движок, 0-CDP кокпит контекста, щит безопасности и экономия ОЗУ для Google Antigravity 2.x**

<p>
  <a href="../README.md">English</a> · <b>Русский</b>
</p>

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?style=flat-square&color=38BDF8&labelColor=0B1120&label=release" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&color=22C55E&labelColor=0B1120&label=tests" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/CDP%20%7C%20%D1%81%D0%B5%D1%82%D1%8C-0%20%7C%200-22C55E?style=flat-square&labelColor=0B1120" alt="0 CDP, 0 сети" />
  <img src="https://img.shields.io/badge/OS-Windows%20%7C%20macOS%20%7C%20Linux-64748B?style=flat-square&labelColor=0B1120" alt="Платформы" />
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-A78BFA?style=flat-square&labelColor=0B1120" alt="MIT License" /></a>
</p>

<p>
  <a href="#-быстрая-установка"><b>Установка</b></a> ·
  <a href="#-16-тем-комплектов"><b>16 тем</b></a> ·
  <a href="#-возможности"><b>Возможности</b></a> ·
  <a href="#-готовые-коды-стилей-в-1-клик"><b>Коды стилей</b></a> ·
  <a href="#-архитектура-и-безопасность"><b>Архитектура</b></a> ·
  <a href="../CHANGELOG.md"><b>Changelog</b></a>
</p>

<br />

<!-- Автоматически подстраивается под тёмную или светлую тему GitHub -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/preview-aether-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/preview-aether-light.png" />
  <img src="../assets/antigravity-signature.webp" width="100%" alt="Antigravity Studio Preview" />
</picture>

<sub><i>Автоматически подстраивается под тему GitHub · Ноль DOM-переводчиков · Полная совместимость со всеми 30 родными языками Antigravity</i></sub>

</div>

<br />

<!-- Bento-сетка возможностей (2x2) -->
<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h3>🎨 Визуальный движок и 16 тем-комплектов</h3>
      11 тёмных/стеклянных + 5 светлых тем (<code>Liquid Glass</code>, <code>Vesper</code>, <code>Tokyo Night</code>, <code>Catppuccin</code>, <code>Kanagawa</code>, <code>Rosé Pine</code>…) с полной перекраской UI и подсветки кода, 7 процедурных фонов (вкл. <b>Гиперпрыжок (ИИ)</b> и постоянную <b>Нейро-матрицу</b>), свои PNG/GIF/MP4 обои, 5 эффектов частиц, 5 режимов <b>рамки поля ввода</b>, Specular Glass и CRT/Неон.
    </td>
    <td width="50%" valign="top">
      <h3>📊 0-CDP кокпит контекста и токенов</h3>
      Встроен в верхний топбар с <b>0 CDP-портов</b> и <b>0 фоновых демонов</b>. Асинхронно читает локальный <code>transcript.jsonl</code>: синхронизация контекста 1:1, прогноз ходов до 97% сжатия, алерты скачков контекста, 5-мин. таймер KV-кэша, шкалы инструментов, дневной лимит токенов, heatmap за 30 дней, кнопка <code>/compact</code> и экспорт CSV/JSON.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🛡️ Локальная безопасность и продуктивность</h3>
      <b>Секрет-щит</b> ловит API-ключи, JWT и приватные ключи до отправки (маскировка <code>[REDACTED]</code> в 1 клик). <b>Щит команд ИИ</b> подсвечивает опасные shell/Git/SQL команды. <b>Шторка приватности</b> (<code>Alt+Shift+H</code>) размывает пути, IP и токены через <code>CSS.highlights</code>. Плюс <b>Очередь промптов</b>, <b>Чипы и черновик</b>, <b>Живое превью кода</b> и <b>Закладки</b>.
    </td>
    <td width="50%" valign="top">
      <h3>⚡ Нативные настройки и Экономия ОЗУ</h3>
      Аккуратно заменяет стоковые дубли во <i>Внешнем виде</i> (скрывая базовые Тему/Шрифт/Размер и карточки Светлой/Тёмной темы, но сохраняя Язык, Контрастность, Сезонное оформление и Ширину разговора) и убирает профи-опции в <b>Расширенные настройки</b> внизу. <b>Экономия ОЗУ</b> включает <code>content-visibility: auto</code> для старых ходов и автосброс кэша при сворачивании окна.
    </td>
  </tr>
</table>

---

## ⚡ Быстрая установка

> **Требования:** **Node.js 18+** и **Google Antigravity 2.x**.  
> Загружает **только иммутабельные GitHub Releases**, сверяет **`SHA256SUMS.txt`** до записи файлов и ставит `@electron/asar` с флагом `--ignore-scripts`.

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
> **Запускайте установщик в своём внешнем терминале** — не просите встроенного ИИ-агента Antigravity перезапускать самого себя, иначе закрытие `Antigravity` прервёт чат. Следующие обновления ставятся в **1 клик** из **Настройки → Общие**.

<details>
<summary><b>Закрепить версию · Обновить вручную · Переприменить после апдейта IDE · Заводской откат</b></summary>

| Задача | Команда |
| :--- | :--- |
| **Конкретный релиз** | `install.ps1 -Tag v1.2.0` (Windows) · `install.sh --tag v1.2.0` (macOS/Linux) |
| **Обновление вручную** | `node "$env:USERPROFILE\.antigravity-studio\update.cjs"` · `node ~/.antigravity-studio/update.cjs` |
| **После апдейта Antigravity** | Запустите IDE через ярлык или `node ~/.antigravity-studio/patcher.cjs --restart` *(все настройки сохраняются в `app_storage.json`)* |
| **Заводской откат (`app.asar.bak`)** | `node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --unpatch` · `node ~/.antigravity-studio/patcher.cjs --unpatch` |

</details>

---

## 🎨 16 тем-комплектов

Клик по любой теме в 1 нажатие применяет цельный визуальный образ: полную палитру интерфейса и синтаксиса, фирменные шрифты, согласованный живой фон, частицы и стиль рамки поля ввода.

<div align="center">
  <img src="../assets/themes-palette.svg" width="100%" alt="16 тем Antigravity Studio" />
</div>

<details>
<summary><b>🖼️ Открыть полную галерею сцен (Нейро-матрица, Секрет-щит, Warm Paper, Synth Grid, Жидкая призма)</b></summary>

<br />

<table>
  <tr>
    <th width="50%">Общий обзор Dark &amp; Light</th>
    <th width="50%">Нейро-матрица · Живой дождь ИИ</th>
  </tr>
  <tr>
    <td><img src="../assets/antigravity-signature.webp" width="100%" alt="Обзор" /></td>
    <td><img src="../assets/preview-neural-matrix-3d.png" width="100%" alt="Нейро-матрица" /></td>
  </tr>
  <tr>
    <th>Секрет-щит и приватность</th>
    <th>Warm Paper (Светлая)</th>
  </tr>
  <tr>
    <td><img src="../assets/preview-secret-guard-3d.png" width="100%" alt="Секрет-щит" /></td>
    <td><img src="../assets/preview-v2-warm-paper-3d.png" width="100%" alt="Warm Paper" /></td>
  </tr>
  <tr>
    <th>Жидкая призма</th>
    <th>Фон Synth Grid</th>
  </tr>
  <tr>
    <td><img src="../assets/preview-liquid-prism.png" width="100%" alt="Жидкая призма" /></td>
    <td><img src="../assets/preview-synth-grid.png" width="100%" alt="Synth Grid" /></td>
  </tr>
</table>

</details>

---

## 📋 Готовые коды стилей в 1 клик (`AGY-STYLE:...`)

Скопируйте любую строку ниже и вставьте в **Настройки → Внешний вид → Расширенные настройки → Код стиля**:

| Готовый пресет | Что включает | Код стиля |
| :--- | :--- | :--- |
| **Liquid Glass Studio** | `Liquid Glass` · `Жидкая призма` · `Аврора` · `Жидкое стекло` · `Specular Glass` | `AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoibGlxdWlkLWdsYXNzIiwiYWNjZW50IjoiY3lhbiIsIndhbGxwYXBlciI6InByaXNtLXdhdmVzIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiYXVyb3JhIiwiYW1iaWVudEludGVuc2l0eSI6InN1YnRsZSIsImNvbXBvc2VyRngiOiJsaXF1aWQtcmVmcmFjdCIsImNvbXBvc2VyR2xvdyI6dHJ1ZSwic3BlY3VsYXJHbGFzcyI6dHJ1ZSwiY3Vyc29yR2xvdyI6dHJ1ZX19` |
| **Emerald Matrix CRT** | `Emerald Dark` · `Нейро-матрица` · `Светлячки` · `Кибер-сканер` · `CRT Retro` | `AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoiZW1lcmFsZC10ZXJtaW5hbCIsImFjY2VudCI6ImVtZXJhbGQiLCJ3YWxscGFwZXIiOiJuZXVyYWwtbWF0cml4Iiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiZmlyZWZsaWVzIiwiYW1iaWVudEludGVuc2l0eSI6InN1YnRsZSIsImNvbXBvc2VyRngiOiJjeWJlci1zY2FuIiwiY29tcG9zZXJHbG93Ijp0cnVlLCJjcnRCbG9vbSI6ImNydC1yZXRybyIsInR5cGluZ1NwYXJrcyI6dHJ1ZX19` |
| **Midnight AI Warp** | `Midnight Nebula` · `Гиперпрыжок (ИИ)` · `Созвездия` · `Призма` · `Neon Bloom` | `AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoibWlkbmlnaHQtbmVidWxhIiwiYWNjZW50IjoidmlvbGV0Iiwid2FsbHBhcGVyIjoiaHlwZXJzcGFjZS13YXJwIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiY29uc3RlbGxhdGlvbiIsImFtYmllbnRJbnRlbnNpdHkiOiJzdWJ0bGUiLCJjb21wb3NlckZ4IjoicHJpc20tc3BpbiIsImNvbXBvc2VyR2xvdyI6dHJ1ZSwic3BlY3VsYXJHbGFzcyI6dHJ1ZSwiY3J0Qmxvb20iOiJuZW9uLWJsb29tIiwiY3Vyc29yR2xvdyI6dHJ1ZSwidHlwaW5nU3BhcmtzIjp0cnVlfX0` |
| **Tokyo Night Cyber** | `Tokyo Night` · `Кибер-горизонт` · `Созвездия` · `Кибер-сканер` · `Neon Bloom` | `AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoidG9reW8tbmlnaHQiLCJ3YWxscGFwZXIiOiJzeW50aC1ncmlkIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiY29uc3RlbGxhdGlvbiIsImNvbXBvc2VyRngiOiJjeWJlci1zY2FuIiwiY29tcG9zZXJHbG93Ijp0cnVlLCJzcGVjdWxhckdsYXNzIjp0cnVlLCJjcnRCbG9vbSI6Im5lb24tYmxvb20iLCJjdXJzb3JHbG93Ijp0cnVlLCJ0eXBpbmdTcGFya3MiOnRydWV9fQ` |

---

## ✨ Возможности

### Нативная интеграция в 7 вкладок Настроек
Без чужих вкладок в сайдбаре и без плавающих угловых кнопок. Настройки Studio встроены в официальные вкладки по языконезависимым `data-testid`-якорям, а интерфейс самого мода автоматически подстраивается под **Русский** или **English** (`Авто / EN / RU`):

| Официальная вкладка | Что добавляет Antigravity Studio |
| :--- | :--- |
| **Общие** | **Экономия ОЗУ** (`content-visibility` + автосброс кэша), Живое превью кода (`SVG`/`HTML`/`JSON`/`CSV`), Быстрые чипы / Черновик / Очередь промптов, Закладки чата и экспорт Markdown, Сворачивание длинного кода (от 48 строк), Навигация по промптам, Язык Studio, 1-клик обновления с SHA-256, Бэкап настроек |
| **Внешний вид** | 16 тем-комплектов (заменяют стоковые Тему, Шрифт, Размер и карточки Светлой/Тёмной темы, сохраняя Язык, Контрастность, Сезонное оформление и Ширину разговора), 6 акцентов, 7 процедурных фонов + локальные PNG/GIF/MP4, 5 эффектов частиц, 5 **эффектов поля ввода**, Сияние курсора, Искры при печати, Локальные шрифты UI/кода + лигатуры · **Расширенные настройки (внизу):** Атмосфера по времени суток, Световые грани стекла, Неон / CRT, `AGY-STYLE:...` и безопасный Custom CSS |
| **Голос** | Скрытие кнопки микрофона в поле ввода |
| **Горячие клавиши** | Справочник встроенных сочетаний Antigravity Studio |
| **Уведомления** | Луч активных чатов в сайдбаре и счётчик непрочитанных `(N)` |
| **Модели и использование** | 0-CDP кокпит контекста и токенов, Дневной порог токенов (`1M–25M`), Токенометр промпта, Скрытие промо-баннера тарифа |
| **Разрешения** | Секрет-щит, Щит опасных команд ИИ, Шторка приватности |

### ⌨️ Горячие клавиши

| Сочетание | Действие |
| :--- | :--- |
| `Alt + Shift + H` | Переключить **Шторку приватности** (точечное размытие для демонстрации экрана) |
| `Alt + Shift + Q` | Открыть **Быстрые чипы, Сниппеты, Черновик и Очередь промптов** |
| `Alt + Shift + B` | Открыть панель **Закладок чата** |
| `Alt + Shift + M` | Экспортировать диалог в **Markdown (`.md`)** |
| `Alt + ↑` / `Alt + ↓` | Перейти к предыдущему / следующему промпту |

---

## 🔒 Архитектура и безопасность

```mermaid
flowchart LR
  A["app.asar.bak\n(Заводской бэкап)"] -. "откат --unpatch" .-> B["app.asar\n(Патч ровно 3 файлов)"]
  B --> P["dist/preload.js\n(Хранилище, ОЗУ и Boot Fuse 16 модулей)"]
  B --> U["dist/utils.js\n(Синхронизация тем в сабфреймах)"]
  B --> I["dist/ipcHandlers.js\n(Allowlist-ы телеметрии и SHA-256 апдейтера)"]
  P --> R["100% локальный UI\n0 CDP · 0 сети · 0 eval · 0 innerHTML"]
  I --> T["Локальный transcript.jsonl\n(Асинхронное чтение 0-CDP кокпита)"]
```

Каждая сборка автоматически проверяется офлайн-тестами `npm test` (16 проверок):
- **Ноль открытых портов и фоновых демонов:** `0` CDP-флагов, `0` локальных серверов, `0` внешней телеметрии.
- **Ноль небезопасных вызовов в UI-бандле:** `0` обращений к `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function` и `innerHTML`.
- **Изоляция Boot Fuse:** все модули загружаются в независимых защитных контурах — обновления Antigravity не сломают IDE.
- **Проверяемые релизы:** установщики и 1-клик апдейтер работают по HTTPS allowlist и сверяют `SHA256SUMS.txt` перед заменой любого файла.

<details>
<summary><b>🛠️ Команды для локальной разработки и диагностики</b></summary>

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                 # сборка 16 модулей + офлайн-тесты безопасности и DOM
npm run patch:build-only # тестовая сборка ASAR без изменения установленного Antigravity
npm run patch:restart    # сборка, патч app.asar и перезапуск Antigravity
npm run doctor           # офлайн-диагностика установки
npm run unpatch          # восстановление заводского app.asar.bak
```

</details>

---

<div align="center">
<sub>Лицензия <a href="../LICENSE">MIT</a> · Сделано для <a href="https://github.com/Lasckuer/antigravity-studio">Google Antigravity 2.x</a></sub>
</div>
