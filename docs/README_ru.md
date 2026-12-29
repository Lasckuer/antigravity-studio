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

[**Установка**](#-установка-за-30-секунд) · [**16 тем**](#01--16-тем-комплектов-и-дневная-линейка) · [**Фоны и FX**](#02--ии-реактивные-фоны-и-эффекты-поля-ввода) · [**Кокпит и настройки**](#03--0-cdp-кокпит-нативные-настройки-и-экономия-озу) · [**Защита**](#04--локальная-защита-приватность-и-0-сети) · [**Сток vs Studio**](#%EF%B8%8F-сток-antigravity-vs-antigravity-studio) · [**Changelog**](../CHANGELOG.md)

<br />

<img src="../assets/antigravity-studio-preview-ru.webp" width="100%" alt="Antigravity Studio — Живой видео-обзор (Русский)" />

<sub><i>Живой видео-обзор · Ноль DOM-переводчиков · Полная совместимость со всеми 30 родными языками Antigravity</i></sub>

</div>

> **Независимый open-source проект:** Antigravity Studio — локальная MIT-надстройка и не связана с Google LLC. Без API-прокси, без доступа к аккаунту и без телеметрии — подробнее в разделе [Локальная защита и 0 сети](#04--локальная-защита-приватность-и-0-сети).

---

## 01 · 16 тем-комплектов и дневная линейка

<p align="center">
  <img src="../assets/readme/ru/03-themes-gallery-16.png" width="100%" alt="Antigravity Studio — 16 тем-комплектов в 1 клик" />
</p>

- **Полная перекраска интерфейса и синтаксиса в 1 клик:** Выбор темы применяет цельный образ — нативные токены интерфейса (`--background`, `--card`, `--sidebar`, `--secondary`, `--border`, `--primary`, сегментные переключатели, подсветка Prism), фирменную типографику, согласованный живой фон, частицы и рамку поля ввода.
- **11 тёмных/стеклянных + 5 светлых тем:** Включает преломляющий **Liquid Glass**, **Vesper**, **Tokyo Night**, **Catppuccin Mocha**, **Kanagawa**, **Rosé Pine**, **Midnight Nebula**, **Emerald Dark**, **Obsidian Glass**, **Warm Night** и 5 дневных палитр (**Warm Paper**, **Frost Light**, **Catppuccin Latte**, **Rosé Pine Dawn**, **Kanagawa Lotus**).

<p align="center">
  <img src="../assets/readme/ru/06-daylight-suite.png" width="100%" alt="Пять светлых палитр — Warm Paper, Frost Light, Catppuccin Latte, Rosé Pine Dawn, Kanagawa Lotus" />
</p>

<details>
<summary><b>🌓 Полноэкранный обзор Dark &amp; Light (подстраивается под тему GitHub)</b></summary>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/readme/ru/01-hero-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/readme/ru/02-hero-light.png" />
  <img src="../assets/readme/ru/01-hero-dark.png" width="100%" alt="Antigravity Studio Dark & Light" />
</picture>

<table>
  <tr>
    <td width="50%"><img src="../assets/readme/ru/01-hero-dark.png" width="100%" alt="Тёмный режим" /></td>
    <td width="50%"><img src="../assets/readme/ru/02-hero-light.png" width="100%" alt="Светлый режим" /></td>
  </tr>
</table>

</details>

<details>
<summary><b>📋 Готовые коды стилей в 1 клик (<code>AGY-STYLE:...</code>) — вставьте в Расширенные настройки</b></summary>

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

<p align="center">
  <img src="../assets/readme/ru/04-backdrops-neural-matrix.png" width="100%" alt="Нейро-матрица — Постоянный ИИ-реактивный Canvas2D цифровой дождь" />
</p>

<p align="center">
  <img src="../assets/readme/ru/05-backdrops-synth-and-prism.png" width="100%" alt="Процедурные фоны — Кибер-горизонт, Жидкая призма, Vesper, Midnight Nebula, Rosé Pine и Warm Night" />
</p>

- **3D Гиперпрыжок (ИИ) и постоянная Нейро-матрица:** Оба фона плавно реагируют на реальное состояние агента (`thinking`, чтение/анализ файлов `tool`, стриминг с живым `tok/s`, ожидание подтверждения `attention`) — с непрерывным RGB-перетеканием цвета, без дергания от курсора, без ложных срабатываний в Настройках и без обрыва анимации при наборе следующего сообщения.
- **5 интерактивных эффектов поля ввода (`composerFx`):** *Призма (вращение)*, *Жидкое стекло (блик за курсором)*, *Кибер-сканер (лазер + HUD-уголки)*, *Угли и золото* и *Мягкое дыхание* — с пульсом в такт печати и световой волной при нажатии `Enter`.
- **7 процедурных сцен + локальные обои:** Встроенные Canvas2D-сцены (`Эфир-горизонт`, `Призма-матрица`, `Нейро-матрица`, `Гиперпрыжок (ИИ)`, `Жидкая призма`, `Космос 4K`, `Кибер-горизонт`) или ваш локальный **PNG / GIF / MP4 / WebM**, плюс 5 сцен частиц, **Specular Glass** и **Неоновое свечение / Ретро CRT** (100% офлайн, автопауза при сворачивании).

---

## 03 · 0-CDP кокпит, нативные настройки и экономия ОЗУ

<p align="center">
  <img src="../assets/readme/ru/07-cockpit-0cdp.png" width="100%" alt="0-CDP кокпит контекста и токенов — Контекст X-Ray, Карта 30 дней, По моделям и История шагов" />
</p>

- **0-CDP топбар-кокпит контекста и токенов:** Встроен в верхнюю панель и асинхронно читает локальный `transcript.jsonl` — кольцо контекста 1:1, **прогноз ходов до 97% автосжатия (Burn-Rate)**, **алерты скачков контекста**, 5-мин. таймер KV-кэша, шкалы активности инструментов, **дневной порог токенов** (`1M–25M`), календарь-heatmap за 30 дней, кнопка `/compact` и офлайн-экспорт `CSV`/`JSON`.
- **Очередь промптов, чипы и черновик (`Alt+Shift+Q`):** Лёгкая нативная полоса чипов над полем ввода с отдельными кнопками **Сниппеты**, **Черновик** и **Очередь** (автоподача следующих шагов после ответа агента с автопаузой при запросе подтверждения или срабатывании Секрет-щита).
- **Утилиты для чата:** Офлайн-песочница **Живого превью кода** (`SVG`/`HTML` с `default-src 'none'`, дерево `JSON`, таблица `CSV`), **Закладки и экспорт Markdown** (`Alt+Shift+B` / `Alt+Shift+M`), **Токенометр промпта** со сжатием шумных логов/ANSI, сворачивание длинного кода (от 48 строк), навигация (`Alt+↑`/`Alt+↓`) и **Луч активных чатов** в сайдбаре + бейдж `(N)`.

<p align="center">
  <img src="../assets/readme/ru/08-native-settings-suite.png" width="100%" alt="Единые нативные настройки (7 вкладок) — Общие, Внешний вид и Расширенные настройки" />
</p>

- **Единые нативные настройки (7 вкладок):** Безопасно заменяет стоковые дубли во *Внешнем виде* (скрывает базовые *Тему*, *Шрифт*, *Размер шрифта* и отдельные карточки *Светлой/Тёмной темы*, оставляя родные *Язык*, *Контрастность*, *Сезонное оформление* и *Ширину разговора*), а профи-опции (*Время суток*, *Световые грани*, *Неон/CRT*, `AGY-STYLE:...`, *Свой CSS*) убирает в **Расширенные настройки** в самом низу.
- **Встроенная Экономия ОЗУ (включена по умолчанию):** Применяет CSS `content-visibility: auto` для старых сообщений вне экрана, рендерит живые фоны в `1x` DPR (-36% GPU VRAM), отключает лишний `backdrop-filter` в непрозрачных темах и автоматически вызывает `webFrame.clearCache()`, когда окно свёрнуто больше 2 минут.

---

## 04 · Локальная защита, приватность и 0 сети

<p align="center">
  <img src="../assets/readme/ru/09-security-and-privacy.png" width="100%" alt="Локальная защита и приватность без сети — Секрет-щит, Щит команд ИИ и Шторка приватности" />
</p>

- **Секрет-щит:** Локально сканирует промпт до отправки и предупреждает об API-ключах, токенах GitHub/AWS/Slack/Telegram, JWT и приватных ключах с маскировкой `[REDACTED]` в 1 клик.
- **Щит команд ИИ:** Подсвечивает разрушительные команды (`rm -rf`, `force-push`, `DROP TABLE`) в блоках кода агента до их запуска.
- **Шторка приватности (`Alt+Shift+H`):** Точечно размывает локальные пути, IP-адреса, email и токены через нативный `CSS.highlights` без изменения DOM — идеально для стримов и демонстрации экрана.

> [!NOTE]
> **Нулевой риск для аккаунта Google · 0 CDP-портов · 0 сетевого трафика в UI**
>
> - **Без API-прокси, релеев и шаринга аккаунтов:** Не читает OAuth-токены и куки, не перехватывает запросы — клиент общается с серверами Google напрямую, как с завода.
> - **Ноль открытых портов и фоновых демонов:** `0` флагов `--remote-debugging-port`, `0` локальных серверов, `0` резидентных процессов.
> - **Ноль небезопасных вызовов в UI-бандле (проверяется в CI):** `0` `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function` и `innerHTML` во всех 16 модулях.
> - **Минимальный патч 3 файлов в `app.asar` + Boot Fuse:** Затрагиваются только `dist/preload.js`, `dist/utils.js` и `dist/ipcHandlers.js` с чистым заводским бэкапом `app.asar.bak` и изоляцией ошибок каждого модуля.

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

## ⚖️ Сток Antigravity vs Antigravity Studio

| Возможность | Стоковый Antigravity 2.x | С Antigravity Studio |
| :--- | :--- | :--- |
| **Темы и атмосфера** | Базовая тёмная/светлая + ручной HEX | **16 тем-комплектов** (11 тёмных/стекло + 5 светлых), 7 живых фонов, свои GIF/MP4, 5 FX частиц, 5 FX поля ввода, Specular Glass и CRT/Неон |
| **Контекст и телеметрия** | Только базовый индикатор контекста | **0-CDP кокпит**: Burn-Rate, прогноз до сжатия, скачки контекста, таймер KV 5 мин, шкалы инструментов, дневной лимит, 30-дн. Heatmap и CSV/JSON |
| **Работа с промптами** | Одно поле ввода | **Очередь промптов** (автозапуск), нативные **Чипы**, **Черновик**, **Токенометр**, **Закладки** и **экспорт Markdown** |
| **Безопасность и скриншаринг** | Ручная проверка перед отправкой и показом | **Секрет-щит** (`[REDACTED]` в 1 клик), **Щит команд ИИ** и **Шторка приватности** (`Alt+Shift+H`) без изменения DOM |
| **Потребление ОЗУ в длинных чатах** | Держит старые ходы и кэш картинок в памяти | **Встроенная Экономия ОЗУ**: `content-visibility: auto`, `1x` DPR фонов, отказ от лишнего blur и автосброс `webFrame.clearCache()` при сворачивании |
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

## ⌨️ Горячие клавиши и разработка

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
