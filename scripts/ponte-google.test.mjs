// node --test scripts/ponte-google.test.mjs
// Pagine ponte /auth/google/login e /auth/google/register: ritorno del login
// Google su Android quando il telefono non apre da solo l'App Link. Su Android
// devono riconsegnare all'app lo STESSO URL https: con incomune:// l'accesso si perde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; M2101K6G) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const IPOD = 'Mozilla/5.0 (iPod touch; CPU iPhone OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';
const QUERY = '?code=ab%2Bc&state=x';
const BLOCKS = ['ritorno', 'vuoto', 'altro'];

// Le due pagine sono identiche (primo test): gli altri leggono quella del login.
const page = () => read('auth/google/login.html');

function inlineScript() {
  const scripts = [...page().matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const src = scripts.find((s) => s.includes('/* ponteGoogle */'));
  assert.ok(src, 'script inline con /* ponteGoogle */ assente');
  return src;
}

// Esegue lo script della pagina con un DOM finto: blocchi mostrati, href del
// pulsante e navigazioni automatiche, in ordine.
function runPage({ pathname = '/auth/google/login', search = '', hash = '', ua = '' } = {}) {
  const navigations = [];
  const shown = [];
  const elements = new Map();
  const location = {
    pathname,
    search,
    hash,
    get href() { return 'https://incomune.app' + pathname + search + hash; },
    set href(value) { navigations.push(value); },
    assign: (value) => navigations.push(value),
    replace: (value) => navigations.push(value),
  };
  const document = {
    getElementById(id) {
      if (!page().includes(`id="${id}"`)) return null;
      if (!elements.has(id)) {
        elements.set(id, {
          href: '#',
          classList: { remove: (c) => { if (c === 'hidden') shown.push(id); } },
        });
      }
      return elements.get(id);
    },
  };
  const ponteGoogle = new Function('window', 'document', 'navigator', inlineScript() + '\nreturn ponteGoogle;')(
    { location },
    document,
    { userAgent: ua },
  );
  return { ponteGoogle, navigations, shown, buttonHref: elements.get('torna-app')?.href ?? null };
}

const ponteGoogle = (...args) => runPage().ponteGoogle(...args);

// Come Android ricompone l'URL: scheme dell'intent + tutto cio' che precede #Intent.
function intentToHttps(href) {
  const m = href.match(/^intent:(\/\/[^#]*)#Intent;scheme=([a-z]+);package=([^;]+);end$/);
  assert.ok(m, 'intent malformato: ' + href);
  return { url: m[2] + ':' + m[1], pkg: m[3] };
}

const textOf = (fragment) => fragment.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function blockText(id) {
  const m = page().match(new RegExp(`<div id="${id}" class="[^"]*\\bhidden\\b[^"]*">([\\s\\S]*?)\\n    </div>`));
  assert.ok(m, `blocco #${id} assente o non nascosto all'avvio`);
  return textOf(m[1]);
}

test('login.html e register.html identiche byte per byte', () => {
  const login = readFileSync(root + 'auth/google/login.html');
  const register = readFileSync(root + 'auth/google/register.html');
  assert.ok(login.equals(register));
});

test('Android: intent esatto per login e register', () => {
  assert.deepEqual(ponteGoogle('/auth/google/login', QUERY, ANDROID), {
    kind: 'android',
    href: 'intent://incomune.app/auth/google/login?code=ab%2Bc&state=x#Intent;scheme=https;package=app.incomune;end',
  });
  assert.deepEqual(ponteGoogle('/auth/google/register', QUERY, ANDROID), {
    kind: 'android',
    href: 'intent://incomune.app/auth/google/register?code=ab%2Bc&state=x#Intent;scheme=https;package=app.incomune;end',
  });
});

test("Android: l'app riceve lo stesso URL https, senza slash prima della query", () => {
  for (const context of ['login', 'register']) {
    for (const suffix of ['', '/', '.html']) {
      const { href } = ponteGoogle(`/auth/google/${context}${suffix}`, QUERY, ANDROID);
      assert.equal(intentToHttps(href).url, `https://incomune.app/auth/google/${context}${QUERY}`);
      assert.ok(!href.includes('/?'));
      assert.ok(!href.includes('incomune://'));
    }
  }
});

test("Android: anche un errore di Google torna all'app", () => {
  const { kind, href } = ponteGoogle('/auth/google/login', '?error=access_denied', ANDROID);
  assert.equal(kind, 'android');
  assert.equal(intentToHttps(href).url, 'https://incomune.app/auth/google/login?error=access_denied');
});

test("package dell'intent uguale a quello di assetlinks.json", () => {
  const [{ target }] = JSON.parse(read('.well-known/assetlinks.json'));
  assert.equal(intentToHttps(ponteGoogle('/auth/google/login', QUERY, ANDROID).href).pkg, target.package_name);
});

test("iPhone, iPad, iPod: scheme dell'app", () => {
  for (const ua of [IPHONE, IPAD, IPOD]) {
    assert.deepEqual(ponteGoogle('/auth/google/login', QUERY, ua), { kind: 'ios', href: 'incomune:///login' + QUERY });
    assert.deepEqual(ponteGoogle('/auth/google/register', QUERY, ua), { kind: 'ios', href: 'incomune:///register' + QUERY });
  }
});

test('contesto dal pathname: varianti di register, tutto il resto e login', () => {
  const contextOf = (pathname) => ponteGoogle(pathname, QUERY, IPHONE).href.slice('incomune:///'.length, -QUERY.length);
  for (const p of ['/auth/google/register', '/auth/google/register/', '/auth/google/register.html']) {
    assert.equal(contextOf(p), 'register', p);
  }
  for (const p of ['/auth/google/login', '/auth/google/login/', '/auth/google/login.html', '/auth/google/', '/auth/google/preregister']) {
    assert.equal(contextOf(p), 'login', p);
  }
});

test('senza code ne error: vuoto, su ogni dispositivo', () => {
  // error_code e xcode: nomi che contengono «code» senza esserlo.
  for (const search of ['', '?', '?x=1', '?xcode=1', '?error_code=1', '?x=code']) {
    for (const ua of [ANDROID, IPHONE, WINDOWS]) {
      assert.deepEqual(ponteGoogle('/auth/google/login', search, ua), { kind: 'vuoto', href: null }, search);
    }
  }
});

test('code non in prima posizione: riconosciuto', () => {
  assert.equal(ponteGoogle('/auth/google/login', '?state=x&code=abc', ANDROID).kind, 'android');
});

test('computer: altro', () => {
  assert.deepEqual(ponteGoogle('/auth/google/login', QUERY, WINDOWS), { kind: 'altro', href: null });
});

test('pagina su Android e iPhone: un solo tentativo, stesso indirizzo del pulsante', () => {
  for (const ua of [ANDROID, IPHONE]) {
    for (const pathname of ['/auth/google/login', '/auth/google/register']) {
      const run = runPage({ pathname, search: QUERY, ua });
      const { href } = run.ponteGoogle(pathname, QUERY, ua);
      assert.deepEqual(run.navigations, [href]);
      assert.equal(run.buttonHref, href);
      assert.deepEqual(run.shown, ['ritorno']);
    }
  }
});

test("pagina: il fragment non finisce nell'intent", () => {
  const { navigations } = runPage({ search: QUERY, hash: '#error=x', ua: ANDROID });
  assert.equal(intentToHttps(navigations[0]).url, 'https://incomune.app/auth/google/login' + QUERY);
});

test('pagina vuota o su computer: solo il messaggio, nessuna navigazione', () => {
  const vuoto = runPage({ ua: ANDROID });
  assert.deepEqual([vuoto.shown, vuoto.navigations], [['vuoto'], []]);
  const altro = runPage({ search: QUERY, ua: WINDOWS });
  assert.deepEqual([altro.shown, altro.navigations], [['altro'], []]);
});

test('script: niente rete, log, memoria o tentativi ripetuti (la query porta il code)', () => {
  assert.doesNotMatch(
    inlineScript(),
    /fetch|XMLHttpRequest|sendBeacon|WebSocket|new Image|console|localStorage|sessionStorage|cookie|setTimeout|setInterval|addEventListener/,
  );
  assert.equal([...page().matchAll(/<script\b/g)].length, 1);
});

test('testi esatti, blocchi nascosti all\'avvio, noscript uguale a vuoto', () => {
  const html = page();
  assert.ok(html.includes('<title>Accesso con Google · InComune</title>'));
  assert.ok(html.includes('<h1>Accesso con Google</h1>'));
  const texts = Object.fromEntries(BLOCKS.map((id) => [id, blockText(id)]));
  assert.deepEqual(texts, {
    ritorno: "Stiamo tornando all'app InComune… Se l'app non si apre da sola, tocca il pulsante qui sotto. Torna all'app",
    vuoto: "Qui non c'è nessun accesso da completare. Apri l'app InComune e tocca di nuovo il pulsante di Google.",
    altro: "L'accesso si completa sul telefono. Apri l'app InComune sul telefono e tocca di nuovo il pulsante di Google.",
  });
  assert.equal(textOf(html.match(/<noscript>([\s\S]*?)<\/noscript>/)[1]), texts.vuoto);
  assert.ok(!html.includes('—'));
});

test('head: noindex e nessun referrer', () => {
  assert.ok(page().includes('<meta name="robots" content="noindex, nofollow">'));
  assert.ok(page().includes('<meta name="referrer" content="no-referrer">'));
});

test('risorse solo dal sito, con percorsi assoluti', () => {
  const html = page();
  const resources = [
    ...[...html.matchAll(/<(?:link|img|script|iframe|source)\b[^>]*?\b(?:href|src)="([^"]*)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/url\(['"]?([^'")]+)/g)].map((m) => m[1]),
  ];
  assert.ok(resources.length > 0);
  for (const r of resources) {
    assert.match(r, /^\/assets\//);
    assert.ok(readFileSync(root + r.slice(1)).length > 0, r);
  }
  assert.doesNotMatch(html, /https?:\/\/|@import/);
});

test('pulsante alto almeno 48px e spinner fermo con prefers-reduced-motion', () => {
  assert.match(page(), /\.btn \{[^}]*min-height: 48px;/);
  assert.match(page(), /@media \(prefers-reduced-motion: reduce\) \{\s*\.spinner \{ animation: none; \}/);
});

test('fuori dagli Universal Links di iOS e dalla sitemap', () => {
  assert.ok(!read('.well-known/apple-app-site-association').includes('/auth/google'));
  assert.ok(!read('sitemap.xml').includes('/auth/google'));
});
