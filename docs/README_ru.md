<div align="center">

<img src="../assets/logo.svg" width="96" height="96" alt="Antigravity Studio Logo" />

# Antigravity Studio

**Локальный визуальный движок, 0-CDP кокпит контекста, щит безопасности и экономия ОЗУ для Google Antigravity 2.x**

[English](../README.md) · **Русский**

16 тем-комплектов · ИИ-Гиперпрыжок 3D и Нейро-матрица · 5 эффектов поля ввода · 0-CDP кокпит и очередь промптов · Секрет-щит · Нативные настройки · Экономия ОЗУ

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?style=flat-square&color=38BDF8&labelColor=0B1120&label=Release" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&color=22C55E&labelColor=0B1120&label=CI" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/CDP%20%7C%20%D0%A1%D0%B5%D1%82%D1%8C-0%20%7C%200-22C55E?style=flat-square&labelColor=0B1120" alt="0 CDP, 0 сети" />
  <img src="https://img.shields.io/badge/OS-Windows%20%7C%20macOS%20%7C%20Linux-475569?style=flat-square&labelColor=0B1120" alt="Платформы" />
  <a href="../LICENSE"><img src="https://img.shields.io/badge/License-MIT-A78BFA?style=flat-square&labelColor=0B1120" alt="MIT License" /></a>
</p>

[**Установка**](#-установка-за-30-секунд) · [**16 тем**](#01--16-тем-комплектов-и-оптический-движок) · [**Фоны и FX**](#02--ии-реактивные-фоны-и-эффекты-поля-ввода) · [**Кокпит и защита**](#03--0-cdp-кокпит-очередь-промптов-и-безопасность) · [**Сток vs Studio**](#04--сток-antigravity-vs-antigravity-studio) · [**Безопасность**](#-безопасность-аккаунта-и-архитектура-без-сети) · [**Changelog**](../CHANGELOG.md)

<br />

<!-- Автоматически подстраивается под тёмную или светлую тему GitHub -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/preview-aether-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/preview-aether-light.png" />
  <img src="../assets/antigravity-signature.webp" width="100%" alt="Antigravity Studio — Превью Dark & Light" />
</picture>

<sub><i>Автоматически подстраивается под тему GitHub · Ноль DOM-переводчиков · Полная совместимость со всеми 30 родными языками Antigravity</i></sub>

</div>

> **Независимый open-source проект:** Antigravity Studio — локальная MIT-надстройка и не связана с Google LLC. Без API-прокси, без доступа к аккаунту и без телеметрии — подробнее в разделе [Безопасность аккаунта и архитектура без сети](#-безопасность-аккаунта-и-архитектура-без-сети).

---

## 01 · 16 тем-комплектов и оптический движок

<p align="center">
  <img src="../assets/themes-palette.svg" width="100%" alt="Antigravity Studio — 16 тем-комплектов (11 тёмных/стеклянных + 5 светлых)" />
</p>

- **Полная перекраска интерфейса и синтаксиса в 1 клик:** Выбор темы применяет цельный образ — нативные токены интерфейса (`--background`, `--card`, `--sidebar`, `--secondary`, `--border`, `--primary`, сегментные переключатели, подсветка Prism), фирменную типографику, согласованный живой фон, частицы и рамку поля ввода.
- **11 тёмных/стеклянных + 5 светлых тем:** Включает преломляющий **Liquid Glass**, **Vesper**, **Tokyo Night**, **Catppuccin Mocha**, **Kanagawa**, **Rosé Pine**, **Midnight Nebula**, **Emerald Dark**, **Obsidian Glass**, **Warm Night** и 5 дневных палитр (**Warm Paper**, **Frost Light**, **Catppuccin Latte**, **Rosé Pine Dawn**, **Kanagawa Lotus**).
- **Чистая переработка вкладки «Внешний вид»:** Безопасно скрывает стоковые дубли (*Тема*, *Шрифт*, *Размер шрифта* и отдельные карточки *Светлой/Тёмной темы* с HEX-полями), оставляя родные *Язык*, *Контрастность*, *Сезонное оформление* и *Ширину разговора*, а профи-опции аккуратно убирает в **Расширенные настройки** внизу.

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Warm Paper · Тёплая дневная тема</strong><br />
      <sub>Бумажная палитра · Изображения без инверсии · Светлые карточки Studio</sub><br /><br />
      <img src="../assets/preview-v2-warm-paper-3d.png" width="100%" alt="Светлая тема Warm Paper" />
    </td>
    <td width="50%" align="center">
      <strong>Frost Light · Чистый дневной свет</strong><br />
      <sub>Ледяной белый · Нативные переключатели · Локальные шрифты UI и кода</sub><br /><br />
      <img src="../assets/preview-v2-frost-light.png" width="100%" alt="Светлая тема Frost Light" />
    </td>
  </tr>
</table>

<details>
<summary><b>📋 Готовые коды стилей в 1 клик (<code>AGY-STYLE:...</code>) — скопируйте и вставьте в Расширенные настройки</b></summary>

Вставьте любую строку в **Настройки → Внешний вид → Расширенные настройки → Код стиля**:

**Liquid Glass Studio** (`Liquid Glass` · `Жидкая призма` · `Аврора` · `Жидкое стекло` · `Specular Glass`)
```text
AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoibGlxdWlkLWdsYXNzIiwiYWNjZW50IjoiY3lhbiIsIndhbGxwYXBlciI6InByaXNtLXdhdmVzIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiYXVyb3JhIiwiYW1iaWVudEludGVuc2l0eSI6InN1YnRsZSIsImNvbXBvc2VyRngiOiJsaXF1aWQtcmVmcmFjdCIsImNvbXBvc2VyR2xvdyI6dHJ1ZSwic3BlY3VsYXJHbGFzcyI6dHJ1ZSwiY3Vyc29yR2xvdyI6dHJ1ZX19
```

**Emerald Matrix CRT** (`Emerald Dark` · `Нейро-матрица` · `Светлячки` · `Кибер-сканер` · `CRT Retro`)
```text
AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoiZW1lcmFsZC10ZXJtaW5hbCIsImFjY2VudCI6ImVtZXJhbGQiLCJ3YWxscGFwZXIiOiJuZXVyYWwtbWF0cml4Iiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiZmlyZWZsaWVzIiwiYW1iaWVudEludGVuc2l0eSI6InN1YnRsZSIsImNvbXBvc2VyRngiOiJjeWJlci1zY2FuIiwiY29tcG9zZXJHbG93Ijp0cnVlLCJjcnRCbG9vbSI6ImNydC1yZXRybyIsInR5cGluZ1NwYXJrcyI6dHJ1ZX19
```

**Midnight AI Warp** (`Midnight Nebula` · `Гиперпрыжок 3D (ИИ)` · `Созвездия` · `Призма` · `Неон`)
```text
AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoibWlkbmlnaHQtbmVidWxhIiwiYWNjZW50IjoidmlvbGV0Iiwid2FsbHBhcGVyIjoiaHlwZXJzcGFjZS13YXJwIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiY29uc3RlbGxhdGlvbiIsImFtYmllbnRJbnRlbnNpdHkiOiJzdWJ0bGUiLCJjb21wb3NlckZ4IjoicHJpc20tc3BpbiIsImNvbXBvc2VyR2xvdyI6dHJ1ZSwic3BlY3VsYXJHbGFzcyI6dHJ1ZSwiY3J0Qmxvb20iOiJuZW9uLWJsb29tIiwiY3Vyc29yR2xvdyI6dHJ1ZSwidHlwaW5nU3BhcmtzIjp0cnVlfX0
```

**Tokyo Night Cyber** (`Tokyo Night` · `Кибер-горизонт` · `Созвездия` · `Кибер-сканер` · `Неон`)
```text
AGY-STYLE:eyJ2IjoyLCJzIjp7InRoZW1lIjoidG9reW8tbmlnaHQiLCJ3YWxscGFwZXIiOiJzeW50aC1ncmlkIiwid2FsbHBhcGVyT3BhY2l0eSI6IjUwIiwiYW1iaWVudEZ4IjoiY29uc3RlbGxhdGlvbiIsImNvbXBvc2VyRngiOiJjeWJlci1zY2FuIiwiY29tcG9zZXJHbG93Ijp0cnVlLCJzcGVjdWxhckdsYXNzIjp0cnVlLCJjcnRCbG9vbSI6Im5lb24tYmxvb20iLCJjdXJzb3JHbG93Ijp0cnVlLCJ0eXBpbmdTcGFya3MiOnRydWV9fQ
```

</details>

---

## 02 · ИИ-реактивные фоны и эффекты поля ввода

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Нейро-матрица · Постоянный цифровой дождь</strong><br />
      <sub>Классический дождь в цветах темы · Плавная смена цвета, радар и луч-сканер ИИ</sub><br /><br />
      <img src="../assets/preview-neural-matrix-3d.png" width="100%" alt="Живой фон Нейро-матрица" />
    </td>
    <td width="50%" align="center">
      <strong>Жидкая призма и Кибер-горизонт</strong><br />
      <sub>7 процедурных Canvas2D-сцен или ваш локальный PNG / GIF / MP4 / WebM</sub><br /><br />
      <img src="../assets/preview-liquid-prism.png" width="100%" alt="Фон Жидкая призма" />
    </td>
  </tr>
</table>

- **3D Гиперпрыжок (ИИ) и постоянная Нейро-матрица:** Оба фона плавно реагируют на реальное состояние агента (`thinking`, чтение/анализ файлов `tool`, стриминг с живым `tok/s`, ожидание подтверждения `attention`) — с непрерывным RGB-перетеканием цвета, без дергания от курсора, без ложных срабатываний в Настройках и без обрыва анимации при вводе следующего сообщения.
- **5 интерактивных эффектов поля ввода (`composerFx`):** *Призма (вращение)*, *Жидкое стекло (блик за курсором)*, *Кибер-сканер (лазер + HUD-уголки)*, *Угли и золото* и *Мягкое дыхание* — с пульсом в такт печати и световой волной при нажатии `Enter`.
- **Частицы, пост-эффекты и локальные обои:** 5 сцен частиц (*Светлячки*, *Невесомость*, *Созвездия*, *Лепестки*, *Аврора*), световые грани **Specular Glass**, **Неоновое свечение / Ретро CRT** и поддержка локальных **PNG / GIF / MP4 / WebM** с автопаузой при сворачивании.

<details>
<summary><b>🌌 Ещё превью: Кибер-горизонт и общий обзор Dark/Light</b></summary>

<table>
  <tr>
    <td width="50%"><img src="../assets/preview-synth-grid.png" width="100%" alt="Кибер-горизонт" /></td>
    <td width="50%"><img src="../assets/antigravity-signature.webp" width="100%" alt="Общий обзор" /></td>
  </tr>
</table>

</details>

---

## 03 · 0-CDP кокпит, очередь промптов и безопасность

<p align="center">
  <img src="../assets/preview-secret-guard-3d.png" width="100%" alt="Секрет-щит, Шторка приватности и 0-CDP телеметрия" />
</p>

- **0-CDP топбар-кокпит контекста и токенов:** Встроен в верхнюю панель и асинхронно читает локальный `transcript.jsonl` — кольцо контекста 1:1, **прогноз ходов до 97% автосжатия (Burn-Rate)**, **алерты скачков контекста**, 5-мин. таймер KV-кэша, шкалы активности инструментов, **дневной порог токенов** (`1M–25M`), календарь-heatmap за 30 дней, кнопка `/compact` и офлайн-экспорт `CSV`/`JSON`.
- **Очередь промптов, чипы и черновик (`Alt+Shift+Q`):** Лёгкая нативная полоса чипов над полем ввода с отдельными кнопками **Сниппеты**, **Черновик** и **Очередь** (автоподача следующих шагов после ответа агента с автопаузой при запросе подтверждения или срабатывании Секрет-щита).
- **Локальный щит безопасности и приватности:** **Секрет-щит** ловит API-ключи, токены GitHub/AWS/Slack/Telegram, JWT и приватные ключи до отправки (маскировка `[REDACTED]` в 1 клик); **Щит команд ИИ** подсвечивает опасные shell/Git/SQL команды; **Шторка приватности** (`Alt+Shift+H`) точечно размывает пути, IP, email и токены через `CSS.highlights`.
- **Утилиты для чата:** Офлайн-песочница **Живого превью кода** (`SVG`/`HTML` с `default-src 'none'`, дерево `JSON`, таблица `CSV`), **Закладки и экспорт Markdown** (`Alt+Shift+B` / `Alt+Shift+M`), **Токенометр промпта** со сжатием шумных логов/ANSI, сворачивание длинного кода (от 48 строк), навигация (`Alt+↑`/`Alt+↓`) и **Луч активных чатов** в сайдбаре + бейдж `(N)`.

---

## 04 · Сток Antigravity vs Antigravity Studio

| Возможность | Стоковый Antigravity 2.x | С Antigravity Studio |
| :--- | :--- | :--- |
| **Темы и атмосфера** | Базовая тёмная/светлая + ручной HEX | **16 тем-комплектов** (11 тёмных/стекло + 5 светлых), 7 живых фонов, свои GIF/MP4, 5 FX частиц, 5 FX поля ввода, Specular Glass и CRT/Неон |
| **Контекст и телеметрия** | Только базовый индикатор контекста | **0-CDP кокпит**: Burn-Rate, прогноз до сжатия, скачки контекста, таймер KV 5 мин, шкалы инструментов, дневной лимит, 30-дн. Heatmap и CSV/JSON |
| **Работа с промптами** | Одно поле ввода | **Очередь промптов** (автозапуск), нативные **Чипы**, **Черновик**, **Токенометр**, **Закладки** и **экспорт Markdown** |
| **Безопасность и скриншаринг** | Ручная проверка перед отправкой и показом | **Секрет-щит** (`[REDACTED]` в 1 клик), **Щит команд ИИ** и **Шторка приватности** (`Alt+Shift+H`) без изменения DOM |
| **Потребление ОЗУ в длинных чатах** | Держит старые ходы и кэш картинок в памяти | **Встроенная Экономия ОЗУ**: `content-visibility: auto` для старых сообщений, `1x` DPR фонов, отказ от лишнего blur и автосброс кэша при сворачивании |
| **Удобство настроек** | Разрозненные карточки Светлой/Тёмной темы | **Единая интеграция в 7 вкладок** — замена стоковых дублей во Внешнем виде и вынос профи-опций в **Расширенные настройки** внизу |

---

## ⚡ Установка за 30 секунд

> **Требования:** **Node.js 18+** и **Google Antigravity 2.x**.  
> Загружает **только иммутабельные GitHub Releases**, проверяет **`SHA256SUMS.txt`** до записи файлов и ставит `@electron/asar` с флагом `--ignore-scripts`.

**Windows (PowerShell):**
```powershell
irm https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.ps1 | iex
```

**macOS / Linux (Bash):**
```bash
curl -fsSL https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.sh | bash
```

> [!IMPORTANT]
> **Запускайте установщик в своём внешнем терминале** — не просите встроенного ИИ-агента Antigravity перезапускать самого себя, иначе закрытие `Antigravity` прервёт текущий чат. Последующие обновления ставятся в **1 клик** в **Настройки → Общие**.

<details>
<summary><b>Закрепить версию · Обновить вручную · После апдейта IDE · Диагностика · Заводской откат</b></summary>

- **Конкретный релиз:** `install.ps1 -Tag v1.3.0` (Windows) или `install.sh --tag v1.3.0` (macOS/Linux).
- **Обновление вручную:** `node "$env:USERPROFILE\.antigravity-studio\update.cjs"` (Windows) или `node ~/.antigravity-studio/update.cjs` (macOS/Linux).
- **После официального апдейта Antigravity:** все темы, сниппеты, черновик, закладки, обои и CSS сохраняются в Electron `app_storage.json`. Запустите IDE через ярлык или выполните `node ~/.antigravity-studio/patcher.cjs --restart`.
- **Офлайн-диагностика:** `node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --doctor` (Windows) / `node ~/.antigravity-studio/patcher.cjs --doctor` (macOS/Linux).
- **Полный заводской откат (восстанавливает `app.asar.bak` и исходные ярлыки):**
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

## 🔒 Безопасность аккаунта и архитектура без сети

> [!NOTE]
> **Нулевой риск для аккаунта Google · 0 CDP-портов · 0 сетевого трафика в UI**
>
> - **Без API-прокси, релеев и шаринга аккаунтов:** Antigravity Studio не читает OAuth-токены, куки и не перехватывает запросы к моделям — клиент общается с серверами Google напрямую, как с завода.
> - **Ноль открытых портов и фоновых демонов:** `0` флагов `--remote-debugging-port`, `0` локальных HTTP/WebSocket-серверов, `0` резидентных процессов.
> - **Ноль небезопасных вызовов в UI-бандле (проверяется в CI):** `0` `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function` и `innerHTML` во всех 16 модулях.
> - **Минимальный патч 3 файлов в `app.asar` + Boot Fuse:** затрагиваются только `dist/preload.js`, `dist/utils.js` и `dist/ipcHandlers.js` с чистым заводским бэкапом `app.asar.bak` и изоляцией ошибок каждого модуля.

```mermaid
flowchart LR
  BAK["app.asar.bak\n(Заводской бэкап)"] -. "откат --unpatch" .-> ASAR["app.asar\n(Патч ровно 3 файлов)"]
  ASAR --> PRE["dist/preload.js\n(Хранилище, ОЗУ и Boot Fuse 16 модулей)"]
  ASAR --> UTL["dist/utils.js\n(Синхронизация тем в сабфреймах)"]
  ASAR --> IPC["dist/ipcHandlers.js\n(Allowlist телеметрии и SHA-256 апдейтера)"]
  PRE --> UI["100% локальный UI\n0 CDP · 0 сети · 0 eval · 0 innerHTML"]
  IPC --> LOG["Локальный transcript.jsonl\n(Асинхронное чтение 0-CDP кокпита)"]
```

---

## ⌨️ Горячие клавиши и карта настроек

| Сочетание | Действие |
| :--- | :--- |
| `Alt + Shift + H` | Переключить **Шторку приватности** (точечное размытие без изменения DOM) |
| `Alt + Shift + Q` | Открыть **Быстрые чипы, Сниппеты, Черновик и Очередь промптов** |
| `Alt + Shift + B` | Открыть панель **Закладок чата** |
| `Alt + Shift + M` | Экспортировать диалог в **Markdown (`.md`)** |
| `Alt + ↑` / `Alt + ↓` | Перейти к предыдущему / следующему промпту |

<details>
<summary><b>⚙️ Полная карта 7 вкладок Настроек и команды разработки</b></summary>

| Официальная вкладка | Настройки Antigravity Studio |
| :--- | :--- |
| **Общие** | Экономия ОЗУ, Живое превью кода, Быстрые чипы / Черновик / Очередь промптов, Закладки чата, Сворачивание длинного кода, Навигация по промптам, Язык Studio (`Авто / EN / RU`), 1-клик обновления с SHA-256, Экспорт / Импорт / Сброс |
| **Внешний вид** | 16 тем-комплектов, 6 акцентов, 7 процедурных фонов + локальные PNG/GIF/MP4, 5 эффектов частиц, 5 эффектов поля ввода, Сияние курсора, Искры при печати, Размер шрифта (`85%–120%`), Локальные шрифты UI/кода + лигатуры · **Расширенные настройки:** Время суток, Световые грани стекла, Неон / CRT, `AGY-STYLE:...` и безопасный Custom CSS |
| **Голос** | Скрытие кнопки микрофона в поле ввода |
| **Горячие клавиши** | Справочник встроенных сочетаний Antigravity Studio |
| **Уведомления** | Луч активных чатов в сайдбаре и счётчик непрочитанных `(N)` |
| **Модели и использование** | 0-CDP кокпит контекста и токенов, Дневной порог токенов, Токенометр промпта, Скрытие промо-баннера тарифа |
| **Разрешения** | Секрет-щит, Щит опасных команд ИИ, Шторка приватности |

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                 # сборка 16 модулей + 16 тестов безопасности и DOM
npm run patch:build-only # тестовая сборка ASAR без изменения установленного Antigravity
npm run patch:restart    # сборка, патч app.asar и перезапуск Antigravity
npm run doctor           # офлайн-диагностика
npm run unpatch          # восстановление заводского app.asar.bak
```

</details>

---

<div align="center">
<sub>Если Antigravity Studio делает ежедневную работу приятнее и быстрее — поддержи проект ⭐ · Лицензия <a href="../LICENSE">MIT</a></sub>
</div>
