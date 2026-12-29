<div align="center">

<img src="../assets/logo.svg" width="108" height="108" alt="Antigravity Studio Logo" />

# Antigravity Studio

**Локальный набор кастомизации, телеметрии, безопасности и продуктивности для Google Antigravity 2.x**

🌐 **Язык:** [English](../README.md) · **Русский**

<p>
  <a href="https://github.com/Lasckuer/antigravity-studio/releases"><img src="https://img.shields.io/github/v/release/Lasckuer/antigravity-studio?label=release&style=flat-square&color=38BDF8&labelColor=0F172A" alt="Release" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/stargazers"><img src="https://img.shields.io/github/stars/Lasckuer/antigravity-studio?style=flat-square&color=FACC15&labelColor=0F172A" alt="GitHub Stars" /></a>
  <a href="https://github.com/Lasckuer/antigravity-studio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Lasckuer/antigravity-studio/ci.yml?style=flat-square&label=tests&labelColor=0F172A" alt="CI Tests" /></a>
  <img src="https://img.shields.io/badge/CDP%20%7C%20telemetry-0%20%7C%200-22C55E?style=flat-square&labelColor=0F172A" alt="0 CDP, 0 телеметрии" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-64748B?style=flat-square&labelColor=0F172A" alt="Платформы" />
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-22C55E?style=flat-square&labelColor=0F172A" alt="MIT License" /></a>
</p>

[**Установка**](#-быстрая-установка) · [**Возможности**](#-что-внутри) · [**Обзор**](#%EF%B8%8F-визуальный-обзор) · [**Горячие клавиши**](#%EF%B8%8F-горячие-клавиши) · [**Безопасность**](../SECURITY.md) · [**Changelog**](../CHANGELOG.md)

<br />

<img src="../assets/antigravity-signature.webp" width="100%" alt="Antigravity Studio Showcase — Dark & Light" />

<sub><i>Нативные настройки в 7 вкладках · 0-CDP топбар-кокпит контекста (X-Ray и 30-дн. Heatmap) · Тёмные и светлые темы · Шторка приватности · Секрет-щит</i></sub>

</div>

<br />

| Визуальный движок | 0-CDP телеметрия | Локальная безопасность | Чистая архитектура |
| :---: | :---: | :---: | :---: |
| **16 тем · 8 фонов · 5 FX**<br><sub>11 тёмных/стекло + 5 светлых · 5 FX ввода · `AGY-STYLE`</sub> | **Кокпит контекста и токенометр**<br><sub>Синхронизация 1:1 · таймер KV 5 мин · Heatmap 30 дн.</sub> | **Защита без сети**<br><sub>Секрет-щит · Щит команд · Шторка приватности</sub> | **Boot Fuse + SHA-256**<br><sub>Патч 3 файлов ASAR · откат к `app.asar.bak`</sub> |

---

## ⚡ Быстрая установка

> **Требования:** **Node.js 18+** и **Google Antigravity 2.x**.  
> Установщик загружает **только иммутабельные GitHub Releases**, проверяет **`SHA256SUMS.txt`** до записи файлов и ставит `@electron/asar` с флагом `--ignore-scripts`.

**Windows (PowerShell):**
```powershell
irm https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.ps1 | iex
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/Lasckuer/antigravity-studio/releases/latest/download/install.sh | bash
```

> [!IMPORTANT]
> **Запускайте установщик в своём внешнем терминале** — не просите встроенного ИИ-агента Antigravity перезапускать сам себя, иначе закрытие `Antigravity` прервёт текущую сессию. Последующие обновления ставятся в 1 клик в **Настройки → Общие**.

<details>
<summary><b>Закрепить версию · Обновить вручную · Переприменить после апдейта IDE · Заводской откат</b></summary>

- **Конкретный релиз:** `install.ps1 -Tag v1.2.0` (Windows) или `install.sh --tag v1.2.0` (macOS/Linux).
- **Обновление вручную:** `node "$env:USERPROFILE\.antigravity-studio\update.cjs"` (Windows) / `node ~/.antigravity-studio/update.cjs` (macOS/Linux).
- **После официального обновления Antigravity:** все темы, сниппеты, черновик, закладки, обои и CSS сохраняются в Electron `app_storage.json`. Перезапустите IDE через ярлык или выполните `node ~/.antigravity-studio/patcher.cjs --restart`.
- **Полный заводской откат (восстанавливает `app.asar.bak` и исходные ярлыки):**
  - Windows: `node "$env:USERPROFILE\.antigravity-studio\patcher.cjs" --unpatch`
  - macOS / Linux: `node ~/.antigravity-studio/patcher.cjs --unpatch`

</details>

---

## ✨ Что внутри

### ⚙️ Нативная интеграция в 7 вкладок Настроек
Без чужих вкладок в сайдбаре, без плавающих угловых капсул и без вмешательства в родной текст или 30 встроенных языков Google Antigravity. Все параметры встроены в официальные карточки настроек (`.agy-card`) по языконезависимым `data-testid`-якорям, а интерфейс самого Studio автоматически подстраивается под **Русский** или **English** (`Авто / EN / RU`):

| Официальная вкладка | Настройки Antigravity Studio |
| :--- | :--- |
| **Общие** | Миникарта чата, Живое превью кода, Быстрые чипы и черновик, Закладки чата, Сворачивание длинного кода, Навигация по промптам, Язык интерфейса Studio, 1-клик обновления из GitHub Releases, Экспорт / Импорт / Сброс настроек |
| **Внешний вид** | 16 готовых тем-комплектов (11 тёмных/стекло + 5 светлых), 6 акцентов, 7 процедурных фонов (включая ИИ-Гиперпрыжок и Нейро-матрицу) + локальные PNG/GIF/MP4, Атмосфера по времени суток, 5 эффектов частиц (FX), 5 эффектов поля ввода, Зеркальные грани стекла, Neon Bloom / CRT Retro, Сияние курсора, Искры при печати, Ширина и масштаб чата, Локальные шрифты UI/кода, `AGY-STYLE:...`, Безопасный Custom CSS |
| **Голос** | Скрытие кнопки микрофона в поле ввода |
| **Горячие клавиши** | Справочник встроенных сочетаний Antigravity Studio |
| **Уведомления** | Луч активных чатов в сайдбаре и счётчик `(N)` в заголовке окна |
| **Модели и использование** | 0-CDP кокпит контекста и токенов, Дневной порог токенов (алерт), Токенометр промпта, Скрытие промо-баннера тарифа |
| **Разрешения** | Секрет-щит, Щит опасных команд ИИ, Шторка приватности |

---

### 📊 0-CDP кокпит контекста и токенов
Аккуратно встроен в верхний топбар Antigravity без CDP-портов и фоновых демонов — асинхронно читает локальный `transcript.jsonl`:
- **Кольцо контекста 1:1, Burn-Rate и 5-мин. таймер KV-кэша:** точный процент заполнения, прогноз ходов до 97% автосжатия, алерты скачков контекста, обратный отсчёт «теплоты» кэша и реальный `tok/s`.
- **4 аналитические вкладки:** **Контекст X-Ray** (состав cache / input / output / thinking + активность инструментов + дневной бюджет токенов), **Шаги** (пропорциональные шкалы инструментов и лента запросов с отметкой скачков), **Модели** (разбивка по моделям и эквиваленту API) и **30 дней** (календарь-heatmap и тренды).
- **Быстрые действия:** вставка `/compact` в 1 клик, переключение недавних сессий и офлайн-экспорт в `CSV` / `JSON`.

---

### 🎨 Визуальный движок и оптические темы
- **16 тем-комплектов (11 тёмных/стекло + 5 светлых):** `Стандарт`, `Liquid Glass`, `Vesper`, `Kanagawa`, `Catppuccin Mocha`, `Rosé Pine`, `Tokyo Night`, `Obsidian Glass`, `Midnight Nebula`, `Emerald Dark`, `Warm Night`, а также 5 светлых палитр (`Warm Paper`, `Frost Light`, `Catppuccin Latte`, `Rosé Pine Dawn`, `Kanagawa Lotus`). Каждый пресет в 1 клик применяет полную цветовую схему UI (токены, сегментные кнопки, подсветку синтаксиса), шрифты, фон, частицы и эффект поля ввода.
- **ИИ-реактивные фоны и пост-эффекты:** 7 процедурных Canvas2D-сцен (`Эфир-горизонт`, `Призма-матрица`, постоянный дождь `Нейро-матрицы`, 3D `Гиперпрыжок (ИИ)`, `Жидкая призма`, `Космос 4K`, `Кибер-горизонт`) или собственный локальный **PNG / GIF / MP4 / WebM**, плюс 5 режимов частиц (`Светлячки`, `Невесомость`, `Созвездия`, `Лепестки`, `Аврора`), бликующие **Зеркальные грани стекла** и оптические эффекты (`Неоновое свечение` / `Ретро CRT`).
- **Поле ввода и типографика:** 5 интерактивных режимов рамки поля ввода (`Призма`, `Жидкое стекло`, `Кибер-сканер` с HUD-уголками, `Угли и золото`, `Мягкое дыхание`) с откликом на печать и вспышкой на Enter, Сияние курсора, Искры при печати, адаптивная ширина чата (`Авто / Широкий / Во всю`), масштаб шрифта (`90%–120%`), локальные шрифты UI/кода с лигатурами, обмен стилями `AGY-STYLE:...` и санитизированный **Live Custom CSS**.

---

### 🛡️ Безопасность и приватность
- **Секрет-щит (Secret Guard):** локально сканирует промпт до отправки и предупреждает об API-ключах, токенах GitHub/AWS/Slack/Telegram, JWT, приватных ключах и паролях в URL с маскировкой `[REDACTED]` в 1 клик.
- **Щит опасных команд ИИ:** подсвечивает разрушительные shell-, Git- и SQL-команды в блоках кода агента до запуска.
- **Шторка приватности (`Alt+Shift+H`):** точечное размытие путей, IP, email и токенов через `CSS.highlights` без изменения DOM — удобно для демонстрации экрана и скриншотов.

---

### 🧭 Инструменты чата и продуктивности
- **Быстрые чипы, сниппеты, черновик и очередь промптов (`Alt+Shift+Q`):** лёгкая нативная строка чипов над полем ввода, отдельные кнопки **Сниппеты**, **Черновик** и **Очередь** (автоподача следующих шагов после ответа агента с автопаузой при запросе подтверждения или срабатывании Секрет-щита), привязанный поповер с `Ctrl+Enter` и автоскрытием поверх Настроек.
- **Миникарта чата (Turn Minimap):** тонкая вертикальная шкала у правого края с отметками промптов, длинных ответов, ошибок (`⚠`) и закладок (`★`).
- **Живое превью кода (`👁`):** офлайн-песочница `SVG` / `HTML` (`<iframe sandbox="">` с `default-src 'none'`), сворачиваемое дерево `JSON` и сортируемая таблица `CSV`.
- **Закладки чата и экспорт в Markdown (`Alt+Shift+B` / `Alt+Shift+M`):** закрепление важных сообщений и локальное сохранение диалога в `.md`.
- **Токенометр промпта:** мгновенная оценка токенов с учётом кириллицы и кода плюс сжатие повторяющихся логов и ANSI-кодов в 1 клик.
- **Мелочи, экономящие время:** липкое сворачивание длинного кода (от 48 строк), навигация по промптам (`Alt+↑` / `Alt+↓`), луч активных чатов в сайдбаре и бейдж непрочитанных `(N)`.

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
| `Alt + Shift + H` | Переключить Шторку приватности |
| `Alt + Shift + Q` | Открыть Быстрые чипы, Сниппеты и Черновик |
| `Alt + Shift + B` | Открыть панель Закладок чата |
| `Alt + Shift + M` | Экспортировать диалог в Markdown (`.md`) |
| `Alt + ↑` / `Alt + ↓` | Перейти к предыдущему / следующему промпту |

---

## 🔒 Архитектура и инварианты безопасности

Проверяется автоматически при каждой сборке командой `npm test`:
- **Ноль открытых портов и фоновых демонов:** `0` CDP-флагов, `0` локальных серверов, `0` сторонних процессов.
- **Ноль сети и небезопасных вызовов в UI-бандле:** `0` обращений к `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function` и `innerHTML`.
- **Минимальный патч 3 файлов в `app.asar`:** изменяются только `dist/preload.js`, `dist/utils.js` и `dist/ipcHandlers.js` с заводским бэкапом `app.asar.bak` и строгими IPC allowlist-ами.
- **Изоляция Boot Fuse:** все 17 модулей загружаются в независимых защитных контурах — изменение DOM в новых версиях IDE не сломает Antigravity.
- **Проверяемые релизы:** апдейтер и установщики работают строго по HTTPS allowlist и сверяют `SHA256SUMS.txt` перед заменой любого файла.

---

## 🛠️ Разработка

```bash
git clone https://github.com/Lasckuer/antigravity-studio.git
cd antigravity-studio
npm ci --ignore-scripts
npm test                 # сборка бандла + офлайн-тесты безопасности и DOM
npm run patch:build-only # тестовая сборка ASAR без изменения установленного Antigravity
npm run patch:restart    # сборка, патч app.asar и перезапуск Antigravity
npm run doctor           # офлайн-диагностика
npm run unpatch          # восстановление заводского app.asar.bak
```

---

## 📄 Лицензия

Распространяется под лицензией [MIT](../LICENSE).
