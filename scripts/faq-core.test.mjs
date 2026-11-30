// node --test scripts/faq-core.test.mjs
// Generatore delle pagine FAQ (incomune.app/faq/): funzioni pure, provate con
// due voci finte scritte qui e coi file veri del sito (solo letti).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  FOOTER_INDIPENDENTE,
  SUPPORTO_LI,
  dimensioniJpeg,
  aggiornaSitemap,
  aggiungiLinkFooter,
  aggiungiLinkSupporto,
  conFineRiga,
  erroriTesto,
  fineRigaDi,
  renderIndice,
  renderPagina,
  urlFaq,
} from './faq-core.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const leggi = (p) => readFileSync(root + p, 'utf8');

/** @type {import('./faq-core.mjs').Voce[]} */
const VOCI = [
  {
    n: 13,
    gruppo: 'gestori',
    nome: 'rivendica-scheda',
    domanda: 'Come rivendico la scheda della mia attività?',
    risposta: 'Dalla scheda chiedi di gestirla: il team di InComune controlla e ti risponde.',
    description: 'Come chiedere di gestire la scheda della tua attività su InComune.',
    passi: [
      { testo: 'Apri la scheda e scorri in fondo.', img: 'rivendica-scheda-1.jpg', alt: 'La scheda di una attività' },
      { testo: 'Tocca «Rivendica scheda».', nota: 'Serve un documento.', img: 'rivendica-scheda-2.jpg', alt: 'Il pulsante «Rivendica scheda»' },
    ],
  },
  {
    n: 3,
    gruppo: 'tutti',
    nome: 'orari-cimitero',
    domanda: 'Quando è aperto il cimitero?',
    risposta: 'Gli orari sono nella scheda del Comune, sempre aggiornati.',
    description: 'Dove trovare gli orari del cimitero di Novoli su InComune.',
    passi: [
      { testo: 'Apri la scheda del Comune.', img: 'orari-cimitero-1.jpg', alt: 'La scheda del Comune' },
      { testo: 'Tocca «Cimitero» & leggi <gli orari>.', img: 'orari-cimitero-2.jpg', alt: 'Gli orari "del" cimitero' },
      { testo: 'Fatto.', img: 'orari-cimitero-3.jpg', alt: 'Orari' },
    ],
  },
];
const [GESTORI, TUTTI] = VOCI;

const STORE_IOS = 'https://apps.apple.com/app/id6761307454';
const STORE_ANDROID = 'https://play.google.com/store/apps/details?id=app.incomune';
const FOOTER_LINK = '<a href="/faq/">Domande frequenti</a>';

const conta = (s, sub) => s.split(sub).length - 1;
const compatta = (s) => s.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();

// ----- urlFaq ---------------------------------------------------------------

test('urlFaq: indice e pagina, sempre con la barra finale', () => {
  assert.equal(urlFaq(), 'https://incomune.app/faq/');
  assert.equal(urlFaq('orari-cimitero'), 'https://incomune.app/faq/orari-cimitero/');
});

test('urlFaq: rifiuta nomi che non sono slug', () => {
  for (const bad of ['', 'Orari', 'orari/cimitero', 'orari cimitero', '-orari', 'orari-', '../x']) {
    assert.throws(() => urlFaq(bad), undefined, bad);
  }
});

// ----- renderPagina ---------------------------------------------------------

test('renderPagina: titolo, h1 tra «», canonical, og:url, indicizzata', () => {
  const html = renderPagina(TUTTI, VOCI);
  assert.match(html, /^<!DOCTYPE html>/);
  assert.ok(html.includes('<h1>«Quando è aperto il cimitero?»</h1>'));
  assert.ok(html.includes('<title>Quando è aperto il cimitero? | InComune Novoli</title>'));
  assert.ok(html.includes(`<link rel="canonical" href="${urlFaq('orari-cimitero')}">`));
  assert.ok(html.includes(`<meta property="og:url" content="${urlFaq('orari-cimitero')}">`));
  assert.ok(html.includes('<meta property="og:image" content="https://incomune.app/assets/og-image.png">'));
  assert.ok(html.includes('<meta property="og:image:width" content="1200">'));
  assert.ok(html.includes('<meta property="og:image:height" content="630">'));
  assert.ok(html.includes(`<meta name="description" content="${TUTTI.description}">`));
  assert.ok(!/noindex/i.test(html));
  assert.ok(html.includes('<link rel="stylesheet" href="/styles.css">'));
});

test('renderPagina: domanda già tra «» non raddoppia le virgolette', () => {
  const html = renderPagina({ ...TUTTI, domanda: '«Quando è aperto il cimitero?»' }, VOCI);
  assert.ok(html.includes('<h1>«Quando è aperto il cimitero?»</h1>'));
  assert.ok(html.includes('<title>Quando è aperto il cimitero? | InComune Novoli</title>'));
});

test('renderPagina: una immagine per passo, con width, height e alt', () => {
  const html = renderPagina(TUTTI, VOCI);
  const imgs = [...html.matchAll(/<img src="\/faq\/img\/([^"]+)" width="540" height="1056" alt="([^"]*)"/g)];
  assert.deepEqual(imgs.map((m) => m[1]), TUTTI.passi.map((p) => p.img));
  assert.equal(imgs[1][2], 'Gli orari &quot;del&quot; cimitero');
  // Ogni <img> della pagina ha le dimensioni (niente salti nel browser interno di WhatsApp).
  for (const tag of html.match(/<img\b[^>]*>/g)) {
    assert.match(tag, /\bwidth="\d+"/, tag);
    assert.match(tag, /\bheight="\d+"/, tag);
    assert.match(tag, /\balt="/, tag);
  }
});

test('renderPagina: passi numerati e nota facoltativa', () => {
  const html = renderPagina(GESTORI, VOCI);
  assert.equal(conta(html, '<li class="step">'), 2);
  assert.ok(html.includes('<span class="n">1</span>'));
  assert.ok(html.includes('<span class="n">2</span>'));
  assert.ok(html.includes('Serve un documento.'));
  assert.equal(conta(html, 'class="nota"'), 1);
});

test('renderPagina: escape HTML dei testi', () => {
  const html = renderPagina(TUTTI, VOCI);
  assert.ok(html.includes('Tocca «Cimitero» &amp; leggi &lt;gli orari&gt;.'));
  assert.ok(!html.includes('<gli orari>'));
});

test('renderPagina: store, /scarica/, indice, supporto e piè di pagina', () => {
  const html = renderPagina(TUTTI, VOCI);
  assert.ok(html.includes(`href="${STORE_IOS}"`));
  assert.ok(html.includes(`href="${STORE_ANDROID}"`));
  assert.ok(html.includes('href="/scarica/"'));
  assert.ok(html.includes('href="/faq/"'));
  assert.ok(html.includes('href="/supporto/"'));
  assert.ok(html.includes('Tutte le domande'));
  assert.ok(html.includes('Serve altro?'));
  const footer = html.slice(html.indexOf('<footer class="site-footer">'));
  assert.equal(conta(footer, FOOTER_LINK), 1);
});

test('renderPagina: pulsanti store uguali a quelli di /scarica/', () => {
  const scarica = leggi('scarica/index.html');
  const html = renderPagina(TUTTI, VOCI);
  const bottoni = scarica.match(/<a class="store-btn"[\s\S]*?<\/a>/g);
  assert.equal(bottoni.length, 2);
  const pagina = compatta(html);
  for (const b of bottoni) assert.ok(pagina.includes(compatta(b)), b.slice(0, 80));
});

test('renderPagina: kicker col gruppo e il numero', () => {
  assert.ok(renderPagina(TUTTI, VOCI).includes('<p class="kicker">Per tutti · 3</p>'));
  assert.ok(renderPagina(GESTORI, VOCI).includes('<p class="kicker">Per chi gestisce · 13</p>'));
});

test('renderPagina: funziona senza JavaScript', () => {
  for (const v of VOCI) assert.ok(!/<script/i.test(renderPagina(v, VOCI)), v.nome);
});

test('renderPagina: rifiuta un gruppo sconosciuto', () => {
  assert.throws(() => renderPagina({ ...TUTTI, gruppo: 'altri' }, VOCI));
});

// ----- Passi senza screen e passi solo web ---------------------------------

const imgDellaPagina = (html) => [...html.matchAll(/<img src="\/faq\/img\/([^"]+)"/g)].map((m) => m[1]);
const passiDellaPagina = (html) => html.match(/<li class="step">[\s\S]*?<\/li>/g) ?? [];

test('renderPagina: passo senza screen, niente <img> né riquadro, gli altri passi intatti', () => {
  const [p1, , p3] = TUTTI.passi;
  const voce = {
    ...TUTTI,
    passi: [p1, { testo: 'Scorri fino agli orari.', nota: 'Sono in fondo.' }, p3],
  };
  const html = renderPagina(voce, VOCI);
  const passi = passiDellaPagina(html);
  assert.equal(passi.length, 3);
  // Il passo 2 ha numero, testo e nota, ma nessuna immagine e nessun riquadro vuoto.
  assert.ok(passi[1].includes('<span class="n">2</span>'));
  assert.ok(passi[1].includes('<p class="testo">Scorri fino agli orari.</p>'));
  assert.ok(passi[1].includes('<p class="nota">Sono in fondo.</p>'));
  assert.ok(!passi[1].includes('<img'), passi[1]);
  assert.ok(!passi[1].includes('class="shot"'), passi[1]);
  assert.ok(!html.includes('undefined'));
  // Gli altri due passi restano come con lo screen.
  assert.deepEqual(imgDellaPagina(html), [p1.img, p3.img]);
  assert.equal(conta(html, '<div class="shot">'), 2);
  const conScreen = passiDellaPagina(renderPagina(TUTTI, VOCI));
  assert.equal(passi[0], conScreen[0]);
  assert.equal(passi[2], conScreen[2]);
});

test('renderPagina: voce tutta senza screen, passi in colonna e nessuna immagine', () => {
  const voce = {
    ...TUTTI,
    passi: [{ testo: 'Apri il profilo.' }, { testo: 'Tocca «Un evento».', nota: 'È in fondo.' }],
  };
  const html = renderPagina(voce, VOCI);
  assert.equal(passiDellaPagina(html).length, 2);
  assert.deepEqual(imgDellaPagina(html), []);
  assert.ok(!html.includes('class="shot"'));
  assert.ok(html.includes('<ol class="steps steps--testo">'));
  // La pagina con gli screen non cambia classe.
  assert.ok(renderPagina(TUTTI, VOCI).includes('<ol class="steps">'));
  // Il CSS tiene i passi solo testo in colonna anche su schermo largo.
  assert.match(html, /\.steps--testo\s*\{[^}]*grid-auto-flow:\s*row/);
});

test('renderPagina: img senza alt, o alt senza img, viene rifiutato', () => {
  const [p1] = TUTTI.passi;
  assert.throws(() => renderPagina({ ...TUTTI, passi: [{ testo: p1.testo, img: p1.img }] }, VOCI), /manca alt/);
  assert.throws(() => renderPagina({ ...TUTTI, passi: [{ testo: p1.testo, alt: p1.alt }] }, VOCI), /manca img/);
  assert.throws(() => renderPagina({ ...TUTTI, passi: [{ ...p1, alt: '  ' }] }, VOCI), /manca alt/);
});

test('renderPagina: un passo soloWeb compare sulla pagina come gli altri', () => {
  const passi = TUTTI.passi.map((p, i) => (i === 2 ? { ...p, soloWeb: true } : p));
  const html = renderPagina({ ...TUTTI, passi }, VOCI);
  assert.equal(html, renderPagina(TUTTI, VOCI));
});

// ----- renderIndice ---------------------------------------------------------

test('renderIndice: un link per voce, in ordine di n, sotto i due gruppi', () => {
  const html = renderIndice(VOCI);
  assert.match(html, /^<!DOCTYPE html>/);
  const hTutti = html.indexOf('<h2>Per tutti</h2>');
  const hGestori = html.indexOf('<h2>Per chi gestisce</h2>');
  assert.ok(hTutti > 0 && hGestori > hTutti);
  const aTutti = html.indexOf('href="/faq/orari-cimitero/"');
  const aGestori = html.indexOf('href="/faq/rivendica-scheda/"');
  assert.ok(aTutti > hTutti && aTutti < hGestori, 'orari-cimitero sotto «Per tutti»');
  assert.ok(aGestori > hGestori, 'rivendica-scheda sotto «Per chi gestisce»');
  assert.equal(conta(html, 'href="/faq/orari-cimitero/"'), 1);
  assert.equal(conta(html, 'href="/faq/rivendica-scheda/"'), 1);
});

test('renderIndice: ordine di n anche dentro un gruppo', () => {
  const altra = { ...TUTTI, n: 1, nome: 'raccolta-differenziata', domanda: 'Che giorno passa l’umido?' };
  const html = renderIndice([TUTTI, GESTORI, altra]);
  assert.ok(html.indexOf('/faq/raccolta-differenziata/') < html.indexOf('/faq/orari-cimitero/'));
});

test('renderIndice: canonical, supporto, indicizzata, senza JavaScript', () => {
  const html = renderIndice(VOCI);
  assert.ok(html.includes('<link rel="canonical" href="https://incomune.app/faq/">'));
  assert.ok(html.includes('<meta property="og:url" content="https://incomune.app/faq/">'));
  assert.ok(html.includes('<h1>Domande frequenti</h1>'));
  assert.ok(html.includes('href="/supporto/"'));
  assert.ok(!/noindex/i.test(html));
  assert.ok(!/<script/i.test(html));
  const footer = html.slice(html.indexOf('<footer class="site-footer">'));
  assert.equal(conta(footer, FOOTER_LINK), 1);
});

// ----- aggiornaSitemap ------------------------------------------------------

const URLS = [urlFaq(), ...VOCI.map((v) => urlFaq(v.nome))];
const togliAggiunte = (xml) =>
  xml.split(/(?<=\n)/).filter((riga) => !URLS.some((u) => riga.includes(`<loc>${u}</loc>`))).join('');
// La sitemap vera senza le righe /faq/ (che genera-faq.mjs ha gia' scritto):
// questi test provano la funzione, non lo stato del file.
const sitemapSenzaFaq = () =>
  leggi('sitemap.xml').split(/(?<=\n)/).filter((riga) => !riga.includes('<loc>https://incomune.app/faq/')).join('');

test('aggiornaSitemap: ogni URL una volta, righe esistenti intatte', () => {
  const xml = sitemapSenzaFaq();
  const out = aggiornaSitemap(xml, URLS);
  for (const u of URLS) assert.equal(conta(out, `<loc>${u}</loc>`), 1, u);
  assert.equal(togliAggiunte(out), xml);
  assert.ok(out.trimEnd().endsWith('</urlset>'));
  // Stesso stile delle righe che ci sono: due spazi, una <url> per riga, stessi a capo.
  const eol = xml.includes('\r\n') ? '\r\n' : '\n';
  assert.ok(out.includes(`  <url><loc>${urlFaq()}</loc></url>${eol}`));
});

test('aggiornaSitemap: idempotente, anche con URL ripetuti in ingresso', () => {
  const xml = sitemapSenzaFaq();
  const una = aggiornaSitemap(xml, URLS);
  assert.equal(aggiornaSitemap(una, URLS), una);
  assert.equal(aggiornaSitemap(xml, [...URLS, ...URLS]), una);
  assert.equal(aggiornaSitemap(xml, []), xml);
});

test('aggiornaSitemap: lastmod solo sulle URL aggiunte da questa chiamata', () => {
  const xml = sitemapSenzaFaq();
  const prima = aggiornaSitemap(xml, [urlFaq()], '2026-11-30');
  assert.ok(prima.includes(`<url><loc>${urlFaq()}</loc><lastmod>2026-11-30</lastmod></url>`));
  const dopo = aggiornaSitemap(prima, URLS, '2026-12-01');
  assert.ok(dopo.includes(`<url><loc>${urlFaq()}</loc><lastmod>2026-11-30</lastmod></url>`));
  assert.ok(dopo.includes(`<url><loc>${urlFaq('orari-cimitero')}</loc><lastmod>2026-12-01</lastmod></url>`));
  assert.ok(dopo.includes('<url><loc>https://incomune.app/supporto/</loc></url>'));
  assert.equal(togliAggiunte(dopo), xml);
  assert.throws(() => aggiornaSitemap(xml, URLS, '30/11/2026'));
});

// ----- aggiungiLinkFooter ---------------------------------------------------

const CON_APP = [
  'index.html',
  'accessibilita/index.html',
  'elimina-account/index.html',
  'informativa-entita/index.html',
  'privacy-policy/index.html',
  'supporto/index.html',
  'termini/index.html',
];

// Il file vero senza la riga del link (che genera-faq.mjs ha gia' scritto).
const LINK_RIGA_RE = /[ \t]*<a href="\/faq\/">Domande frequenti<\/a>\r?\n/;

for (const file of CON_APP) {
  test(`aggiungiLinkFooter: ${file}`, () => {
    const html = leggi(file).replace(LINK_RIGA_RE, '');
    assert.ok(!html.includes(FOOTER_LINK));
    const out = aggiungiLinkFooter(html);
    assert.equal(conta(out, FOOTER_LINK), 1);
    // Subito dopo «Supporto», dentro la colonna App.
    const col = out.match(/<div class="site-footer__col">\s*<h4>App<\/h4>[\s\S]*?<\/div>/)[0];
    assert.match(col, /<a href="\/supporto\/">Supporto<\/a>\r?\n[ \t]*<a href="\/faq\/">Domande frequenti<\/a>/);
    assert.equal(aggiungiLinkFooter(out), out);
    assert.equal(out.replace(LINK_RIGA_RE, ''), html);
  });
}

test('aggiungiLinkFooter: pagina senza colonna App resta invariata', () => {
  const html = leggi('scarica/index.html');
  assert.equal(aggiungiLinkFooter(html), html);
});

// ----- aggiungiLinkSupporto -------------------------------------------------

const LI_FAQ_RE = /[ \t]*<li><a href="\/faq\/">[^<]*<\/a><\/li>\r?\n/g;
const listaDopo = (html, h2) => html.slice(html.indexOf(`<h2>${h2}</h2>`)).match(/<ul>[\s\S]*?<\/ul>/)[0];

test('aggiungiLinkSupporto: un <li> in «Risorse utili» e uno in «Useful resources», in cima', () => {
  const base = leggi('supporto/index.html').replace(LI_FAQ_RE, '');
  assert.ok(!base.includes('<li><a href="/faq/">'));
  const out = aggiungiLinkSupporto(base);
  const it = listaDopo(out, 'Risorse utili');
  const en = listaDopo(out, 'Useful resources');
  assert.equal(conta(it, SUPPORTO_LI.it), 1);
  assert.equal(conta(en, SUPPORTO_LI.en), 1);
  assert.equal(conta(out, SUPPORTO_LI.it), 1);
  assert.equal(conta(out, SUPPORTO_LI.en), 1);
  // Primo elemento della lista, con lo stesso rientro e lo stesso a capo degli altri.
  assert.match(it, /^<ul>(\r?\n)([ \t]*)<li><a href="\/faq\/">[^<]*<\/a><\/li>\1\2<li>/);
  assert.match(en, /^<ul>(\r?\n)([ \t]*)<li><a href="\/faq\/">[^<]*<\/a><\/li>\1\2<li>/);
  // Solo due righe in più, nient'altro cambia.
  assert.equal(out.replace(LI_FAQ_RE, ''), base);
  assert.equal(out.split('\n').length, base.split('\n').length + 2);
});

test('aggiungiLinkSupporto: idempotente; senza le due liste si ferma con un errore', () => {
  const base = leggi('supporto/index.html').replace(LI_FAQ_RE, '');
  const out = aggiungiLinkSupporto(base);
  assert.equal(aggiungiLinkSupporto(out), out);
  assert.throws(() => aggiungiLinkSupporto('<html><body></body></html>'), /Risorse utili/);
  const soloIt = base.replace('<h2>Useful resources</h2>', '<h2>Altro</h2>');
  assert.throws(() => aggiungiLinkSupporto(soloIt), /Useful resources/);
});

// ----- erroriTesto ----------------------------------------------------------

test('erroriTesto: trova em dash, luogo, orari, numeri lunghi', () => {
  assert.ok(erroriTesto('Passa alle 7:30 — chiama 3331234567 al luogo').length >= 4);
});

test('erroriTesto: 4 dicembre e parole interne', () => {
  assert.ok(erroriTesto('Ci vediamo il 4 dicembre').length >= 1);
  for (const s of ['Un test veloce', 'nel ledger', 'la fixture', 'user4@', 'pageadmin', "con l'account di prova"]) {
    assert.ok(erroriTesto(s).length >= 1, s);
  }
  assert.ok(erroriTesto('alle 18.00').length >= 1);
});

test('erroriTesto: testo pulito', () => {
  assert.deepEqual(erroriTesto('Apri la scheda del Comune.'), []);
  assert.deepEqual(erroriTesto('Tocca «Raccolta differenziata»: trovi la settimana, giorno per giorno.'), []);
});

// ----- Virgolette della domanda ----------------------------------------------

test('domanda: si tolgono solo le «» esterne, le interne restano (pagina, indice, link vicini)', () => {
  const voce = { ...TUTTI, domanda: '«Dove trovo «Cimitero» nella scheda?»' };
  const tutte = [voce, GESTORI];
  const html = renderPagina(voce, tutte);
  assert.ok(html.includes('<h1>«Dove trovo «Cimitero» nella scheda?»</h1>'));
  assert.ok(html.includes('<title>Dove trovo «Cimitero» nella scheda? | InComune Novoli</title>'));
  assert.ok(html.includes('<meta property="og:title" content="Dove trovo «Cimitero» nella scheda?">'));
  assert.ok(renderIndice(tutte).includes('<span>«Dove trovo «Cimitero» nella scheda?»</span>'));
  assert.ok(renderPagina(GESTORI, tutte).includes('Prima: «Dove trovo «Cimitero» nella scheda?»</a>'));
  // Senza «» esterne le interne non si toccano.
  const senza = { ...TUTTI, domanda: 'Dove trovo «Cimitero»?' };
  assert.ok(renderPagina(senza, [senza, GESTORI]).includes('<h1>«Dove trovo «Cimitero»?»</h1>'));
  // «A» o «B»: comincia con « e finisce con », ma non sono una coppia.
  const due = { ...TUTTI, domanda: '«Cimitero» o «Chiesa»' };
  assert.ok(renderPagina(due, [due, GESTORI]).includes('<title>«Cimitero» o «Chiesa» | InComune Novoli</title>'));
});

// ----- Escape su tutti i campi di testo ---------------------------------------

test('escape HTML su domanda, risposta, description, testo, nota e alt (pagina, indice, link vicini)', () => {
  const grezzo = (campo) => `${campo}9 <b>&"'`;
  const esc = (campo) => `${campo}9 &lt;b&gt;&amp;&quot;&#39;`;
  const voce = {
    ...TUTTI,
    domanda: grezzo('D'),
    risposta: grezzo('R'),
    description: grezzo('S'),
    passi: [{ testo: grezzo('T'), nota: grezzo('N'), img: 'orari-cimitero-1.jpg', alt: grezzo('A') }],
  };
  const tutte = [voce, GESTORI];
  const html = renderPagina(voce, tutte);
  assert.ok(html.includes(`<title>${esc('D')} | InComune Novoli</title>`));
  assert.ok(html.includes(`<meta property="og:title" content="${esc('D')}">`));
  assert.ok(html.includes(`<h1>«${esc('D')}»</h1>`));
  assert.ok(html.includes(`<p class="big">${esc('R')}</p>`));
  assert.ok(html.includes(`<meta name="description" content="${esc('S')}">`));
  assert.ok(html.includes(`<meta property="og:description" content="${esc('S')}">`));
  assert.ok(html.includes(`<p class="testo">${esc('T')}</p>`));
  assert.ok(html.includes(`<p class="nota">${esc('N')}</p>`));
  assert.ok(html.includes(`alt="${esc('A')}"`));
  const indice = renderIndice(tutte);
  assert.ok(indice.includes(`<span>«${esc('D')}»</span>`));
  const vicina = renderPagina(GESTORI, tutte);
  assert.ok(vicina.includes(`Prima: «${esc('D')}»</a>`));
  for (const h of [html, indice, vicina]) {
    assert.ok(!h.includes('<b>'));
    assert.ok(!/9 <b>|&"'/.test(h));
  }
});

// ----- Validazione delle voci ----------------------------------------------

test('validazione: n intero da 1 in su', () => {
  for (const n of [0, -1, 1.5, '3', Number.NaN, undefined]) {
    const tutte = [{ ...TUTTI, n }, GESTORI];
    assert.throws(() => renderIndice(tutte), /n non valido/, String(n));
    assert.throws(() => renderPagina(tutte[0], tutte), /n non valido/, String(n));
    assert.throws(() => renderPagina(GESTORI, tutte), /n non valido/, String(n));
  }
});

test('validazione: nome slug, img nome di file semplice', () => {
  const nome = [{ ...TUTTI, nome: 'Orari Cimitero' }, GESTORI];
  assert.throws(() => renderIndice(nome), /nome FAQ non valido/);
  for (const img of ['../x.jpg', 'img/x.jpg', 'x".jpg', 'x.jpg?a=1', 'X.JPG', 'x.gif', 'x', ' x.jpg']) {
    const tutte = [{ ...TUTTI, passi: [{ testo: 'Apri.', img, alt: 'Uno screen' }] }, GESTORI];
    assert.throws(() => renderIndice(tutte), /img non valida/, img);
    assert.throws(() => renderPagina(tutte[0], tutte), /img non valida/, img);
  }
});

test('validazione: niente doppioni di nome o di n', () => {
  const stessoNome = [TUTTI, { ...GESTORI, nome: TUTTI.nome }];
  assert.throws(() => renderIndice(stessoNome), /nome ripetuto/);
  assert.throws(() => renderPagina(TUTTI, stessoNome), /nome ripetuto/);
  const stessoN = [TUTTI, { ...GESTORI, n: TUTTI.n }];
  assert.throws(() => renderIndice(stessoN), /n ripetuto/);
  assert.throws(() => renderPagina(TUTTI, stessoN), /n ripetuto/);
});

test('validazione: almeno un passo, ognuno con testo', () => {
  for (const passi of [[], undefined, [{ testo: '  ' }], [{ nota: 'Solo nota.' }]]) {
    const tutte = [{ ...TUTTI, passi }, GESTORI];
    assert.throws(() => renderIndice(tutte), /passo|passi/, JSON.stringify(passi));
    assert.throws(() => renderPagina(tutte[0], tutte), /passo|passi/, JSON.stringify(passi));
  }
});

test('validazione: le voci valide passano', () => {
  assert.doesNotThrow(() => renderIndice(VOCI));
  for (const v of VOCI) assert.doesNotThrow(() => renderPagina(v, VOCI));
});

// ----- Layout ---------------------------------------------------------------

const cssDi = (html) => html.match(/<style>([\s\S]*?)<\/style>/)[1];

test('layout: link in fondo in colonna, allineati a sinistra', () => {
  const css = cssDi(renderPagina(TUTTI, VOCI));
  const more = css.match(/^\s*\.more \{[^}]*\}/m)?.[0] ?? '';
  assert.match(more, /display: flex;/);
  assert.match(more, /flex-direction: column;/);
  assert.match(more, /align-items: flex-start;/);
  assert.ok(!/space-between|flex-wrap/.test(more), more);
});

test('layout: testo e nota dei passi al massimo 640px, senza :has()', () => {
  const css = cssDi(renderPagina(TUTTI, VOCI));
  assert.match(css, /^\s*\.step \.testo, \.step \.nota \{ max-width: 640px; \}/m);
  assert.ok(!css.includes(':has('));
});

// ----- dimensioniJpeg -------------------------------------------------------

/** JPEG minimo: SOI, un APP0, una DHT (da saltare), il SOF dato, EOI. */
function jpegFinto(w, h, sof = 0xc0) {
  const app0 = [0xff, 0xe0, 0x00, 0x10, ...Array(14).fill(0)];
  const dht = [0xff, 0xc4, 0x00, 0x04, 0x00, 0x00];
  const frame = [0xff, sof, 0x00, 0x11, 0x08, h >> 8, h & 0xff, w >> 8, w & 0xff, 0x03, ...Array(9).fill(0)];
  return Buffer.from([0xff, 0xd8, ...app0, ...dht, ...frame, 0xff, 0xd9]);
}

test('dimensioniJpeg: legge larghezza e altezza dal SOF (baseline e progressivo)', () => {
  assert.deepEqual(dimensioniJpeg(jpegFinto(540, 1056)), { width: 540, height: 1056 });
  assert.deepEqual(dimensioniJpeg(jpegFinto(1080, 2112, 0xc2)), { width: 1080, height: 2112 });
});

test('dimensioniJpeg: null se non è un JPEG o se manca il SOF', () => {
  assert.equal(dimensioniJpeg(Buffer.from('ciao')), null);
  assert.equal(dimensioniJpeg(Buffer.from([0x89, 0x50, 0x4e, 0x47])), null);
  assert.equal(dimensioniJpeg(Buffer.from([0xff, 0xd8, 0xff, 0xd9])), null);
  assert.equal(dimensioniJpeg(jpegFinto(540, 1056).subarray(0, 30)), null);
});

test('dimensioniJpeg: uno screen vero di faq/img/ è 540 x 1056', () => {
  assert.deepEqual(dimensioniJpeg(readFileSync(root + 'faq/img/raccolta-differenziata-1.jpg')), { width: 540, height: 1056 });
});

// ----- Piè di pagina: niente deriva da quello del sito ------------------------

const blocco = (s, da, a) => {
  const t = s.replace(/\r\n/g, '\n');
  const i = t.indexOf(da);
  assert.ok(i >= 0, `${da} assente`);
  return t.slice(i, t.indexOf(a, i) + a.length);
};
const footerDi = (s) => blocco(s, '<footer class="site-footer">', '</footer>');

// Il piè di pagina delle FAQ ha due fonti nel sito, e il test le confronta tutte e due:
// - la struttura e i link sono quelli di supporto/ (pagina interna come le FAQ:
//   link `/#funzioni` e `/#scarica`, stesso rientro), col link alle FAQ;
// - la riga «App indipendente: ...» e' copiata parola per parola dalla home
//   (index.html), che e' l'unica pagina del sito ad averla, e va subito dopo il
//   paragrafo «Fatta nel paese, per il paese.», come nella home.
// Se cambia uno dei due file, o il FOOTER del generatore, il test diventa rosso.
test('piè di pagina delle pagine FAQ: quello di supporto/ col link alle FAQ, più la riga «App indipendente» della home', () => {
  const riga = blocco(leggi('index.html'), '<p class="muted" style="margin-top:8px;', '</p>');
  assert.match(riga, />App indipendente: non rappresenta il Comune di Novoli né altri enti pubblici\.<\/p>$/);
  assert.equal(riga, FOOTER_INDIPENDENTE);

  const supporto = footerDi(aggiungiLinkFooter(leggi('supporto/index.html')));
  assert.ok(!supporto.includes('App indipendente'), 'supporto/ ha già la riga: il test va rivisto');
  const paese = /( *)<p class="muted"[^\n]*Fatta nel paese, per il paese\.<\/p>\n/.exec(supporto);
  assert.ok(paese, 'paragrafo «Fatta nel paese» assente nel piè di pagina di supporto/');
  const dopo = paese.index + paese[0].length;
  const atteso = `${supporto.slice(0, dopo)}${paese[1]}${riga}\n${supporto.slice(dopo)}`;

  assert.equal(conta(atteso, FOOTER_LINK), 1);
  assert.equal(conta(atteso, 'App indipendente'), 1);
  assert.equal(footerDi(renderPagina(TUTTI, VOCI)), atteso);
  assert.equal(footerDi(renderIndice(VOCI)), atteso);
});

// ----- Fine riga ------------------------------------------------------------

test('fineRigaDi: CRLF se il file ne ha, altrimenti LF', () => {
  assert.equal(fineRigaDi('a\r\nb\r\n'), '\r\n');
  assert.equal(fineRigaDi('a\nb\n'), '\n');
  assert.equal(fineRigaDi('a'), '\n');
  assert.equal(fineRigaDi(''), '\n');
  // Basta un CRLF, anche in un file con a capo misti.
  assert.equal(fineRigaDi('a\nb\r\nc\n'), '\r\n');
});

test('conFineRiga: un solo tipo di a capo in tutto il testo', () => {
  assert.equal(conFineRiga('a\nb\r\nc\n', '\r\n'), 'a\r\nb\r\nc\r\n');
  assert.equal(conFineRiga('a\nb\r\nc\n', '\n'), 'a\nb\nc\n');
  const crlf = conFineRiga(renderPagina(TUTTI, VOCI), '\r\n');
  assert.ok(!/(^|[^\r])\n/.test(crlf), 'LF senza CR');
  assert.equal(conFineRiga(crlf, '\r\n'), crlf);
  assert.equal(conFineRiga(crlf, '\n'), renderPagina(TUTTI, VOCI));
  assert.throws(() => conFineRiga('a', '\r'));
});
