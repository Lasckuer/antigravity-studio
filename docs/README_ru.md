<div align="center">

<img src="../assets/logo.svg" width="96" height="96" alt="Antigravity Studio Logo" />

# Antigravity Studio

**Локальный визуальный движок, 0-CDP кокпит контекста, щит безопасности и экономия ОЗУ для Google Antigravity 2.x**

[English](../README.md) · **Русский**

22 темы + Конструктор · Палитра команд и поиск по чатам (`Alt+Shift+K`) · ИИ-Гиперпрыжок, Матрица, Дождь в Киото и Океан · Кокпит 2.0 и Smart `/handoff` · Zen-режим · Редактируемые хоткеи · PNG-карточки и Web Audio · Микроядро Core v2

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?style=flat-square&color=38BDF8&labelColor=0B1120&label=Release" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&color=22C55E&labelColor=0B1120&label=CI" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/CDP%20%7C%20%D0%A1%D0%B5%D1%82%D1%8C-0%20%7C%200-22C55E?style=flat-square&labelColor=0B1120" alt="0 CDP, 0 сети" />
  <img src="https://img.shields.io/badge/OS-Windows%20%7C%20macOS%20%7C%20Linux-475569?style=flat-square&labelColor=0B1120" alt="Платформы" />
  <a href="../LICENSE"><img src="https://img.shields.io/badge/License-MIT-A78BFA?style=flat-square&labelColor=0B1120" alt="MIT License" /></a>
</p>

[**Установка**](#-установка-за-30-секунд) · [**22 темы**](#01--22-темы-комплекта-конструктор-и-дневная-линейка) · [**Фоны и FX**](#02--ии-реактивные-фоны-и-эффекты-поля-ввода) · [**Кокпит и Палитра**](#03--0-cdp-кокпит-20-палитра-команд-и-экономия-озу) · [**Защита**](#04--локальная-защита-приватность-и-0-сети) · [**Сток vs Studio**](#%EF%B8%8F-сток-antigravity-vs-antigravity-studio) · [**Changelog**](../CHANGELOG.md)

<br />

<img src="../assets/antigravity-studio-preview-ru.webp" width="100%" alt="Antigravity Studio — Живой видео-обзор (Русский)" />

<sub><i>Живой видео-обзор · Ноль DOM-переводчиков · Полная совместимость со всеми 30 родными языками Antigravity</i></sub>

</div>

> **Независимый open-source проект:** Antigravity Studio — локальная MIT-надстройка и не связана с Google LLC. Без API-прокси, без доступа к аккаунту и без телеметрии — подробнее в разделе [Локальная защита и 0 сети](#04--локальная-защита-приватность-и-0-сети).

---

## 01 · 22 темы-комплекта, конструктор и дневная линейка

<p align="center">
  <img src="../assets/readme/ru/03-themes-gallery-16.png" width="100%" alt="Antigravity Studio — Галерея тем-комплектов в 1 клик" />
</p>

- **Полная перекраска интерфейса и синтаксиса в 1 клик:** Выбор темы применяет цельный образ — нативные токены интерфейса (`--background`, `--card`, `--sidebar`, `--secondary`, `--border`, `--primary`, сегментные переключатели, подсветка Prism), фирменную типографику, согласованный живой фон, частицы и рамку поля ввода.
- **17 тёмных/стеклянных + 5 светлых тем + Конструктор своей темы:** Включает преломляющий **Liquid Glass**, **Vesper**, **Tokyo Night**, **Catppuccin Mocha**, **Kanagawa**, **Rosé Pine**, **Gruvbox Material**, **Everforest**, **Nord**, **Dracula**, **Ayu Mirage**, **Poimandres**, **Midnight Nebula**, **Emerald Dark**, **Obsidian Glass**, **Warm Night**, 5 дневных палитр (**Warm Paper**, **Frost Light**, **Catppuccin Latte**, **Rosé Pine Dawn**, **Kanagawa Lotus**), а также **Конструктор своей темы** (3 цвета `Фон / Карточки / Акцент`) и предпросмотр `AGY-STYLE:...` до применения в **Расширенных настройках**.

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
- **9 процедурных сцен + локальные обои + Плёночное зерно (0% CPU):** Встроенные Canvas2D-сцены (`Эфир-горизонт`, `Призма-матрица`, `Нейро-матрица`, `Гиперпрыжок (ИИ)`, `Дождь в Киото`, `Глубокий океан`, `Жидкая призма`, `Космос 4K`, `Кибер-горизонт`) или ваш локальный **PNG / GIF / MP4 / WebM**, плюс 5 сцен частиц, **Specular Glass**, **Неоновое свечение / Ретро CRT** и статичный SVG **Film Grain** (100% офлайн, автопауза при потере фокуса или сворачивании).

---

## 03 · 0-CDP кокпит 2.0, палитра команд и экономия ОЗУ

<p align="center">
  <img src="../assets/readme/ru/07-cockpit-0cdp.png" width="100%" alt="0-CDP кокпит контекста и токенов — Контекст X-Ray, Карта 30 дней, По моделям и История шагов" />
</p>

- **Палитра команд и глобальный локальный поиск по чатам (`Alt+Shift+K`):** Нативный лаунчер в стиле Raycast с 3 режимами (`Tab`) — быстрый запуск действий Studio, **живой предпросмотр тем и фонов** (с откатом по `Esc`) и офлайн full-text поиск по всем локальным `transcript.jsonl` (`0 CDP`).
- **0-CDP топбар-кокпит 2.0:** Встроен в верхнюю панель — кольцо контекста 1:1, плавные **SVG-спарклайны** роста контекста и `tok/s`, диагностика **причины промаха KV-кэша**, кликабельный список **Файлов сессии**, **Smart `/handoff`** (0 LLM-токенов, очистка через Секрет-щит), прогноз до 97% сжатия, скачки контекста, шкалы инструментов, **дневной порог токенов** (`1M–25M`), heatmap за 30 дней, `/compact` и офлайн-экспорт `CSV`/`JSON`.
- **Очередь промптов, чипы и черновик (`Alt+Shift+Q`):** Лёгкая нативная полоса чипов с кнопками **Сниппеты** (с переменными `{{clipboard}}`, `{{date}}`, `{{time}}`, `{{chat}}`), **Черновик** и персистентной **Очередью промптов** (автоподача с защитными паузами).
- **Инструменты фокуса и шеринга:** **Zen Focus Mode** (`Alt+Shift+Z`), **Спокойная подсветка diff**, **Офлайн PNG-карточки (Retina 2x)** в стиле `ray.so` для любого блока кода, **Офлайн Web Audio звуки** (`Хрусталь` / `Дзен` / `Радар`, умный фильтр `>15с` или в фоне), песочница **Живого превью кода** (`SVG`/`HTML`/`JSON`/`CSV`), **Закладки и экспорт Markdown** (`Alt+Shift+B` / `Alt+Shift+M`), **Токенометр промпта**, сворачивание кода, **редактируемые горячие клавиши** и **Луч активных чатов** + бейдж `(N)`.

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
> - **Ноль небезопасных вызовов в UI-бандле (проверяется в CI):** `0` `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function` и `innerHTML` во всех 19 модулях.
> - **Минимальный патч 3 файлов в `app.asar` + Микроядро Core v2 + Boot Fuse:** Затрагиваются только `dist/preload.js`, `dist/utils.js` и `dist/ipcHandlers.js` с чистым заводским бэкапом `app.asar.bak`, единым DOM Event Bus, focus-aware планировщиком и изоляцией ошибок каждого модуля.

```mermaid
flowchart LR
  BAK["app.asar.bak\n(Заводской бэкап)"] -. "откат --unpatch" .-> ASAR["app.asar\n(Патч ровно 3 файлов)"]
  ASAR --> PRE["dist/preload.js\n(Хранилище, ОЗУ и Микроядро 19 модулей)"]
  ASAR --> UTL["dist/utils.js\n(Синхронизация тем в сабфреймах)"]
  ASAR --> IPC["dist/ipcHandlers.js\n(Allowlist телеметрии, поиска и SHA-256 апдейтера)"]
  PRE --> UI["100% локальный UI\n0 CDP · 0 сети · 0 eval · 0 innerHTML"]
  IPC --> LOG["Локальный transcript.jsonl\n(Асинхронное чтение 0-CDP кокпита и поиска)"]
```

---

## ⚖️ Сток Antigravity vs Antigravity Studio

| Возможность | Стоковый Antigravity 2.x | С Antigravity Studio |
| :--- | :--- | :--- |
| **Темы и атмосфера** | Базовая тёмная/светлая + ручной HEX | **22 темы-комплекта** + 3-цветный **Конструктор темы**, 9 живых фонов (вкл. **Дождь в Киото** и **Глубокий океан**), свои GIF/MP4, 5 FX частиц, 5 FX поля ввода, Specular Glass, Film Grain и CRT/Неон |
| **Навигация и поиск** | Ручной скролл сайдбара | **Палитра команд** (`Alt+Shift+K`) с **живым превью тем**, **Глобальный поиск по чатам** (`0 CDP`), **Zen Focus Mode** (`Alt+Shift+Z`) и **Редактируемые хоткеи** |
| **Контекст и телеметрия** | Только базовый индикатор контекста | **0-CDP кокпит 2.0**: SVG-спарклайны, **причина промаха KV-кэша**, **Файлы сессии**, **Smart `/handoff`**, Burn-Rate, скачки контекста, шкалы инструментов, дневной лимит, 30-дн. Heatmap и CSV/JSON |
| **Промпты и шеринг** | Одно поле ввода | **Очередь промптов** (персистентный автозапуск), **Чипы** (`{{clipboard}}`/`{{date}}`), **Черновик**, **Офлайн PNG-карточки (2x)**, **Web Audio звуки**, **Закладки** и **экспорт Markdown** |
| **Безопасность и скриншаринг** | Ручная проверка перед отправкой и показом | **Секрет-щит** (`[REDACTED]` + свои домены/слова), **Щит команд ИИ** и **Шторка приватности** (`Alt+Shift+H`) без изменения DOM |
| **Производительность и ОЗУ** | Держит старые ходы и крутит GPU в фоне | **Микроядро Core v2** (1 DOM-шина + focus-aware планировщик), **Автопауза Canvas2D без фокуса**, `content-visibility: auto`, `1x` DPR и автосброс `webFrame.clearCache()` |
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

- **Конкретный релиз:** `install.ps1 -Tag v2.0.0` (Windows) или `install.sh --tag v2.0.0` (macOS/Linux).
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

## ⌨️ Редактируемые горячие клавиши и разработка

Любое сочетание клавиш можно переназначить в **Настройки → Горячие клавиши** (клик по пилюле записывает новое комбо):

| По умолчанию | Действие |
| :--- | :--- |
| `Alt + Shift + K` | Открыть **Палитру команд, живой превью тем и глобальный поиск по чатам** |
| `Alt + Shift + Z` | Переключить **Режим фокуса (Zen Mode)** |
| `Alt + Shift + H` | Переключить **Шторку приватности** (точечное размытие без изменения DOM) |
| `Alt + Shift + Q` | Открыть **Быстрые чипы, Сниппеты, Черновик и Очередь промптов** |
| `Alt + Shift + B` | Открыть панель **Закладок чата** |
| `Alt + Shift + M` | Экспортировать диалог в **Markdown (`.md`)** |
| `Alt + ↑` / `Alt + ↓` | Перейти к предыдущему / следующему промпту |

<details>
<summary><b>⚙️ Полная карта 7 вкладок Настроек и команды разработки</b></summary>

| Официальная вкладка | Настройки Antigravity Studio |
| :--- | :--- |
| **Общие** | Палитра команд (`Alt+Shift+K`), Zen Focus Mode (`Alt+Shift+Z`), Экономия ОЗУ, Пауза анимаций без фокуса, Спокойная подсветка diff, Живое превью кода, Быстрые чипы / Черновик / Очередь промптов, Закладки чата, Сворачивание длинного кода, Навигация по промптам, Язык Studio (`Авто / EN / RU`), 1-клик обновления с SHA-256, Экспорт / Импорт / Сброс |
| **Внешний вид** | 22 темы-комплекта, 6 акцентов, 9 процедурных фонов + локальные PNG/GIF/MP4, 5 эффектов частиц, 5 эффектов поля ввода, Сияние курсора, Искры при печати, Размер шрифта (`85%–120%`), Локальные шрифты UI/кода + лигатуры · **Расширенные настройки:** Время суток, Световые грани стекла, Неон / CRT, Film Grain (`0%` CPU), 3-цветный Конструктор темы, `AGY-STYLE:...` (с предпросмотром) и безопасный Custom CSS |
| **Голос** | Скрытие кнопки микрофона в поле ввода |
| **Горячие клавиши** | Нативные редактируемые пилюли сочетаний клавиш с записью и сбросом |
| **Уведомления** | Луч активных чатов в сайдбаре и счётчик `(N)`, Офлайн Web Audio звуки (`Хрусталь` / `Дзен` / `Радар`) + умный фильтр |
| **Модели и использование** | 0-CDP кокпит контекста и токенов 2.0, Дневной порог токенов, Токенометр промпта, Скрытие промо-баннера тарифа |
| **Разрешения** | Секрет-щит, Щит опасных команд ИИ, Шторка приватности, Свои слова и домены Secret Guard |

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                 # сборка 19 модулей + 17 тестов безопасности и DOM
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
