#!/usr/bin/env node
'use strict';

/**
 * Offline test suite for Antigravity Studio.
 * Validates bundle build, size budget, security invariants, Boot Fuse isolation,
 * auto-adaptive EN/RU UI language, CSS sanitizer, style codes, native 7-tab Settings,
 * Secret Guard, Command Shield, updater allowlists, and minimal 3-file ASAR patching.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const asar = require('@electron/asar');

const { build, MODULES, OUT_FILE } = require('./build.cjs');
const patcher = require('./patcher.cjs');
const updater = require('./update.cjs');
const launcher = require('./launch.cjs');

let passed = 0;
let failed = 0;

async function test(name, fn) {
    try {
        await fn();
        passed++;
        console.log(`  [PASS] ${name}`);
    } catch (err) {
        failed++;
        console.error(`  [FAIL] ${name}`);
        console.error(`         ${err && err.stack ? err.stack : err}`);
    }
}

function createMockDom(initialLang = 'en') {
    const attrsOf = (el) => el._attrs;
    const makeEl = (tagName) => {
        const el = {
            nodeType: 1,
            tagName: String(tagName || 'DIV').toUpperCase(),
            id: '',
            className: '',
            _attrs: Object.create(null),
            _children: [],
            _listeners: Object.create(null),
            parentElement: null,
            style: {
                setProperty(k, v) { this[k] = v; },
                removeProperty(k) { delete this[k]; }
            },
            value: '',
            hidden: false,
            disabled: false,
            isContentEditable: false,
            _text: '',
            get textContent() {
                if (this._children.length === 0) return this._text;
                return this._children.map((c) => c.textContent || '').join('');
            },
            set textContent(v) {
                this._children = [];
                this._text = String(v == null ? '' : v);
            },
            get children() { return this._children; },
            get firstChild() { return this._children[0] || null; },
            setAttribute(k, v) {
                const sv = String(v);
                attrsOf(this)[k] = sv;
                if (k === 'id') this.id = sv;
                if (k === 'class') this.className = sv;
            },
            getAttribute(k) {
                if (k === 'id' && this.id) return this.id;
                if (k === 'class' && this.className) return this.className;
                return Object.prototype.hasOwnProperty.call(attrsOf(this), k) ? attrsOf(this)[k] : null;
            },
            removeAttribute(k) {
                delete attrsOf(this)[k];
                if (k === 'id') this.id = '';
                if (k === 'class') this.className = '';
            },
            hasAttribute(k) { return this.getAttribute(k) !== null; },
            appendChild(child) {
                if (!child) return child;
                if (child.parentElement) child.parentElement.removeChild(child);
                child.parentElement = this;
                this._children.push(child);
                return child;
            },
            removeChild(child) {
                const idx = this._children.indexOf(child);
                if (idx >= 0) {
                    this._children.splice(idx, 1);
                    child.parentElement = null;
                }
                return child;
            },
            remove() {
                if (this.parentElement) this.parentElement.removeChild(this);
            },
            addEventListener(type, fn) {
                if (!this._listeners[type]) this._listeners[type] = [];
                this._listeners[type].push(fn);
            },
            removeEventListener(type, fn) {
                const list = this._listeners[type];
                if (!list) return;
                const idx = list.indexOf(fn);
                if (idx >= 0) list.splice(idx, 1);
            },
            dispatchEvent(ev) {
                const list = this._listeners[ev.type] || [];
                for (const fn of list) fn(ev);
                return true;
            },
            click() {
                this.dispatchEvent({ type: 'click', target: this, preventDefault() {}, stopPropagation() {} });
            },
            contains(node) {
                let cur = node;
                while (cur) {
                    if (cur === this) return true;
                    cur = cur.parentElement;
                }
                return false;
            },
            matches(sel) {
                return sel.split(',').some((rawPart) => {
                    const part = rawPart.trim();
                    if (!part) return false;
                    if (part.startsWith('#')) return this.id === part.slice(1);
                    if (part.startsWith('.')) {
                        const cls = String(this.className || '').split(/\s+/);
                        return part.slice(1).split('.').every((c) => cls.includes(c));
                    }
                    const attrPrefix = part.match(/^\[([^=\]^]+)\^="([^"]+)"\]$/);
                    if (attrPrefix) {
                        const v = this.getAttribute(attrPrefix[1]);
                        return typeof v === 'string' && v.startsWith(attrPrefix[2]);
                    }
                    const attrEq = part.match(/^\[([^=\]]+)="([^"]+)"\]$/);
                    if (attrEq) {
                        return this.getAttribute(attrEq[1]) === attrEq[2];
                    }
                    const attrHas = part.match(/^\[([^\]]+)\]$/);
                    if (attrHas) {
                        return this.hasAttribute(attrHas[1]);
                    }
                    return this.tagName.toLowerCase() === part.toLowerCase();
                });
            },
            closest(sel) {
                let cur = this;
                while (cur) {
                    if (cur.matches && cur.matches(sel)) return cur;
                    cur = cur.parentElement;
                }
                return null;
            },
            querySelectorAll(sel) {
                const out = [];
                const walk = (n) => {
                    for (const c of n._children) {
                        if (c.matches && c.matches(sel)) out.push(c);
                        walk(c);
                    }
                };
                walk(this);
                return out;
            },
            querySelector(sel) {
                return this.querySelectorAll(sel)[0] || null;
            },
            getBoundingClientRect() {
                return { left: 100, right: 300, top: 80, bottom: 120, width: 200, height: 40 };
            }
        };
        return el;
    };

    const documentElement = makeEl('html');
    documentElement.lang = initialLang;
    const head = makeEl('head');
    const body = makeEl('body');
    documentElement.appendChild(head);
    documentElement.appendChild(body);

    const store = Object.create(null);
    const localStorage = {
        getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
        setItem(k, v) { store[k] = String(v); },
        removeItem(k) { delete store[k]; }
    };

    const document = {
        documentElement,
        head,
        body,
        hidden: false,
        cookie: '',
        createElement: makeEl,
        createElementNS: (_ns, tag) => makeEl(tag),
        getElementById(id) {
            const walk = (n) => {
                if (n.id === id) return n;
                for (const c of n._children) {
                    const hit = walk(c);
                    if (hit) return hit;
                }
                return null;
            };
            return walk(documentElement);
        },
        querySelector: (sel) => documentElement.querySelector(sel),
        querySelectorAll: (sel) => documentElement.querySelectorAll(sel),
        addEventListener() {},
        removeEventListener() {}
    };

    const window = {
        document,
        localStorage,
        navigator: { language: 'en-US' },
        location: { href: 'http://localhost:5173/', pathname: '/' },
        innerWidth: 1440,
        innerHeight: 900,
        addEventListener() {},
        removeEventListener() {},
        getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1', backgroundColor: 'rgba(0, 0, 0, 0)' }),
        requestAnimationFrame: () => 1,
        cancelAnimationFrame() {},
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval
    };
    window.window = window;
    window.self = window;
    window.top = window;

    return { window, document, localStorage, makeEl };
}

function loadBundleInSandbox(bundleCode, initialLang = 'en') {
    const env = createMockDom(initialLang);
    const ctx = vm.createContext({
        window: env.window,
        document: env.document,
        localStorage: env.localStorage,
        navigator: env.window.navigator,
        console,
        setTimeout: (fn) => { return { unref() {} }; },
        clearTimeout() {},
        setInterval: () => ({ unref() {} }),
        clearInterval() {},
        URL,
        TextEncoder,
        TextDecoder,
        Date,
        Math,
        JSON,
        Map,
        Set,
        WeakMap,
        WeakSet,
        RegExp,
        Error,
        Promise,
        Object,
        Array,
        String,
        Number,
        Boolean,
        parseInt,
        parseFloat,
        isNaN,
        isFinite,
        encodeURIComponent,
        decodeURIComponent
    });
    vm.runInContext(bundleCode, ctx, { filename: 'antigravity-studio.js' });
    return env;
}

async function run() {
    console.log('Running Antigravity Studio test suite...\n');

    let bundleCode = '';

    await test('build.cjs produces valid bundle under 1 MB budget', () => {
        const res = build();
        assert.strictEqual(MODULES.length, 19, 'Expected 19 studio modules');
        assert.ok(fs.existsSync(OUT_FILE), 'dist/antigravity-studio.js missing');
        bundleCode = fs.readFileSync(OUT_FILE, 'utf8');
        const sizeKb = Buffer.byteLength(bundleCode, 'utf8') / 1024;
        assert.ok(sizeKb > 50 && sizeKb < 1024, `Unexpected bundle size: ${sizeKb.toFixed(1)} KB`);
        new vm.Script(bundleCode, { filename: 'antigravity-studio.js' });
    });

    await test('security invariants: zero eval, innerHTML, fetch, CDP, or legacy antigravity-ru ids in bundle', () => {
        assert.ok(!/\beval\s*\(/.test(bundleCode), 'eval() found in bundle');
        assert.ok(!/\bnew\s+Function\s*\(/.test(bundleCode), 'new Function() found in bundle');
        assert.ok(!/\.innerHTML\s*=/.test(bundleCode), 'innerHTML assignment found in bundle');
        assert.ok(!/\bfetch\s*\(/.test(bundleCode), 'fetch() found in UI bundle');
        assert.ok(!/\bXMLHttpRequest\b/.test(bundleCode), 'XMLHttpRequest found in UI bundle');
        assert.ok(!/\bWebSocket\b/.test(bundleCode), 'WebSocket found in UI bundle');
        assert.ok(!/remote-debugging-port/.test(bundleCode), 'CDP switch found in bundle');
        assert.ok(!/antigravity[-_]ru/.test(bundleCode), 'Legacy antigravity-ru identifier leaked into bundle');
    });

    await test('Boot Fuse mounts all 17 runtime modules cleanly without failures', () => {
        const env = loadBundleInSandbox(bundleCode, 'en');
        const health = env.window.__antigravity_studio_health;
        assert.ok(health, 'Boot health object missing');
        assert.strictEqual(health.ok, true, `Boot fuse caught errors: ${JSON.stringify(health.failed)}`);
        assert.strictEqual(health.failed.length, 0);
        assert.strictEqual(health.loaded.length, 17, `Expected 17 loaded modules, got ${health.loaded.length}`);
        const zenCss = env.document.getElementById('antigravity-studio-zen-style').textContent;
        assert.ok(zenCss.includes('content-visibility: auto'), 'Memory saver content-visibility rule should be active by default');
    });

    await test('auto-adaptive UI language follows Antigravity native language (EN / RU / JP -> EN) and manual override', () => {
        const enEnv = loadBundleInSandbox(bundleCode, 'en');
        assert.strictEqual(enEnv.window.__antigravity_studio_get_lang(), 'en');

        const jpEnv = loadBundleInSandbox(bundleCode, 'ja');
        assert.strictEqual(jpEnv.window.__antigravity_studio_get_lang(), 'en');

        const ruEnv = loadBundleInSandbox(bundleCode, 'ru-RU');
        assert.strictEqual(ruEnv.window.__antigravity_studio_get_lang(), 'ru');

        ruEnv.window.__antigravity_studio_settings.update({ uiLang: 'en' });
        assert.strictEqual(ruEnv.window.__antigravity_studio_get_lang(), 'en');

        enEnv.window.__antigravity_studio_settings.update({ uiLang: 'ru' });
        assert.strictEqual(enEnv.window.__antigravity_studio_get_lang(), 'ru');
    });

    await test('Custom CSS sanitizer blocks exfiltration and script breakouts while keeping safe CSS', () => {
        const env = loadBundleInSandbox(bundleCode, 'en');
        const st = env.window.__antigravity_studio_settings;
        const evil = [
            '@import url("https://evil.test/x.css");',
            '@\\69mport "https://evil.test/y.css";',
            'body { background: url(https://evil.test/leak.png); width: expression(alert(1)); }',
            'div { background-image: image-set(url("https://evil.test/a.png") 1x); }',
            '</style><script>alert(1)</script><style>',
            ':root { --agy-accent: #38bdf8; }'
        ].join('\n');
        const cleaned = st.setCustomCss(evil);
        assert.ok(!/evil\.test/i.test(cleaned), 'External URL survived sanitizer');
        assert.ok(!/@import/i.test(cleaned), '@import survived sanitizer');
        assert.ok(!/expression\s*\(/i.test(cleaned), 'expression() survived sanitizer');
        assert.ok(!/<\/?style/i.test(cleaned), '<style> breakout survived sanitizer');
        assert.ok(cleaned.includes('--agy-accent: #38bdf8'), 'Safe CSS rule was unexpectedly stripped');
    });

    await test('Style codes (AGY-STYLE:...) and settings JSON export/import round-trip cleanly', () => {
        const env = loadBundleInSandbox(bundleCode, 'en');
        const st = env.window.__antigravity_studio_settings;
        st.update({ theme: 'midnight-nebula', accent: 'violet', wallpaper: 'synth-grid', chatFontScale: '110' });
        st.setCustomCss(':root { --agy-accent: #a855f7; }');

        const code = st.encodeStyleCode();
        assert.ok(code.startsWith('AGY-STYLE:'), 'Invalid style code prefix');

        st.reset();
        assert.strictEqual(st.get().theme, 'default');

        const applied = st.applyStyleCode(code);
        assert.strictEqual(applied.ok, true);
        assert.strictEqual(st.get().theme, 'midnight-nebula');
        assert.strictEqual(st.get().accent, 'violet');
        assert.strictEqual(st.get().chatFontScale, '110');
        assert.ok(st.getCustomCss().includes('#a855f7'));

        const json = st.exportJson();
        assert.ok(json.includes('"antigravity-studio-settings"'));
        st.reset();
        const imp = st.importJson(json);
        assert.strictEqual(imp.ok, true);
        assert.strictEqual(st.get().theme, 'midnight-nebula');
    });

    await test('Native Settings mounts on all 7 official tabs across native languages (incl. Japanese via data-testid) and skips Browser', () => {
        const env = loadBundleInSandbox(bundleCode, 'ja');
        const { document, makeEl } = env;

        const sidebar = makeEl('aside');
        sidebar.setAttribute('data-testid', 'settings-sidebar');
        const navSpecs = [
            ['General', '一般'],
            ['Appearance', '外観'],
            ['Voice', '音声'],
            ['Shortcuts', 'ショートカット'],
            ['Notifications', '通知'],
            ['Models', 'モデル'],
            ['Permissions', '権限'],
            ['Browser', 'ブラウザ']
        ];
        const navBtns = {};
        for (const [screen, label] of navSpecs) {
            const btn = makeEl('button');
            btn.setAttribute('data-testid', `settings-nav-item-${screen}`);
            btn.textContent = label;
            sidebar.appendChild(btn);
            navBtns[screen] = btn;
        }
        const host = makeEl('div');
        host.className = 'max-w-2xl';
        const stack = makeEl('div');
        stack.className = 'flex flex-col gap-8';
        host.appendChild(stack);
        document.body.appendChild(sidebar);
        document.body.appendChild(host);

        const activate = (screen) => {
            for (const k of Object.keys(navBtns)) navBtns[k].className = '';
            navBtns[screen].className = 'bg-sidebar-secondary';
            env.window.__antigravity_studio_native_settings.sync();
        };

        for (const screen of ['General', 'Appearance', 'Voice', 'Shortcuts', 'Notifications', 'Models', 'Permissions']) {
            activate(screen);
            const bundleEl = document.getElementById('agy-ns-tab-bundle');
            assert.ok(bundleEl, `Missing native settings bundle on ${screen}`);
            assert.strictEqual(bundleEl.parentElement, stack);
        }

        // Verify Appearance tab hides stock Theme/Font/Font Size rows and Light/Dark preset cards while keeping Language/Contrast/Seasonal
        const stockAppCard = makeEl('div');
        const langRow = makeEl('div');
        const langLbl = makeEl('span');
        langLbl.textContent = 'Язык';
        const langDd = makeEl('button');
        langDd.setAttribute('role', 'combobox');
        langDd.textContent = 'Русский';
        langRow.appendChild(langLbl);
        langRow.appendChild(langDd);

        const themeRow = makeEl('div');
        const themeLbl = makeEl('span');
        themeLbl.textContent = 'Тема';
        const themeBtns = makeEl('div');
        for (let i = 0; i < 3; i++) {
            const b = makeEl('button');
            b.appendChild(makeEl('svg'));
            themeBtns.appendChild(b);
        }
        themeRow.appendChild(themeLbl);
        themeRow.appendChild(themeBtns);

        const contrastRow = makeEl('div');
        const contrastLbl = makeEl('span');
        contrastLbl.textContent = 'Контрастность';
        const contrastSeg = makeEl('div');
        contrastSeg.className = 'rounded-full';
        const cBtn1 = makeEl('button');
        cBtn1.setAttribute('aria-pressed', 'true');
        cBtn1.textContent = 'По умолчанию';
        const cBtn2 = makeEl('button');
        cBtn2.setAttribute('aria-pressed', 'false');
        cBtn2.textContent = 'Высокая';
        contrastSeg.appendChild(cBtn1);
        contrastSeg.appendChild(cBtn2);
        contrastRow.appendChild(contrastLbl);
        contrastRow.appendChild(contrastSeg);

        const fontRow = makeEl('div');
        const fontLbl = makeEl('span');
        fontLbl.textContent = 'Шрифт';
        const fontDd = makeEl('button');
        fontDd.setAttribute('role', 'combobox');
        fontDd.textContent = 'Google Sans';
        fontRow.appendChild(fontLbl);
        fontRow.appendChild(fontDd);

        const sizeRow = makeEl('div');
        const sizeLbl = makeEl('span');
        sizeLbl.textContent = 'Размер шрифта';
        const sizeDd = makeEl('button');
        sizeDd.setAttribute('role', 'combobox');
        sizeDd.textContent = '14px';
        sizeRow.appendChild(sizeLbl);
        sizeRow.appendChild(sizeDd);

        const seasonRow = makeEl('div');
        const seasonLbl = makeEl('span');
        seasonLbl.textContent = 'Сезонное оформление';
        const seasonSw = makeEl('button');
        seasonSw.setAttribute('role', 'switch');
        seasonRow.appendChild(seasonLbl);
        seasonRow.appendChild(seasonSw);

        stockAppCard.appendChild(langRow);
        stockAppCard.appendChild(themeRow);
        stockAppCard.appendChild(contrastRow);
        stockAppCard.appendChild(fontRow);
        stockAppCard.appendChild(sizeRow);
        stockAppCard.appendChild(seasonRow);

        const lightHeading = makeEl('h3');
        lightHeading.textContent = 'Светлая тема';
        const lightCard = makeEl('div');
        lightCard.textContent = 'Пресет Фон #FFFFFF Передний план #0A0A0C Акцент #2F75C3';

        const advSection = makeEl('div');
        const advBtn = makeEl('button');
        advBtn.setAttribute('aria-expanded', 'false');
        advBtn.textContent = 'Расширенные настройки';
        advSection.appendChild(advBtn);

        const layoutRadioGrid = makeEl('div');
        layoutRadioGrid.setAttribute('role', 'radiogroup');
        layoutRadioGrid.className = 'grid grid-cols-2 gap-4';
        const lr1 = makeEl('button');
        lr1.textContent = 'Работа со знаниями Упрощенный интерфейс для исследований и написания текстов';
        const lr2 = makeEl('button');
        lr2.textContent = 'Разработка ПО Полный интерфейс для программирования и управления агентами';
        layoutRadioGrid.appendChild(lr1);
        layoutRadioGrid.appendChild(lr2);

        stack.appendChild(stockAppCard);
        stack.appendChild(layoutRadioGrid);
        stack.appendChild(lightHeading);
        stack.appendChild(lightCard);
        stack.appendChild(advSection);

        env.window.__antigravity_studio_settings.update({ theme: 'tokyo-night' });
        activate('Appearance');
        assert.strictEqual(layoutRadioGrid.getAttribute('data-agy-themed-seg'), null, 'Multi-card grid radiogroups must not receive a square segmented border');
        assert.strictEqual(langRow.getAttribute('data-agy-native-replaced'), null, 'Stock Language row must remain visible');
        assert.strictEqual(contrastRow.getAttribute('data-agy-native-replaced'), null, 'Stock Contrast row must remain visible');
        assert.strictEqual(seasonRow.getAttribute('data-agy-native-replaced'), null, 'Stock Seasonal row must remain visible');
        assert.strictEqual(themeRow.getAttribute('data-agy-native-replaced'), '1', 'Stock Theme row must be hidden');
        assert.strictEqual(fontRow.getAttribute('data-agy-native-replaced'), '1', 'Stock Font row must be hidden');
        assert.strictEqual(sizeRow.getAttribute('data-agy-native-replaced'), '1', 'Stock Font Size row must be hidden');
        assert.strictEqual(lightCard.getAttribute('data-agy-native-replaced'), '1', 'Stock Light Theme preset card must be hidden');
        assert.strictEqual(lightHeading.getAttribute('data-agy-native-replaced'), '1', 'Stock Light Theme heading must be hidden');
        assert.strictEqual(contrastSeg.getAttribute('data-agy-themed-seg'), '1', 'Stock segmented pill track must be themed');
        assert.strictEqual(cBtn1.getAttribute('data-agy-themed-seg-active'), '1', 'Active stock segmented pill button must be themed');
        assert.strictEqual(advSection.getAttribute('data-agy-native-advanced'), '1', 'Stock Advanced settings must be ordered to bottom');
        const advBundle = document.getElementById('agy-ns-appearance-advanced');
        assert.ok(advBundle && advBundle.hidden === true, 'Power-user Appearance controls must stay hidden while Advanced settings is collapsed');
        advBtn.setAttribute('aria-expanded', 'true');
        env.window.__antigravity_studio_native_settings.sync();
        assert.strictEqual(document.getElementById('agy-ns-appearance-advanced').hidden, false, 'Power-user Appearance controls must reveal when Advanced settings expands');

        // Verify Studio language dropdown exists in General, and NO Antigravity translator controls exist
        activate('General');
        assert.strictEqual(lightCard.getAttribute('data-agy-native-replaced'), null, 'Replaced markers must clear when leaving Appearance');
        assert.ok(document.getElementById('agy-ns-studio-lang-select'), 'Missing Studio UI language selector');
        assert.ok(!document.getElementById('agy-ns-lang-select'), 'Legacy Antigravity translator selector must not exist');
        assert.ok(!document.getElementById('agy-ns-sec-langtools'), 'Legacy translation section must not exist');

        // Verify Browser tab is untouched
        activate('Browser');
        assert.strictEqual(document.getElementById('agy-ns-tab-bundle'), null, 'Should not inject into Browser tab');
    });

    await test('Quick Chips & Scratchpad hide over Settings, use native UI without emojis, and insert snippets/scratchpad', () => {
        const env = loadBundleInSandbox(bundleCode, 'ru-RU');
        const { document, makeEl } = env;

        // Mount a visible chat composer card
        const card = makeEl('div');
        card.className = 'rounded-2xl';
        card.getBoundingClientRect = () => ({ left: 260, right: 980, top: 760, bottom: 860, width: 720, height: 100 });
        const textarea = makeEl('textarea');
        textarea.getBoundingClientRect = () => ({ left: 272, right: 968, top: 772, bottom: 820, width: 696, height: 48 });
        card.appendChild(textarea);
        document.body.appendChild(card);

        const chipsApi = env.window.__antigravity_studio_chips;
        assert.ok(chipsApi, 'Quick Chips API missing');
        chipsApi.sync();

        const bar = document.getElementById('antigravity-studio-chips-bar');
        assert.ok(bar && !bar.hidden, 'Quick Chips bar should be visible above active composer');
        assert.ok(!/[\u{1F300}-\u{1FAFF}\u26A1]/u.test(bar.textContent || ''), 'Quick Chips bar must not contain OS emojis');
        assert.ok(document.getElementById('agy-studio-chips-more'), 'Snippets trigger missing');
        assert.ok(document.getElementById('agy-studio-chips-scratchpad'), 'Scratchpad trigger missing');
        assert.ok(parseInt(bar.style.top, 10) <= 760 - 24 - 8, `Quick Chips bar overlaps composer top edge: top=${bar.style.top}`);

        // Open Scratchpad tab directly, persist draft, verify indicator dot and insertion
        chipsApi.openTab('scratchpad');
        const pop = document.getElementById('antigravity-studio-chips-pop');
        assert.ok(pop && !pop.hidden, 'Popover should open on Scratchpad tab');
        chipsApi.setScratchpad('Черновой промпт для проверки');
        assert.strictEqual(
            document.getElementById('agy-studio-chips-scratchpad').getAttribute('data-has-note'),
            '1',
            'Scratchpad button should indicate non-empty draft'
        );
        chipsApi.addSnippet('Ревью', 'Сделай код-ревью этого diff');
        assert.strictEqual(chipsApi.getSnippets().length, 1);
        chipsApi.insert(chipsApi.getScratchpad());
        assert.strictEqual(textarea.value, 'Черновой промпт для проверки');

        // Simulate opening Settings -> bar and popover MUST hide immediately
        const sidebar = makeEl('aside');
        sidebar.setAttribute('data-testid', 'settings-sidebar');
        const navBtn = makeEl('button');
        navBtn.setAttribute('data-testid', 'settings-nav-item-General');
        sidebar.appendChild(navBtn);
        document.body.appendChild(sidebar);

        chipsApi.reposition();
        assert.strictEqual(bar.hidden, true, 'Quick Chips bar must hide when Settings is open');
        assert.strictEqual(pop.hidden, true, 'Quick Chips popover must close when Settings is open');

        // Simulate closing Settings -> bar reappears cleanly
        sidebar.remove();
        chipsApi.reposition();
        assert.strictEqual(bar.hidden, false, 'Quick Chips bar should reappear after closing Settings');
    });

    await test('Prompt Queue handles busy wait, attention pause, Secret Guard pause, and auto-submit on idle', () => {
        const env = loadBundleInSandbox(bundleCode, 'en');
        const { document, makeEl } = env;

        const card = makeEl('div');
        card.className = 'rounded-2xl';
        card.getBoundingClientRect = () => ({ left: 260, right: 980, top: 760, bottom: 860, width: 720, height: 100 });
        const textarea = makeEl('textarea');
        textarea.getBoundingClientRect = () => ({ left: 272, right: 900, top: 772, bottom: 820, width: 628, height: 48 });
        let submittedCount = 0;
        const sendBtn = makeEl('button');
        sendBtn.setAttribute('type', 'submit');
        sendBtn.setAttribute('aria-label', 'Send message');
        sendBtn.addEventListener('click', () => { submittedCount++; });
        card.appendChild(textarea);
        card.appendChild(sendBtn);
        document.body.appendChild(card);

        const chips = env.window.__antigravity_studio_chips;
        chips.sync();
        assert.ok(document.getElementById('agy-studio-chips-queue'), 'Queue button missing in chips bar');

        chips.addToQueue('Step 1: run tests');
        chips.addToQueue('Step 2: update changelog');
        assert.strictEqual(chips.getQueue().length, 2);

        // Reorder test
        const secondId = chips.getQueue()[1].id;
        chips.moveInQueue(secondId, -1);
        assert.strictEqual(chips.getQueue()[0].text, 'Step 2: update changelog');
        chips.moveInQueue(secondId, 1);
        assert.strictEqual(chips.getQueue()[0].text, 'Step 1: run tests');

        // 1. Busy agent (Stop button visible) -> must wait without sending
        const stopBtn = makeEl('button');
        stopBtn.textContent = 'Stop';
        document.body.appendChild(stopBtn);
        chips.setQueueAutoRun(true);
        assert.strictEqual(chips.tickQueue(10000), 'waiting-busy');
        assert.strictEqual(submittedCount, 0);
        stopBtn.remove();

        // 2. Approval button visible -> must auto-pause with pauseReason='attention'
        const approveBtn = makeEl('button');
        approveBtn.textContent = 'Allow once';
        document.body.appendChild(approveBtn);
        assert.strictEqual(chips.tickQueue(12000), 'paused-attention');
        assert.strictEqual(chips.getQueueState().autoRun, false);
        assert.strictEqual(chips.getQueueState().pauseReason, 'attention');
        approveBtn.remove();

        // 3. Idle agent -> arms on first tick, sends after 1800ms stable idle
        chips.setQueueAutoRun(true);
        assert.strictEqual(chips.tickQueue(20000), 'arming');
        assert.strictEqual(chips.tickQueue(21900), 'sent');
        assert.strictEqual(submittedCount, 1);
        assert.strictEqual(textarea.value, 'Step 1: run tests');
        assert.strictEqual(chips.getQueue().length, 1);

        // 4. Secret Guard blocks leaked token in queued prompt
        textarea.value = '';
        chips.clearQueue();
        const fakeKey = 'ghp_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
        chips.addToQueue(`Use token ${fakeKey}`);
        chips.setQueueAutoRun(true);
        assert.strictEqual(chips.tickQueue(30000), 'arming');
        assert.strictEqual(chips.tickQueue(32000), 'paused-secret');
        assert.strictEqual(chips.getQueueState().pauseReason, 'secret');
        assert.strictEqual(chips.getQueue().length, 1);
    });

    await test('Cockpit computes Tool Activity bars, Context Burn-Rate/Spikes, and Daily Token Budget alerts', () => {
        const env = loadBundleInSandbox(bundleCode, 'en');
        const { document } = env;
        const tel = env.window.__antigravity_studio_telemetry;
        const st = env.window.__antigravity_studio_settings;
        assert.ok(tel && typeof tel.computeContextPacing === 'function', 'Context pacing helper missing');
        assert.ok(typeof tel.computeDailyBudgetStatus === 'function', 'Daily budget helper missing');

        const mockData = {
            ok: true,
            convId: '12345678-1234-1234-1234-123456789abc',
            model: 'gemini-pro',
            contextLimit: 200000,
            contextPct: 60,
            burnRateTokPerMin: 12000,
            lastTurnTsMs: Date.now() - 30000,
            last: {
                contextTokens: 120000,
                inputTokens: 15000,
                cacheReadTokens: 105000,
                outputTokens: 1200,
                cacheHitPct: 87,
                tokPerSec: 65,
                durationSec: 4.2,
                stepIndex: 5
            },
            session: { turns: 5, toolCalls: 10, avgCacheHitPct: 85, avgTokPerSec: 60 },
            breakdown: { userPrompts: 3, compactions: 0, toolErrors: 1 },
            cost: { estCostUsd: 0.42, cacheSavedUsd: 1.15 },
            topTools: [
                { name: 'read_file', count: 6 },
                { name: 'edit_file', count: 3 },
                { name: 'run_command', count: 1 }
            ],
            turns: [
                { stepIndex: 5, contextTokens: 120000, deltaCtx: 30000, inputTokens: 15000, cacheReadTokens: 105000, outputTokens: 1200, cacheHitPct: 87, tokPerSec: 65 },
                { stepIndex: 4, contextTokens: 90000, deltaCtx: 10000, inputTokens: 10000, cacheReadTokens: 80000, outputTokens: 800, cacheHitPct: 88, tokPerSec: 60 }
            ]
        };

        const pacing = tel.computeContextPacing(mockData, 120000, 200000);
        assert.strictEqual(pacing.avgDeltaPerTurn, 20000);
        assert.strictEqual(pacing.turnsToCompact, 4); // (194000 - 120000) / 20000 = 3.7 -> 4
        assert.strictEqual(pacing.spikeCount, 1);
        assert.strictEqual(pacing.maxSpike.stepIndex, 5);

        const mockHeatmap = { ok: true, days: [], summary: { todayTokens: 850000, todayTurns: 12 } };
        st.update({ dailyTokenBudget: '1m' });
        const budget = tel.computeDailyBudgetStatus(mockHeatmap);
        assert.strictEqual(budget.enabled, true);
        assert.strictEqual(budget.level, 'warn');
        assert.strictEqual(budget.pct, 85);

        tel.setHeatmapData(mockHeatmap);
        tel.setData(mockData);
        tel.toggle();

        const pill = document.getElementById('antigravity-studio-stats-pill');
        assert.strictEqual(pill.getAttribute('data-budget'), 'warn');
        const pop = document.getElementById('antigravity-studio-stats-pop');
        assert.ok(pop.textContent.includes('Context spike'), 'Expected context spike warning in Context tab');
        assert.ok(pop.textContent.includes('Daily Token Budget'), 'Expected daily budget card in Context tab');
        assert.ok(pop.textContent.includes('read_file ×6'), 'Expected top tool activity in Context tab');

        tel.setTab('turns');
        assert.ok(pop.textContent.includes('read_file') && pop.textContent.includes('60%'), 'Expected proportional tool bars in Turns tab');
    });

    await test('Visual Pack supports 22 themes (full CSS token overrides + 5 light themes), Custom Builder, Kyoto Rain, Deep Biolume, Film Grain & CRT/Bloom', () => {
        const env = loadBundleInSandbox(bundleCode, 'en');
        const { document } = env;
        const fx = env.window.__antigravity_studio_fx;
        const st = env.window.__antigravity_studio_settings;
        const pulse = env.window.__antigravity_studio_pulse;

        assert.strictEqual(fx.THEMES.length, 22, `Expected 22 themes, got ${fx.THEMES.length}`);
        for (const tid of ['liquid-glass', 'vesper', 'kanagawa', 'catppuccin-mocha', 'rose-pine', 'tokyo-night', 'gruvbox-material', 'everforest', 'nord', 'dracula', 'ayu-mirage', 'poimandres', 'catppuccin-latte', 'rose-pine-dawn', 'kanagawa-lotus']) {
            assert.ok(fx.THEMES.includes(tid), `Missing theme: ${tid}`);
        }
        assert.ok(fx.WALLPAPERS.includes('hyperspace-warp'), 'Missing hyperspace-warp wallpaper');
        assert.ok(fx.WALLPAPERS.includes('kyoto-rain'), 'Missing kyoto-rain wallpaper');
        assert.ok(fx.WALLPAPERS.includes('deep-biolume'), 'Missing deep-biolume wallpaper');

        // Verify dark theme overrides native Antigravity CSS variables (--background, --color-background, --sidebar, --card, --foreground)
        st.update({ theme: 'kanagawa' });
        const kanaCss = document.getElementById('antigravity-studio-visual-style').textContent;
        assert.ok(kanaCss.includes('--background: #1f1f28 !important'), 'Kanagawa must override --background');
        assert.ok(kanaCss.includes('--color-background: #1f1f28 !important'), 'Kanagawa must override --color-background');
        assert.ok(kanaCss.includes('--sidebar: #16161d !important'), 'Kanagawa must override --sidebar');
        assert.ok(kanaCss.includes('--card: #252532 !important'), 'Kanagawa must override --card');
        assert.ok(kanaCss.includes('--foreground: #dcd7ba !important'), 'Kanagawa must override --foreground');

        // Verify new Light themes set light color scheme
        for (const ltid of ['warm-paper', 'frost-light', 'catppuccin-latte', 'rose-pine-dawn', 'kanagawa-lotus']) {
            st.update({ theme: ltid });
            assert.strictEqual(document.documentElement.getAttribute('data-agy-color-scheme'), 'light', `${ltid} must enable light color scheme`);
        }

        // Liquid Glass auto-enables specular glass rims and refractive CSS
        st.update({ theme: 'liquid-glass', wallpaper: 'hyperspace-warp', crtBloom: 'crt-retro' });
        assert.strictEqual(document.documentElement.getAttribute('data-agy-theme'), 'liquid-glass');
        assert.strictEqual(fx.getState().specularGlass, true, 'Liquid Glass should auto-enable specular glass');
        assert.strictEqual(fx.getState().wallpaper, 'hyperspace-warp');
        assert.strictEqual(pulse.getState().enabled, true, 'Hyperspace Warp must activate AI neural-pulse engine');
        assert.ok(document.getElementById('antigravity-studio-crt-layer'), 'CRT overlay should mount in crt-retro mode');
        const styleCss = document.getElementById('antigravity-studio-visual-style').textContent;
        assert.ok(styleCss.includes('data-agy-specular="1"'), 'Specular glass CSS missing');
        assert.ok(!/\[data-agy-specular="1"\]\s*\{\s*position:\s*relative\s*!important/.test(styleCss), 'Specular glass must never override position:fixed on floating popovers');
        assert.ok(styleCss.includes('antigravity-studio-crt-layer'), 'CRT scanlines CSS missing');

        // Style code round-trips new visual settings cleanly
        const code = st.encodeStyleCode();
        st.reset();
        assert.strictEqual(document.getElementById('antigravity-studio-crt-layer'), null, 'CRT overlay should unmount on reset');
        const applied = st.applyStyleCode(code);
        assert.strictEqual(applied.ok, true);
        assert.strictEqual(st.get().theme, 'liquid-glass');
        assert.strictEqual(st.get().wallpaper, 'hyperspace-warp');
        assert.strictEqual(st.get().crtBloom, 'crt-retro');

        // Verify AI-reactive pulse stays IDLE on hidden Stop / bare Cancel / Settings open, and ONLY triggers on real visible Stop + stream
        const hiddenStop = env.makeEl('button');
        hiddenStop.textContent = 'Stop';
        hiddenStop.hidden = true;
        document.body.appendChild(hiddenStop);
        const bareCancel = env.makeEl('button');
        bareCancel.textContent = 'Cancel';
        document.body.appendChild(bareCancel);
        pulse.sync();
        assert.strictEqual(pulse.getState().state, 'idle', 'Hidden Stop or bare Cancel must not trigger AI backdrop animation');

        // Real visible Stop button activates thinking, and stream tick escalates to streaming
        hiddenStop.hidden = false;
        pulse.sync();
        assert.strictEqual(pulse.getState().state, 'thinking', 'Visible Stop button should activate thinking state');
        pulse.recordStreamTick(24, Date.now(), true);
        pulse.sync();
        assert.strictEqual(pulse.getState().state, 'streaming', 'Live stream while Stop is visible should activate streaming state');

        // Opening Settings immediately forces backdrop back to calm idle
        const settingsSb = env.makeEl('aside');
        settingsSb.setAttribute('data-testid', 'settings-sidebar');
        document.body.appendChild(settingsSb);
        pulse.sync();
        assert.strictEqual(pulse.getState().state, 'idle', 'Opening Settings must keep AI backdrop calm (idle)');
        settingsSb.remove();
        hiddenStop.remove();
        bareCancel.remove();

        // Active spinner + file reading/analyzing status inside conversation-view activates thinking -> tool
        const conv = env.makeEl('div');
        conv.setAttribute('data-testid', 'conversation-view');
        const spinWrap = env.makeEl('div');
        const spin = env.makeEl('span');
        spin.className = 'animate-spin';
        const statusTxt = env.makeEl('span');
        statusTxt.textContent = 'Thinking...';
        spinWrap.appendChild(spin);
        spinWrap.appendChild(statusTxt);
        conv.appendChild(spinWrap);
        document.body.appendChild(conv);

        pulse.sync();
        assert.strictEqual(pulse.getState().state, 'thinking', 'Spinner with Thinking status must activate thinking state');
        statusTxt.textContent = 'Reading src/visual-fx.js';
        pulse.sync();
        assert.strictEqual(pulse.getState().state, 'tool', 'Spinner with Reading/Analyzing status must activate tool state');
        conv.remove();

        // Live streaming stays active even if typing in the composer hides the Stop button
        pulse.recordStreamTick(18, Date.now(), true);
        pulse.sync();
        assert.strictEqual(pulse.getState().state, 'streaming', 'Live streaming must stay active even without a visible Stop button');

        // 1-click Theme Preset Bundle switches theme + curated backdrop + ambient FX + composer FX + fonts together
        fx.applyPreset('emerald-terminal');
        assert.strictEqual(st.get().theme, 'emerald-terminal');
        assert.strictEqual(st.get().accent, 'emerald');
        assert.strictEqual(st.get().wallpaper, 'neural-matrix');
        assert.strictEqual(st.get().ambientFx, 'fireflies');
        assert.strictEqual(st.get().composerFx, 'cyber-scan');
        assert.strictEqual(st.get().typingSparks, true);
        assert.strictEqual(st.get().crtBloom, 'crt-retro');

        fx.applyPreset('tokyo-night');
        assert.strictEqual(st.get().theme, 'tokyo-night');
        assert.strictEqual(st.get().wallpaper, 'synth-grid');
        assert.strictEqual(st.get().ambientFx, 'constellation');
        assert.strictEqual(st.get().composerFx, 'cyber-scan');
        assert.strictEqual(st.get().cursorGlow, true);
        assert.strictEqual(st.get().crtBloom, 'neon-bloom');
        const tnCss = document.getElementById('antigravity-studio-visual-style').textContent;
        assert.ok(tnCss.includes('font-family'), 'Theme preset should apply signature typography');
        assert.ok(tnCss.includes('pre {\n    border: none !important;'), 'Bare <pre> must never draw a square outer border');
        assert.ok(tnCss.includes('header nav,\nnav[aria-label*="breadcrumb" i] {\n    background-color: transparent !important;'), 'Header breadcrumb nav must stay transparent without a solid box');
        assert.ok(tnCss.includes('[data-bubble-side="user"] {\n    background-color: transparent !important;'), 'Outer full-width user turn wrapper must stay transparent');
        assert.ok(tnCss.includes('[data-testid="user-message-content"] {\n    background-color: transparent !important;'), 'Inner user-message-content must stay transparent');
        assert.ok(tnCss.includes('[data-agy-themed-seg="1"]'), 'Segmented pill tracks should inherit active theme colors');
        assert.ok(tnCss.includes('backdrop-filter: none;'), 'Opaque dark themes should skip expensive GPU backdrop-filter blur');
        assert.strictEqual(fx.COMPOSER_FX_MODES.length, 6, 'Expected 6 composer FX modes');
        const auraEl = document.getElementById('antigravity-studio-composer-aura');
        assert.ok(auraEl && auraEl.getAttribute('data-fx-mode') === 'cyber-scan', 'Composer aura should reflect active composerFx mode');

        fx.applyPreset('liquid-glass');
        assert.strictEqual(st.get().ambientFx, 'aurora');
        assert.strictEqual(st.get().composerFx, 'liquid-refract');

        // Custom Theme Builder + Film Grain + decodeStyleCode pre-apply preview
        st.update({ theme: 'custom', customBg: '#101420', customSurface: '#182032', customAccent: '#22d3ee', filmGrain: true, wallpaper: 'kyoto-rain' });
        const customCss = document.getElementById('antigravity-studio-visual-style').textContent;
        assert.ok(customCss.includes('--background: #101420 !important'), 'Custom theme must override --background');
        assert.ok(customCss.includes('--primary: #22d3ee !important'), 'Custom theme must override --primary');
        assert.ok(document.getElementById('antigravity-studio-grain-layer'), 'Film Grain overlay should mount');
        const customCode = st.encodeStyleCode();
        const decoded = st.decodeStyleCode(customCode);
        assert.strictEqual(decoded.ok, true);
        assert.strictEqual(decoded.patch.theme, 'custom');
        assert.strictEqual(decoded.patch.customAccent, '#22d3ee');
        assert.strictEqual(decoded.patch.filmGrain, true);
    });

    await test('v2.0.0 Microkernel, Command Palette, Smart Handoff, Web Audio, Zen Focus, Custom Secret Rules & PNG Cards work cleanly', () => {
        const env = loadBundleInSandbox(bundleCode, 'en');
        const { document, makeEl } = env;
        const kernel = env.window.__antigravity_studio_kernel;
        const palette = env.window.__antigravity_studio_palette;
        const tel = env.window.__antigravity_studio_telemetry;
        const sound = env.window.__antigravity_studio_sound;
        const share = env.window.__antigravity_studio_share;
        const st = env.window.__antigravity_studio_settings;
        const sg = env.window.__antigravity_studio_secrets;
        const shield = env.window.__antigravity_studio_shield;
        const wb = env.window.__antigravity_studio_workbench;

        // 1. Core v2 Microkernel
        assert.ok(kernel && typeof kernel.getStats === 'function', 'Core v2 microkernel API missing');
        const kStats = kernel.getStats();
        assert.ok(kStats.domSubscribers >= 3, `Expected unified DOM subscribers >= 3, got ${kStats.domSubscribers}`);
        assert.ok(kStats.scheduledTasks >= 3, `Expected unified scheduler tasks >= 3, got ${kStats.scheduledTasks}`);

        // 2. Command Palette + Live Theme Preview + Restore on Close
        assert.ok(palette && typeof palette.open === 'function', 'Command Palette API missing');
        palette.open('commands');
        assert.strictEqual(palette.isOpen(), true);
        assert.ok(palette.getItems().length >= 8, 'Command Palette should list Studio commands');
        palette.setMode('themes');
        assert.ok(palette.getItems().length >= 22, 'Themes mode should list all 22 themes + backdrops');
        st.update({ uiLang: 'ru' });
        const cpTabsRu = Array.from(document.querySelectorAll('.agy-cp-tab')).map((b) => b.textContent);
        assert.deepStrictEqual(cpTabsRu, ['Команды', 'Темы', 'Чаты'], 'Command Palette tabs must translate dynamically to Russian');
        st.update({ uiLang: 'en' });
        palette.close();
        assert.strictEqual(palette.isOpen(), false);

        // 3. Zen Focus Mode & Calm Diffs (hides left rail, yields when Settings is open)
        const leftRail = makeEl('div');
        leftRail.getBoundingClientRect = () => ({ left: 0, right: 260, top: 0, bottom: 900, width: 260, height: 900 });
        const settingsBtn = makeEl('button');
        settingsBtn.textContent = 'Настройки';
        settingsBtn.getBoundingClientRect = () => ({ left: 12, right: 140, top: 850, bottom: 884, width: 128, height: 34 });
        leftRail.appendChild(settingsBtn);
        document.body.appendChild(leftRail);

        wb.toggleZen();
        assert.strictEqual(document.documentElement.getAttribute('data-agy-zen'), '1', 'Zen Focus Mode must set data-agy-zen="1"');
        assert.strictEqual(leftRail.getAttribute('data-agy-zen-sidebar'), '1', 'Zen Focus Mode must tag left sidebar column');
        const zenPill = document.getElementById('antigravity-studio-zen-pill');
        assert.ok(zenPill && !zenPill.hidden, 'Zen exit pill should render');
        leftRail.remove();
        wb.toggleZen();
        assert.strictEqual(document.documentElement.getAttribute('data-agy-zen'), null);

        // 3.5 Customizable Keyboard Shortcuts Engine
        const scApi = env.window.__antigravity_studio_shortcuts;
        assert.ok(scApi && typeof scApi.matches === 'function', 'Shortcuts API missing');
        assert.strictEqual(scApi.get('commandPalette'), 'Alt+Shift+K');
        assert.strictEqual(scApi.matches({ ctrlKey: false, altKey: true, shiftKey: true, metaKey: false, code: 'KeyK', key: 'л' }, 'commandPalette'), true, 'Default shortcut must match regardless of keyboard layout');
        st.update({ shortcuts: { commandPalette: 'Ctrl+Shift+P' } });
        assert.strictEqual(scApi.get('commandPalette'), 'Ctrl+Shift+P');
        assert.strictEqual(scApi.matches({ ctrlKey: true, altKey: false, shiftKey: true, metaKey: false, code: 'KeyP', key: 'з' }, 'commandPalette'), true, 'Custom shortcut must match');
        assert.strictEqual(scApi.matches({ ctrlKey: false, altKey: true, shiftKey: true, metaKey: false, code: 'KeyK', key: 'k' }, 'commandPalette'), false, 'Old shortcut must no longer match');
        assert.strictEqual(scApi.capture({ ctrlKey: true, altKey: false, shiftKey: true, metaKey: false, code: 'KeyJ', key: 'j' }), 'Ctrl+Shift+J');
        assert.deepStrictEqual(Array.from(scApi.formatParts('Alt+ArrowUp')), ['Alt', '↑']);

        // 4. Custom Secret Guard + Privacy Curtain custom terms
        st.update({ customSecretWords: 'corp.internal, secret-client-db' });
        const customHits = sg.scan('Connect to corp.internal now');
        assert.ok(customHits.some((h) => h.id === 'custom_rule'), 'Secret Guard must detect custom keyword');
        assert.ok(sg.redact('Host: corp.internal').includes('[REDACTED:CUSTOM]'), 'Secret Guard must redact custom keyword');
        const privSpans = shield.findPrivacySpans('DB is secret-client-db here');
        assert.ok(privSpans.some((s) => s.id === 'custom_rule'), 'Privacy Curtain must match custom keyword');

        // 5. Cockpit 2.0 Smart /handoff (with Secret Guard redaction), KV miss reason & Session Files
        const handoffData = {
            ok: true,
            convId: 'abcdef12-1234-1234-1234-123456789abc',
            model: 'gemini-pro',
            contextLimit: 512000,
            contextPct: 44,
            kvMissReason: 'idle-ttl',
            lastTurnTsMs: Date.now() - 10000,
            last: { contextTokens: 225000, inputTokens: 12000, cacheReadTokens: 213000, outputTokens: 900, cacheHitPct: 42, tokPerSec: 72 },
            session: { turns: 8, toolCalls: 14, avgCacheHitPct: 81, avgTokPerSec: 68 },
            breakdown: { userPrompts: 3, compactions: 0, toolErrors: 0 },
            recentPrompts: ['Fix corp.internal auth middleware'],
            touchedFiles: [{ path: 'src/auth.js', count: 4 }, { path: 'src/core.js', count: 2 }],
            topTools: [{ name: 'read_file', count: 8 }],
            recentTps: [52, 60, 68, 72],
            contextCurve: [90000, 140000, 190000, 225000],
            turns: []
        };
        const handoffMd = tel.buildHandoffSummary(handoffData);
        assert.ok(handoffMd.includes('src/auth.js'), 'Smart Handoff must include touched files');
        assert.ok(handoffMd.includes('[REDACTED:CUSTOM]'), 'Smart Handoff must sanitize secrets via Secret Guard');
        assert.ok(!handoffMd.includes('corp.internal'), 'Smart Handoff leaked custom secret');
        tel.setData(handoffData);
        tel.toggle();
        const statsPop = document.getElementById('antigravity-studio-stats-pop');
        assert.ok(statsPop.textContent.includes('Session Files'), 'Cockpit 2.0 must show Session Files section');
        assert.ok(statsPop.textContent.includes('KV-cache expired'), 'Cockpit 2.0 must show KV miss reason');

        // 6. Offline Web Audio Chimes state
        assert.ok(sound && sound.PRESETS.includes('glass') && sound.PRESETS.includes('zen') && sound.PRESETS.includes('radar'));
        st.update({ completionSound: 'glass', soundSmartOnly: true });
        assert.strictEqual(sound.getState().preset, 'glass');

        // 7. Quick Chips dynamic template variables ({{date}}, {{time}}, {{chat}})
        const chips = env.window.__antigravity_studio_chips;
        const card = makeEl('div');
        const ta = makeEl('textarea');
        card.appendChild(ta);
        document.body.appendChild(card);
        chips.insert('Log {{date}} {{time}}', ta);
        assert.ok(/Log \d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(ta.value), `Expected template expansion, got: ${ta.value}`);

        // 8. Offline Shareable PNG Card modal
        assert.ok(share && typeof share.open === 'function', 'Share Card API missing');
        assert.strictEqual(share.open('const ok = true;\nconsole.log(ok);', 'javascript'), true);
        assert.ok(document.getElementById('antigravity-studio-share-canvas'), 'Share Card canvas missing');
        share.close();
    });

    await test('Secret Guard detects leaked tokens and masks them safely', () => {
        const env = loadBundleInSandbox(bundleCode, 'en');
        const sg = env.window.__antigravity_studio_secrets;
        assert.ok(sg && typeof sg.scan === 'function', 'Secret Guard API missing');
        const fakeKey = 'ghp_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
        const findings = sg.scan(`export TOKEN=${fakeKey}`);
        assert.ok(Array.isArray(findings) && findings.length > 0, 'Expected Secret Guard to detect GitHub token');
    });

    await test('Updater security helpers validate SemVer, SHA256SUMS, and HTTPS allowlist', () => {
        assert.strictEqual(updater.compareSemVer('1.1.0', '1.0.0'), 1);
        assert.strictEqual(updater.compareSemVer('1.0.0', '1.0.0'), 0);
        assert.strictEqual(updater.compareSemVer('1.0.0-beta.1', '1.0.0'), -1);

        const fakeHash = 'a'.repeat(64);
        const sums = updater.parseSha256Sums(`${fakeHash}  antigravity-studio.js\n${fakeHash} *patcher.cjs\n`);
        assert.strictEqual(sums['antigravity-studio.js'], fakeHash);
        assert.strictEqual(sums['patcher.cjs'], fakeHash);

        assert.strictEqual(updater.isAllowedDownloadUrl('https://github.com/Lasckuer/antigravity-studio/releases/latest'), true);
        assert.strictEqual(updater.isAllowedDownloadUrl('http://github.com/Lasckuer/antigravity-studio/releases/latest'), false);
        assert.strictEqual(updater.isAllowedDownloadUrl('https://evil.example.com/antigravity-studio.js'), false);
    });

    await test('Launcher TTL gating respects 30-minute check window', () => {
        const tmpFile = path.join(os.tmpdir(), `agy-studio-ttl-${process.pid}.json`);
        try {
            assert.strictEqual(launcher.shouldCheckUpdatesNow(tmpFile, 1000000), true);
            launcher.recordUpdateCheck(tmpFile, 1000000);
            assert.strictEqual(launcher.shouldCheckUpdatesNow(tmpFile, 1000000 + 60000), false);
            assert.strictEqual(launcher.shouldCheckUpdatesNow(tmpFile, 1000000 + launcher.UPDATE_CHECK_TTL_MS + 1), true);
        } finally {
            try { fs.unlinkSync(tmpFile); } catch {}
        }
    });

    await test('install.ps1 is strict ASCII without UTF-8 BOM', () => {
        const bytes = fs.readFileSync(path.join(__dirname, 'install.ps1'));
        assert.ok(!(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf), 'install.ps1 has UTF-8 BOM');
        for (let i = 0; i < bytes.length; i++) {
            assert.ok(bytes[i] <= 127, `install.ps1 contains non-ASCII byte 0x${bytes[i].toString(16)} at offset ${i}`);
        }
    });

    await test('patcher.cjs patches ONLY 3 files in synthetic ASAR and restores cleanly via --unpatch', async () => {
        const tmpRoot = path.join(os.tmpdir(), `agy-studio-asar-test-${process.pid}-${Date.now()}`);
        const srcDir = path.join(tmpRoot, 'src-app');
        const appDir = path.join(tmpRoot, 'app');
        const resDir = path.join(appDir, 'resources');
        fs.mkdirSync(path.join(srcDir, 'dist'), { recursive: true });
        fs.mkdirSync(resDir, { recursive: true });

        fs.writeFileSync(path.join(srcDir, 'package.json'), JSON.stringify({ name: 'antigravity', version: '2.43.0' }));
        fs.writeFileSync(path.join(srcDir, 'dist', 'preload.js'), 'const electron_1 = require("electron");\n');
        fs.writeFileSync(path.join(srcDir, 'dist', 'utils.js'), 'function load(win, url){ const hubContents = getHubWebContents(win); void win.loadURL(url); }\n');
        fs.writeFileSync(path.join(srcDir, 'dist', 'ipcHandlers.js'), 'exports.register = () => {};\n');
        fs.writeFileSync(path.join(srcDir, 'dist', 'menu.js'), 'const label = "New Window";\n');

        const asarPath = path.join(resDir, 'app.asar');
        const bakPath = path.join(resDir, 'app.asar.bak');
        await asar.createPackage(srcDir, asarPath);

        try {
            const paths = { appBundle: appDir, resourcesDir: resDir, asarPath, bakPath };
            const res = await patcher.runPatch(paths, { buildOnly: false, forceLive: true, restart: false, noShortcut: true });
            assert.strictEqual(res.applied, true);
            assert.ok(fs.existsSync(bakPath), 'Factory backup app.asar.bak was not created');
            assert.strictEqual(patcher.isAsarPatched ? patcher.isAsarPatched(bakPath) : false, false);

            const patchedPreload = asar.extractFile(asarPath, 'dist/preload.js').toString('utf8');
            const patchedUtils = asar.extractFile(asarPath, 'dist/utils.js').toString('utf8');
            const patchedIpc = asar.extractFile(asarPath, 'dist/ipcHandlers.js').toString('utf8');
            const untouchedMenu = asar.extractFile(asarPath, 'dist/menu.js').toString('utf8');

            assert.ok(patchedPreload.includes('// BEGIN ANTIGRAVITY STUDIO'));
            assert.ok(patchedPreload.includes('__antigravity_studio_storage'));
            assert.ok(patchedPreload.includes('antigravity_studio_queue_v1'));
            assert.ok(patchedPreload.includes('__antigravity_studio_memory'));
            assert.ok(patchedUtils.includes('// BEGIN ANTIGRAVITY STUDIO SUBFRAME PATCH'));
            assert.ok(patchedIpc.includes('antigravity-studio:session-stats'));
            assert.ok(patchedIpc.includes('antigravity-studio:search-transcripts'));
            assert.strictEqual(untouchedMenu, 'const label = "New Window";\n', 'Native menu.js must remain 100% untouched');

            // Verify IPC block syntax compiles cleanly
            new vm.Script(patcher.buildUpdaterIpcBlock('1.0.0', __dirname, process.execPath), { filename: 'ipc-block.js' });

            // Verify clean unpatch
            patcher.runUnpatch(paths);
            const restoredPreload = asar.extractFile(asarPath, 'dist/preload.js').toString('utf8');
            assert.strictEqual(restoredPreload, 'const electron_1 = require("electron");\n');
        } finally {
            fs.rmSync(tmpRoot, { recursive: true, force: true });
        }
    });

    console.log(`\nResults: ${passed} passed, ${failed} failed.`);
    if (failed > 0) process.exit(1);
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
