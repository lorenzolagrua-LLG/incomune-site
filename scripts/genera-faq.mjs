#!/usr/bin/env node
// Scrive le pagine FAQ del sito dalla fonte unica `faq-contenuti.mjs`:
//   - faq/index.html e faq/<nome>/index.html (15 pagine);
//   - le URL nuove in sitemap.xml, con <lastmod> di oggi solo su quelle aggiunte;
//   - il link «Domande frequenti» nella colonna App del piè di pagina;
//   - il link alle FAQ in «Risorse utili» / «Useful resources» di supporto/.
//
// Uso: node scripts/genera-faq.mjs [--oggi YYYY-MM-DD]
//   (da qualsiasi cartella: i percorsi partono dalla radice del sito, accanto a
//   scripts/). --oggi cambia la data di <lastmod>; default: oggi a Roma.
//
// Idempotente: un file uguale a quello che c'e' non viene riscritto, quindi la
// seconda esecuzione non tocca niente. Le pagine nuove usano l'a capo dei file
// del sito (quello di supporto/index.html).
//
// Prima di scrivere controlla che ogni screen citato esista in faq/img/ e sia un
// JPEG 540 x 1056, e che non ci siano cartelle o file in faq/ (anche dentro
// faq/<nome>/), screen in faq/img/ o URL /faq/ in sitemap.xml che nessuna voce
// usa: in quel caso si ferma (exit 1) senza scrivere e senza cancellare niente.
// Node 20+, nessuna dipendenza.
//
// Importato (dai test) non scrive niente: esporta `problemi` e `PAGINE_CON_APP`.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { FAQ } from './faq-contenuti.mjs';
import {
  FOOTER_LINK,
  IMG_HEIGHT,
  IMG_WIDTH,
  aggiornaSitemap,
  aggiungiLinkFooter,
  aggiungiLinkSupporto,
  conFineRiga,
  dimensioniJpeg,
  fineRigaDi,
  renderIndice,
  renderPagina,
  urlFaq,
  validaVoci,
} from './faq-core.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// Le pagine del sito con la colonna App nel piè di pagina.
export const PAGINE_CON_APP = [
  'index.html',
  'accessibilita/index.html',
  'elimina-account/index.html',
  'informativa-entita/index.html',
  'privacy-policy/index.html',
  'supporto/index.html',
  'termini/index.html',
];

const assoluto = (rel) => path.join(ROOT, rel);
const leggi = (rel) => readFileSync(assoluto(rel), 'utf8');
const leggiSeC = (rel) => (existsSync(assoluto(rel)) ? leggi(rel) : null);

function oggiARoma() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Rome',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Cose nel sito che nessuna voce usa, o screen citati che mancano.
 * @param {string} root radice del sito (cartella che contiene faq/)
 * @param {import('./faq-core.mjs').Voce[]} voci
 * @param {string[]} urls le URL /faq/ attese
 * @param {string} sitemap contenuto di sitemap.xml
 * @returns {string[]} una riga per problema (vuoto: si puo' scrivere)
 */
export function problemi(root, voci, urls, sitemap) {
  const dentro = (rel) => path.join(root, rel);
  const out = [];
  const nomi = new Set(voci.map((v) => v.nome));
  const screen = new Set(voci.flatMap((v) => v.passi.filter((p) => p.img).map((p) => p.img)));
  for (const img of screen) {
    const rel = `faq/img/${img}`;
    if (!existsSync(dentro(rel))) {
      out.push(`screen citato ma assente: ${rel}`);
      continue;
    }
    // Il formato lo garantisce strumenti/screen.mjs (fuori dal sito): qui si
    // ricontrolla, perche' le pagine dichiarano 540 x 1056 in width/height.
    const dim = dimensioniJpeg(readFileSync(dentro(rel)));
    if (!img.endsWith('.jpg') || !dim) out.push(`screen che non è un JPEG: ${rel}`);
    else if (dim.width !== IMG_WIDTH || dim.height !== IMG_HEIGHT) {
      out.push(`screen di formato sbagliato: ${rel} è ${dim.width} x ${dim.height}, serve ${IMG_WIDTH} x ${IMG_HEIGHT}`);
    }
  }
  if (existsSync(dentro('faq'))) {
    for (const e of readdirSync(dentro('faq'), { withFileTypes: true })) {
      if (e.isDirectory() && e.name !== 'img' && !nomi.has(e.name)) out.push(`cartella che nessuna voce usa: faq/${e.name}/`);
      if (!e.isDirectory() && e.name !== 'index.html') out.push(`file inatteso: faq/${e.name}`);
    }
  }
  // Nella cartella di una voce c'e' solo la sua index.html.
  for (const nome of nomi) {
    if (!existsSync(dentro(`faq/${nome}`))) continue;
    for (const f of readdirSync(dentro(`faq/${nome}`))) {
      if (f !== 'index.html') out.push(`file inatteso: faq/${nome}/${f}`);
    }
  }
  if (existsSync(dentro('faq/img'))) {
    for (const f of readdirSync(dentro('faq/img'))) {
      if (!screen.has(f)) out.push(`screen che nessuna voce usa: faq/img/${f}`);
    }
  }
  for (const m of sitemap.matchAll(/<loc>(https:\/\/incomune\.app\/faq\/[^<]*)<\/loc>/g)) {
    if (!urls.includes(m[1])) out.push(`URL in sitemap.xml che nessuna voce usa: ${m[1]}`);
  }
  return out;
}

/** Contenuto atteso di ogni file da scrivere, per percorso relativo. */
function fileAttesi(urls, sitemap, oggi) {
  const eol = fineRigaDi(leggi('supporto/index.html'));
  const file = new Map();
  file.set('faq/index.html', conFineRiga(renderIndice(FAQ), eol));
  for (const v of FAQ) file.set(`faq/${v.nome}/index.html`, conFineRiga(renderPagina(v, FAQ), eol));
  // File esistenti: si aggiunge solo la riga, col loro a capo.
  file.set('sitemap.xml', aggiornaSitemap(sitemap, urls, oggi));
  for (const rel of PAGINE_CON_APP) {
    let html = leggi(rel);
    if (rel === 'supporto/index.html') html = aggiungiLinkSupporto(html);
    const out = aggiungiLinkFooter(html);
    if (!out.includes(FOOTER_LINK)) throw new Error(`${rel}: colonna App del piè di pagina non trovata`);
    file.set(rel, out);
  }
  return file;
}

function main() {
  const { values } = parseArgs({ options: { oggi: { type: 'string' } } });
  const oggi = values.oggi ?? oggiARoma();
  validaVoci(FAQ);

  const urls = [urlFaq(), ...FAQ.map((v) => urlFaq(v.nome))];
  const sitemap = leggi('sitemap.xml');
  const errori = problemi(ROOT, FAQ, urls, sitemap);
  if (errori.length > 0) {
    console.error('genera-faq: mi fermo, non ho scritto niente.');
    for (const e of errori) console.error(`  - ${e}`);
    process.exitCode = 1;
    return;
  }

  const scritti = [];
  let invariati = 0;
  for (const [rel, contenuto] of fileAttesi(urls, sitemap, oggi)) {
    if (leggiSeC(rel) === contenuto) {
      invariati++;
      continue;
    }
    mkdirSync(path.dirname(assoluto(rel)), { recursive: true });
    writeFileSync(assoluto(rel), contenuto, 'utf8');
    scritti.push(rel);
  }
  console.log(`genera-faq: ${scritti.length} file scritti, ${invariati} invariati (lastmod per le URL nuove: ${oggi}).`);
  for (const rel of scritti) console.log(`  scritto ${rel}`);
}

// Gira solo se lanciato da riga di comando: i test importano `problemi` e
// `PAGINE_CON_APP` senza scrivere niente. (Su Windows la lettera del disco puo'
// arrivare maiuscola o minuscola: si confronta senza badare al maiuscolo.)
const lanciato = process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
if (lanciato) main();
