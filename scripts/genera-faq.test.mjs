// node --test scripts/genera-faq.test.mjs
// Pagine FAQ scritte sul disco da `node scripts/genera-faq.mjs` (solo lette qui):
// devono essere uguali a quelle che darebbe la fonte attuale, quindi un file non
// rigenerato dopo una modifica ai testi fa diventare rosso il test. Poi sitemap,
// piè di pagina, link in supporto/, screen usati e link alle domande vicine.
// Le attese sugli screen si ricavano dai dati: lo stato attuale (voci senza
// screen) e' fissato in un solo punto, in faq-contenuti.test.mjs.
// In fondo, `problemi()` e l'arresto del generatore, provati su cartelle
// temporanee di sistema (os.tmpdir()), mai dentro il sito.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAQ } from './faq-contenuti.mjs';
import {
  FOOTER_LINK,
  IMG_HEIGHT,
  IMG_WIDTH,
  SUPPORTO_LI,
  aggiornaSitemap,
  aggiungiLinkFooter,
  aggiungiLinkSupporto,
  conFineRiga,
  dimensioniJpeg,
  erroriTesto,
  fineRigaDi,
  renderIndice,
  renderPagina,
  urlFaq,
} from './faq-core.mjs';
import { PAGINE_CON_APP, problemi } from './genera-faq.mjs';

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

test('le pagine col piè di pagina sono le stesse nel test e nel generatore', () => {
  assert.deepEqual(PAGINE_CON_APP, CON_APP);
});

const misti =(s) => (EOL === '\r\n' ? /(^|[^\r])\n/.test(s) : s.includes('\r'));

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

// Attese ricavate dalla fonte, non da nomi scritti qui: quando arrivano gli screen
// di una voce, questi test seguono da soli.
for (const v of FAQ) {
  const attese = v.passi.filter((p) => p.img).map((p) => p.img);
  const descr = attese.length === 0 ? 'solo testo, passi in colonna' : `${attese.length} screen, anche quelli soloWeb`;
  test(`faq/${v.nome}/: ${descr}`, () => {
    const html = leggi(`faq/${v.nome}/index.html`);
    assert.deepEqual(srcDi(html), attese);
    assert.ok(html.includes(attese.length === 0 ? '<ol class="steps steps--testo">' : '<ol class="steps">'));
  });
}

// Lettura dell'header JPEG (marker SOF), senza dipendenze: lo stesso controllo
// lo fa il generatore prima di scrivere.
test(`faq/img/: ogni file è un JPG di ${IMG_WIDTH} x ${IMG_HEIGHT}`, () => {
  const sbagliati = readdirSync(root + 'faq/img')
    .map((f) => ({ f, dim: dimensioniJpeg(readFileSync(`${root}faq/img/${f}`)) }))
    .filter(({ f, dim }) => !f.endsWith('.jpg') || dim?.width !== IMG_WIDTH || dim?.height !== IMG_HEIGHT)
    .map(({ f, dim }) => `${f}: ${dim ? `${dim.width} x ${dim.height}` : 'non è un JPEG'}`);
  assert.deepEqual(sbagliati, []);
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

test('Prima / Dopo su tutte le 15 voci: Prima è la n-1, Dopo è la n+1', () => {
  const perN = new Map(FAQ.map((v) => [v.n, v]));
  const pagina = (n) => (perN.has(n) ? `/faq/${perN.get(n).nome}/` : null);
  assert.equal(perN.size, 15);
  for (const v of FAQ) {
    assert.deepEqual(vicine(v.nome), { prima: pagina(v.n - 1), dopo: pagina(v.n + 1) }, `voce ${v.n}`);
  }
});

// ----- Regole di copy sul testo visibile delle pagine scritte -----------------

const ENTITA = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
/** Titolo e testo del <body> senza tag, entita' decodificate (gli href non contano). */
const testoVisibile = (html) => {
  const titolo = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
  const corpo = html.slice(html.indexOf('<body'));
  return `${titolo}\n${corpo.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]*>/g, ' ')}`.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (m, e) =>
      e[0] !== '#' ? (ENTITA[e.toLowerCase()] ?? m) : String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))),
  );
};

test('testoVisibile: toglie i tag, decodifica le entità, ignora gli href', () => {
  const html = '<title>A &amp; B</title><body><a href="https://apps.apple.com/app/id6761307454">Uno &#8212; due &lt;tre&gt;</a></body>';
  const t = testoVisibile(html);
  assert.ok(t.includes('A & B') && t.includes('Uno — due <tre>'), t);
  assert.deepEqual(erroriTesto(t), ['em dash (—): —']);
});

test('regole di copy (erroriTesto) sul testo visibile delle 16 pagine, copy fisso compreso', () => {
  const errori = PAGINE.flatMap((p) => erroriTesto(testoVisibile(leggi(p))).map((e) => `${p}: ${e}`));
  assert.deepEqual(errori, []);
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

// ----- problemi() e arresto del generatore (cartelle in os.tmpdir()) ----------

/** JPEG minimo con le dimensioni date nel SOF (basta all'header, non a un browser). */
function jpegFinto(w, h) {
  const app0 = [0xff, 0xe0, 0x00, 0x10, ...Array(14).fill(0)];
  const frame = [0xff, 0xc0, 0x00, 0x11, 0x08, h >> 8, h & 0xff, w >> 8, w & 0xff, 0x03, ...Array(9).fill(0)];
  return Buffer.from([0xff, 0xd8, ...app0, ...frame, 0xff, 0xd9]);
}

const VOCI_PROVA = [
  {
    n: 1,
    gruppo: 'tutti',
    nome: 'uno',
    domanda: '«Uno?»',
    risposta: 'Risposta.',
    description: 'Descrizione.',
    passi: [
      { testo: 'Apri.', img: 'uno-1.jpg', alt: 'Primo screen' },
      { testo: 'Tocca.', img: 'uno-2.jpg', alt: 'Secondo screen' },
    ],
  },
  { n: 2, gruppo: 'gestori', nome: 'due', domanda: '«Due?»', risposta: 'Risposta.', description: 'Descrizione.', passi: [{ testo: 'Solo testo.' }] },
];
const URLS_PROVA = [urlFaq(), urlFaq('uno'), urlFaq('due')];
const sitemapCon = (urls) => `<urlset>\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`;

/** Problemi di un sito finto in ordine, dopo le modifiche di `guasta(scrivi, cancella)`. */
function problemiDi(guasta = () => {}, sitemap = sitemapCon(URLS_PROVA)) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'faq-problemi-'));
  const scrivi = (rel, dati = 'x') => {
    mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    writeFileSync(path.join(dir, rel), dati);
  };
  const cancella = (rel) => rmSync(path.join(dir, rel));
  try {
    for (const rel of ['faq/index.html', 'faq/uno/index.html', 'faq/due/index.html']) scrivi(rel);
    for (const img of ['uno-1.jpg', 'uno-2.jpg']) scrivi(`faq/img/${img}`, jpegFinto(IMG_WIDTH, IMG_HEIGHT));
    guasta(scrivi, cancella);
    return problemi(dir, VOCI_PROVA, URLS_PROVA, sitemap);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('problemi: sito in ordine, niente da segnalare', () => {
  assert.deepEqual(problemiDi(), []);
});

test('problemi: ogni guasto, da solo, viene segnalato con la sua riga', () => {
  const casi = [
    [(s, c) => c('faq/img/uno-2.jpg'), 'screen citato ma assente: faq/img/uno-2.jpg'],
    [(s) => s('faq/vecchia/index.html'), 'cartella che nessuna voce usa: faq/vecchia/'],
    [(s) => s('faq/note.txt'), 'file inatteso: faq/note.txt'],
    [(s) => s('faq/uno/vecchio.html'), 'file inatteso: faq/uno/vecchio.html'],
    [(s) => s('faq/img/due-1.jpg', jpegFinto(IMG_WIDTH, IMG_HEIGHT)), 'screen che nessuna voce usa: faq/img/due-1.jpg'],
    [(s) => s('faq/img/uno-1.jpg', jpegFinto(1080, 2112)), 'screen di formato sbagliato: faq/img/uno-1.jpg è 1080 x 2112, serve 540 x 1056'],
    [(s) => s('faq/img/uno-1.jpg', 'non sono un jpeg'), 'screen che non è un JPEG: faq/img/uno-1.jpg'],
  ];
  for (const [guasta, atteso] of casi) assert.deepEqual(problemiDi(guasta), [atteso], atteso);
  const vecchia = 'https://incomune.app/faq/vecchia/';
  assert.deepEqual(problemiDi(undefined, sitemapCon([...URLS_PROVA, vecchia])), [`URL in sitemap.xml che nessuna voce usa: ${vecchia}`]);
});

/** Contenuto di ogni file sotto `dir`, per percorso relativo. */
function istantanea(dir, rel = '') {
  const out = {};
  for (const e of readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) Object.assign(out, istantanea(dir, r));
    else out[r] = readFileSync(path.join(dir, r)).toString('base64');
  }
  return out;
}

test('genera-faq.mjs su una copia del sito: in ordine non scrive niente; con dei guasti si ferma (exit 1) senza scrivere né cancellare', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'faq-genera-'));
  try {
    for (const f of ['faq-contenuti.mjs', 'faq-core.mjs', 'genera-faq.mjs', 'pagine-eventi-core.mjs']) {
      cpSync(`${root}scripts/${f}`, path.join(dir, 'scripts', f));
    }
    for (const rel of ['sitemap.xml', ...PAGINE_CON_APP]) cpSync(root + rel, path.join(dir, rel));
    cpSync(root + 'faq', path.join(dir, 'faq'), { recursive: true });
    const genera = () => spawnSync(process.execPath, [path.join(dir, 'scripts', 'genera-faq.mjs')], { encoding: 'utf8' });

    const ok = genera();
    assert.equal(ok.status, 0, ok.stderr);
    assert.ok(ok.stdout.includes(`: 0 file scritti, ${PAGINE.length + 1 + PAGINE_CON_APP.length} invariati`), ok.stdout);

    // Uno screen nuovo non ancora citato, un file in piu' in una voce, uno screen
    // citato che manca, e una pagina che il generatore riscriverebbe. Nomi
    // ricavati dalla fonte, cosi' il test regge anche quando arrivano screen nuovi.
    const citati = FAQ.flatMap((v) => v.passi.filter((p) => p.img).map((p) => p.img));
    const [primo, secondo] = citati;
    const nuovo = 'nessuna-voce-1.jpg';
    assert.ok(primo && secondo && !citati.includes(nuovo));
    const voce = FAQ[0].nome;
    cpSync(`${root}faq/img/${secondo}`, path.join(dir, `faq/img/${nuovo}`));
    writeFileSync(path.join(dir, `faq/${voce}/vecchio.html`), 'x');
    rmSync(path.join(dir, `faq/img/${primo}`));
    writeFileSync(path.join(dir, 'faq/index.html'), 'da riscrivere');
    const prima = istantanea(dir);

    const r = genera();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('genera-faq: mi fermo, non ho scritto niente.'), r.stderr);
    for (const riga of [
      `screen citato ma assente: faq/img/${primo}`,
      `file inatteso: faq/${voce}/vecchio.html`,
      `screen che nessuna voce usa: faq/img/${nuovo}`,
    ]) {
      assert.ok(r.stderr.includes(`  - ${riga}`), riga);
    }
    assert.deepEqual(istantanea(dir), prima);
    assert.ok(statSync(path.join(dir, 'faq/index.html')).size === 'da riscrivere'.length);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
