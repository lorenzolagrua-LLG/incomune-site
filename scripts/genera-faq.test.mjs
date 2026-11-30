// node --test scripts/genera-faq.test.mjs
// Pagine FAQ scritte sul disco da `node scripts/genera-faq.mjs` (solo lette qui):
// devono essere uguali a quelle che darebbe la fonte attuale, quindi un file non
// rigenerato dopo una modifica ai testi fa diventare rosso il test. Poi sitemap,
// piè di pagina, link in supporto/, screen usati e link alle domande vicine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FAQ } from './faq-contenuti.mjs';
import {
  FOOTER_LINK,
  SUPPORTO_LI,
  aggiornaSitemap,
  aggiungiLinkFooter,
  aggiungiLinkSupporto,
  conFineRiga,
  fineRigaDi,
  renderIndice,
  renderPagina,
  urlFaq,
} from './faq-core.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const leggi = (p) => readFileSync(root + p, 'utf8');
const conta = (s, sub) => s.split(sub).length - 1;

// Le pagine generate usano l'a capo dei file del sito che hanno accanto.
const EOL = fineRigaDi(leggi('supporto/index.html'));
const URLS = [urlFaq(), ...FAQ.map((v) => urlFaq(v.nome))];
const PAGINE = ['faq/index.html', ...FAQ.map((v) => `faq/${v.nome}/index.html`)];
const CON_APP = [
  'index.html',
  'accessibilita/index.html',
  'elimina-account/index.html',
  'informativa-entita/index.html',
  'privacy-policy/index.html',
  'supporto/index.html',
  'termini/index.html',
];

const misti = (s) => (EOL === '\r\n' ? /(^|[^\r])\n/.test(s) : s.includes('\r'));

// ----- Pagine e indice --------------------------------------------------------

test('faq/index.html esiste ed è uguale a renderIndice della fonte attuale', () => {
  assert.ok(existsSync(root + 'faq/index.html'), 'faq/index.html assente');
  assert.equal(leggi('faq/index.html'), conFineRiga(renderIndice(FAQ), EOL));
});

for (const v of FAQ) {
  test(`faq/${v.nome}/index.html esiste ed è uguale a renderPagina della fonte attuale`, () => {
    const p = `faq/${v.nome}/index.html`;
    assert.ok(existsSync(root + p), `${p} assente`);
    assert.equal(leggi(p), conFineRiga(renderPagina(v, FAQ), EOL));
  });
}

test('pagine generate: un solo tipo di a capo, quello del sito', () => {
  for (const p of PAGINE) {
    const s = leggi(p);
    assert.ok(!misti(s), `${p}: a capo misti o diversi dal sito`);
    if (EOL === '\r\n') assert.ok(s.includes('\r\n'), p);
  }
});

test('faq/: solo index.html, img/ e le 15 cartelle delle voci (niente orfani)', () => {
  const voci = new Set(FAQ.map((v) => v.nome));
  const inattesi = readdirSync(root + 'faq', { withFileTypes: true })
    .filter((e) => (e.isDirectory() ? e.name !== 'img' && !voci.has(e.name) : e.name !== 'index.html'))
    .map((e) => e.name);
  assert.deepEqual(inattesi, []);
  for (const v of FAQ) {
    assert.deepEqual(readdirSync(`${root}faq/${v.nome}`), ['index.html'], v.nome);
  }
});

// ----- Screen -----------------------------------------------------------------

const srcDi = (html) => [...html.matchAll(/src="\/faq\/img\/([^"]+)"/g)].map((m) => m[1]);

test('ogni src="/faq/img/..." delle pagine esiste', () => {
  const mancanti = PAGINE.flatMap((p) => srcDi(leggi(p)).filter((img) => !existsSync(`${root}faq/img/${img}`)));
  assert.deepEqual(mancanti, []);
});

test('in faq/img/ nessun file che le pagine non usano', () => {
  const usati = new Set(PAGINE.flatMap((p) => srcDi(leggi(p))));
  const nonUsati = readdirSync(root + 'faq/img').filter((f) => !usati.has(f));
  assert.deepEqual(nonUsati, []);
});

test('voci 11 e 12 solo testo, voce 5 col passo soloWeb sulla pagina', () => {
  for (const nome of ['segnala-evento', 'segnala-scheda']) {
    const html = leggi(`faq/${nome}/index.html`);
    assert.ok(html.includes('<ol class="steps steps--testo">'), nome);
    assert.deepEqual(srcDi(html), [], nome);
  }
  const cinque = leggi('faq/eventi-e-iscrizioni/index.html');
  assert.deepEqual(srcDi(cinque), ['eventi-e-iscrizioni-1.jpg', 'eventi-e-iscrizioni-2.jpg', 'eventi-e-iscrizioni-3.jpg']);
});

// ----- Link alle domande vicine -----------------------------------------------

const vicine = (nome) => {
  const html = leggi(`faq/${nome}/index.html`);
  const nav = html.match(/<nav class="sec more"[\s\S]*?<\/nav>/)[0];
  const link = (etichetta) => (nav.match(new RegExp(`<a href="([^"]+)">${etichetta}: `)) ?? [null, null])[1];
  return { prima: link('Prima'), dopo: link('Dopo') };
};

test('Prima / Dopo: la 1 non ha Prima, la 15 non ha Dopo', () => {
  assert.deepEqual(vicine('raccolta-differenziata'), { prima: null, dopo: '/faq/uffici-comune/' });
  assert.deepEqual(vicine('attiva-prenotazioni'), { prima: '/faq/pubblica-post-ed-eventi/', dopo: null });
});

test('Prima / Dopo: dalla 12 si va alla 13 e dalla 13 si torna alla 12, fra i due gruppi', () => {
  assert.equal(vicine('segnala-scheda').dopo, '/faq/rivendica-scheda/');
  assert.equal(vicine('rivendica-scheda').prima, '/faq/segnala-scheda/');
});

// ----- Sitemap ----------------------------------------------------------------

test('sitemap.xml: le 16 URL una volta sola, nessuna altra URL sotto /faq/', () => {
  const xml = leggi('sitemap.xml');
  for (const u of URLS) assert.equal(conta(xml, `<loc>${u}</loc>`), 1, u);
  const faq = [...xml.matchAll(/<loc>(https:\/\/incomune\.app\/faq\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(faq.sort(), [...URLS].sort());
});

test('sitemap.xml: le URL delle FAQ hanno lastmod, e rigenerare non cambia niente', () => {
  const xml = leggi('sitemap.xml');
  for (const u of URLS) {
    assert.match(xml, new RegExp(`  <url><loc>${u.replace(/[.]/g, '\\.')}</loc><lastmod>\\d{4}-\\d{2}-\\d{2}</lastmod></url>`), u);
  }
  assert.equal(aggiornaSitemap(xml, URLS, '2099-01-01'), xml);
  assert.ok(!misti(xml), 'a capo misti');
});

// ----- Piè di pagina e supporto -------------------------------------------------

const colonnaApp = (html) => html.match(/<div class="site-footer__col">\s*<h4>App<\/h4>[\s\S]*?<\/div>/)?.[0] ?? '';

for (const file of CON_APP) {
  test(`piè di pagina di ${file}: href="/faq/" una volta, nella colonna App`, () => {
    const html = leggi(file);
    const footer = html.slice(html.indexOf('<footer class="site-footer">'));
    assert.equal(conta(footer, 'href="/faq/"'), 1);
    assert.equal(conta(colonnaApp(html), FOOTER_LINK), 1);
    assert.equal(aggiungiLinkFooter(html), html);
    assert.ok(!misti(html), 'a capo misti');
  });
}

const lista = (html, h2) => {
  const i = html.indexOf(`<h2>${h2}</h2>`);
  assert.ok(i >= 0, `<h2>${h2}</h2> assente`);
  return html.slice(i).match(/<ul>[\s\S]*?<\/ul>/)[0];
};

test('supporto/: il link alle FAQ in «Risorse utili» e in «Useful resources», una volta ciascuno', () => {
  const html = leggi('supporto/index.html');
  assert.equal(SUPPORTO_LI.it, `<li><a href="/faq/">Domande frequenti sull'uso dell'app</a></li>`);
  assert.equal(SUPPORTO_LI.en, '<li><a href="/faq/">Frequently asked questions (in Italian)</a></li>');
  assert.equal(conta(lista(html, 'Risorse utili'), SUPPORTO_LI.it), 1);
  assert.equal(conta(lista(html, 'Useful resources'), SUPPORTO_LI.en), 1);
  assert.equal(conta(html, SUPPORTO_LI.it), 1);
  assert.equal(conta(html, SUPPORTO_LI.en), 1);
  assert.equal(aggiungiLinkSupporto(html), html);
});
