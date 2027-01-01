import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('Class (A) JP region-locked UI locales (ja + en) and English fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'ja']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(String(t[field] ?? '').trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
    for (const [, field] of read('index.html').matchAll(/data-placeholder="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(detectLanguage(['ja-JP']), 'ja');
  assert.equal(detectLanguage(['zh-TW', 'ja']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'pt-BR']), 'en');
  assert.equal(detectLanguage([], 'ja-JP'), 'ja');
});

test('one portable file with same version, full license, and allowed static links', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="otherApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=jp-rent-audit&amp;lang=en"/);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true,
      window: { caches: {} },
      navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; },
    skipWaiting() {},
    clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self,
    Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and active editing prevents a reload', async () => {
  for (const editing of [false, true]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' },
      visibilityState: 'visible',
      activeElement: editing ? { tagName: 'INPUT' } : null,
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = {
      standalone: true,
      serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) }
    };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009',
      URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, editing ? 0 : 1);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  const all18 = 'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort();
  assert.deepEqual(Object.keys(names).sort(), all18);
  validateDirectoryNames(names, 'jp-rent-audit');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=ja'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/jp-rent-audit/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/jp-rent-audit/');
    assert.equal(u.searchParams.get('t'), 'jp-rent-audit');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///jp-rent-audit/index.html', 'http://localhost/jp-rent-audit/',
    'https://example.org/jp-rent-audit/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:jp-rent-audit:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('qr.js helper must be called directly instead of QrEncode.encodeQR', () => {
  if (!existsSync('qr.js')) return;
  const targets = ['index.html', ...readdirSync('.').filter(f => f.endsWith('.js') && f !== 'qr.js')];
  for (const file of targets) {
    assert.doesNotMatch(read(file), /\bQrEncode\.encodeQR\b/, file + ' must call QrEncode(url, ...) directly');
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('audit engine flags brokerage cap, junk fees and generates polite Japanese email', () => {
  const makeNode = (tag = 'div') => ({
    tagName: tag.toUpperCase(),
    textContent: '',
    value: '',
    checked: false,
    hidden: false,
    disabled: false,
    dataset: {},
    style: {},
    className: '',
    children: [],
    options: [{ textContent: '' }],
    classList: { toggle() {}, add() {}, remove() {} },
    add(opt) { this.options.push(opt); },
    setAttribute(k, v) { this['__attr_' + k] = v; },
    getAttribute(k) { return this['__attr_' + k]; },
    removeAttribute(k) { delete this['__attr_' + k]; },
    focus() {},
    select() {},
    append(...kids) { this.children.push(...kids); },
    replaceChildren(...kids) { this.children = [...kids]; },
    querySelector(sel) {
      const cls = sel.startsWith('.') ? sel.slice(1) : null;
      if (!cls) return null;
      const walk = node => {
        if ((node.className || '').split(/\s+/).includes(cls)) return node;
        for (const c of node.children || []) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    }
  });
  const byId = new Map();
  const getEl = id => {
    if (!byId.has(id)) byId.set(id, makeNode(id.includes('Input') ? 'input' : id === 'emailPreview' ? 'textarea' : 'div'));
    return byId.get(id);
  };
  const doc = {
    documentElement: { lang: 'en', dir: 'ltr' },
    title: '',
    activeElement: null,
    getElementById: getEl,
    querySelector: () => makeNode('dialog'),
    querySelectorAll: () => [],
    createElement: tag => makeNode(tag),
    addEventListener() {}
  };
  const store = new Map();
  const localStorageMock = {
    getItem: k => store.has(k) ? store.get(k) : null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const ctx = {
    document: doc,
    window: { addEventListener() {} },
    navigator: { languages: ['ja-JP'], language: 'ja-JP' },
    location: { protocol: 'https:', href: 'https://peterkuo.github.io/jp-rent-audit/', search: '', origin: 'https://peterkuo.github.io', pathname: '/jp-rent-audit/', reload() {} },
    history: { replaceState() {} },
    URL, URLSearchParams, Intl,
    Option: class { constructor(text, value) { this.text = text; this.value = value; } },
    localStorage: localStorageMock,
    setTimeout, clearTimeout
  };
  ctx.globalThis = ctx;
  ctx.self = ctx;
  runInNewContext(
    read('version.js') + '\n' +
    read('locales.js') + '\n' +
    read('calc-kit.js') + '\n' +
    read('calc-descriptor.js') + '\n' +
    read('calc.js') + '\n' +
    read('app.js'),
    ctx
  );
  assert.equal(ctx.jpRentAuditCalc.LAW_META.region, 'JP');
  assert.equal(ctx.jpRentAuditCalc.LAW_META.reviewDue, '2027-01-01');
  assert.equal(ctx.jpRentAuditCalc.LAW_META.effectiveFrom, '2019-10-01');
  assert.equal(doc.documentElement.lang, 'ja');
  assert.equal(getEl('totalOut').textContent, '¥530,500');
  const email = getEl('emailPreview').value;
  assert.match(email, /仲介手数料/);
  assert.match(email, /室内消毒・抗菌施工費/);
  assert.match(email, /24時間安心サポート/);

  // Test over-cap brokerage including management fee (99,000 for 85,000 + 5,000)
  getEl('rentInput').value = '85000';
  getEl('rentInput').oninput();
  const brokerageInput = getEl('quoteList').children[0].children[1].children[0].children[1];
  brokerageInput.value = '99000';
  brokerageInput.oninput();
  const brokerageBadge = getEl('quoteList').children[0].children[0].children[1];
  assert.equal(brokerageBadge.dataset.status, 'overcap');

  // Test cleaning <= 50,000 is 'ok' and toggling zero-savings items (advance_rent) does not inflate savingsOut
  const cleaningRow = getEl('quoteList').children[9];
  assert.equal(cleaningRow.dataset.status, 'ok');
  const savingsBefore = getEl('savingsOut').textContent;
  const advanceRentToggle = getEl('quoteList').children[10].children[1].children[1].children[0];
  advanceRentToggle.onclick();
  assert.equal(getEl('savingsOut').textContent, savingsBefore);

  // Test Cite Act vs Polite tone produces distinct text for disinfection and fire_insurance
  const softEmail = getEl('emailPreview').value;
  getEl('toneFirm').onclick();
  const firmEmail = getEl('emailPreview').value;
  assert.notEqual(firmEmail, softEmail);
  assert.match(firmEmail, /保険業法/);
  assert.match(firmEmail, /任意付帯サービス/);

  // Test priorConsentForFullMonth toggle aligns with Takken-gyōhō Art. 46 (LAW-SPEC)
  getEl('rentInput').value = '100,000';
  getEl('rentInput').oninput();
  const bInput = getEl('quoteList').children[0].children[1].children[0].children[1];
  bInput.value = '110000';
  bInput.oninput();
  assert.equal(getEl('quoteList').children[0].dataset.status, 'negotiable');
  getEl('priorConsentCheck').checked = true;
  getEl('priorConsentCheck').onchange();
  assert.equal(getEl('quoteList').children[0].dataset.status, 'ok');
  const bInputConsent = getEl('quoteList').children[0].children[1].children[0].children[1];
  bInputConsent.value = '120000';
  bInputConsent.oninput();
  assert.equal(getEl('quoteList').children[0].dataset.status, 'overcap');
  assert.match(getEl('emailPreview').value, /1\.1ヶ月分/);
  getEl('priorConsentCheck').checked = false;
  getEl('priorConsentCheck').onchange();

  // Test strict JP-RENT-AUDIT-P0-001 rejection across rent, mgmt, and line items (and full-width comma/digits)
  getEl('rentInput').value = '１００，０００';
  getEl('rentInput').oninput();
  assert.equal(getEl('rentInput').getAttribute('aria-invalid'), 'false');
  getEl('rentInput').value = '-1,000';
  getEl('rentInput').oninput();
  assert.equal(getEl('totalOut').textContent, '—');
  assert.equal(getEl('copyEmailBtn').disabled, true);
  getEl('rentInput').value = '123.45';
  getEl('rentInput').oninput();
  assert.equal(getEl('totalOut').textContent, '—');
  getEl('rentInput').value = '85000';
  getEl('rentInput').oninput();
  assert.equal(getEl('copyEmailBtn').disabled, false);

  getEl('mgmtInput').value = '-500';
  getEl('mgmtInput').oninput();
  assert.equal(getEl('totalOut').textContent, '—');
  getEl('mgmtInput').value = '5000';
  getEl('mgmtInput').oninput();
  assert.equal(getEl('copyEmailBtn').disabled, false);

  const itemBadInput = getEl('quoteList').children[1].children[1].children[0].children[1];
  itemBadInput.value = '12.34';
  itemBadInput.oninput();
  assert.equal(getEl('totalOut').textContent, '—');
  assert.equal(getEl('copyEmailBtn').disabled, true);
  itemBadInput.value = '22000';
  itemBadInput.oninput();
  assert.equal(getEl('copyEmailBtn').disabled, false);

  // Test rent === 0 does not mark brokerage as 'ok'
  getEl('rentInput').value = '0';
  getEl('rentInput').oninput();
  assert.equal(getEl('quoteList').children[0].dataset.status, 'negotiable');

  // Test Sample button supports Undo bar restoration
  getEl('rentInput').value = '120000';
  getEl('rentInput').oninput();
  getEl('sampleBtn').onclick();
  assert.equal(getEl('rentInput').value, '85000');
  assert.equal(getEl('undoBar').hidden, false);
  getEl('undoBtn').onclick();
  assert.equal(getEl('rentInput').value, '120000');
  assert.equal(getEl('undoBar').hidden, true);
});

test('non-destructive v1 to v2 migration preserves legacy data and supports lossless rollback', () => {
  const CK = createRequire(import.meta.url)('../calc-kit.js');
  const legacyKey = 'jp-rent-audit.state.v1';
  const v2Key = 'jp-rent-audit.state.v2';
  const legacyPayload = {
    schemaVersion: 1,
    rent: 92000,
    mgmt: 6000,
    property: 'テスト物件',
    tone: 'firm',
    items: [
      { id: 'brokerage', amount: 101200, negotiate: true },
      { id: 'custom_abc', custom: true, label: '町内会費', customType: 'junk', amount: 3000, negotiate: true }
    ]
  };
  const map = new Map([[legacyKey, JSON.stringify(legacyPayload)]]);
  const adapter = {
    get: k => map.has(k) ? map.get(k) : null,
    set: (k, v) => { map.set(k, String(v)); return true; },
    remove: k => { map.delete(k); return true; }
  };
  const makeCtrl = () => CK.createRevisionSafeStorage({
    appId: 'jp-rent-audit',
    legacyKey,
    v2Key,
    targetSchemaVersion: 2,
    defaultState: { schemaVersion: 2, rent: 85000, mgmt: 5000, priorConsentForFullMonth: false, property: '', tone: 'soft', items: [] },
    validateV2: s => s && s.schemaVersion === 2 && Number.isInteger(s.rent) && typeof s.priorConsentForFullMonth === 'boolean' && Array.isArray(s.items),
    transformV1ToV2: s => ({ ...s, schemaVersion: 2, priorConsentForFullMonth: Boolean(s.priorConsentForFullMonth) }),
    projectV2ToV1: s => ({ lossless: !s.priorConsentForFullMonth, v1State: { ...s, schemaVersion: 1 } }),
    adapter
  });
  const ctrl = makeCtrl();
  const loaded = ctrl.load();
  assert.equal(loaded.status, 'migrated-v1-to-v2');
  assert.equal(loaded.state.rent, 92000);
  assert.equal(loaded.state.items.length, 2);
  // Upgrade edit + lossless mirror back to v1
  const edited = { ...loaded.state, rent: 95000 };
  const saveRes = ctrl.save(edited);
  assert.equal(saveRes.saved, true);
  assert.equal(saveRes.mirrorState, 'synchronized');
  // Simulate rollback to v1 -> v1 edit -> re-upgrade to v2
  map.delete(v2Key);
  const rolledBack = JSON.parse(map.get(legacyKey));
  assert.equal(rolledBack.rent, 95000);
  assert.equal(rolledBack.items.some(i => i.id === 'custom_abc'), true);
  rolledBack.rent = 98000;
  map.set(legacyKey, JSON.stringify(rolledBack));
  const reupgraded = makeCtrl().load();
  assert.equal(reupgraded.status, 'migrated-v1-to-v2');
  assert.equal(reupgraded.state.rent, 98000);
  assert.equal(reupgraded.state.items.some(i => i.id === 'custom_abc'), true);
  // Corrupt v2 is preserved without clobbering from v1
  map.set(v2Key, '{corrupt');
  const corruptRes = makeCtrl().load();
  assert.equal(corruptRes.status, 'corrupt-v2-preserved');
  assert.equal(map.get(v2Key), '{corrupt');
});

test('law reviewDue notice triggers only after 2027-01-01 in Asia/Tokyo', () => {
  const CK = createRequire(import.meta.url)('../calc-kit.js');
  const calc = createRequire(import.meta.url)('../calc.js');
  assert.equal(CK.checkLawReviewDue(calc.LAW_META, new Date('2026-12-31T14:59:59Z')).due, false);
  assert.equal(CK.checkLawReviewDue(calc.LAW_META, new Date('2027-01-01T14:59:59Z')).due, false);
  assert.equal(CK.checkLawReviewDue(calc.LAW_META, new Date('2027-01-01T15:00:00Z')).due, true);
});
