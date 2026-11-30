// Funzioni pure del generatore delle pagine FAQ (incomune.app/faq/ e
// incomune.app/faq/<nome>/). Nessun I/O qui: leggere i testi e scrivere i file
// spetta allo script che le usa, cosi' tutto cio' che decide il contenuto delle
// pagine si prova con `node --test`.

import { escapeHtml } from './pagine-eventi-core.mjs';

export const SITE_ORIGIN = 'https://incomune.app';
export const OG_IMAGE = `${SITE_ORIGIN}/assets/og-image.png`;
export const IMG_WIDTH = 540;
export const IMG_HEIGHT = 1056;
export const FOOTER_LINK = '<a href="/faq/">Domande frequenti</a>';
// Riga del piè di pagina della home (index.html), uguale parola per parola (un
// test la confronta col file): le FAQ sono indicizzate e parlano di uffici del
// Comune, quindi dicono anche loro che l'app non e' del Comune.
export const FOOTER_INDIPENDENTE =
  '<p class="muted" style="margin-top:8px; font-size: var(--fs-small);">App indipendente: non rappresenta il Comune di Novoli né altri enti pubblici.</p>';

/**
 * Larghezza e altezza di un JPEG lette dall'header (marker SOF), senza
 * dipendenze. `null` se il file non e' un JPEG o se il SOF non si trova.
 * @param {Uint8Array} buf
 * @returns {{ width: number, height: number } | null}
 */
export function dimensioniJpeg(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff) return null;
    const tipo = buf[i + 1];
    // Riempitivo (0xFF ripetuti) e marker senza lunghezza (RSTn, TEM).
    if (tipo === 0xff) {
      i++;
      continue;
    }
    if ((tipo >= 0xd0 && tipo <= 0xd7) || tipo === 0x01) {
      i += 2;
      continue;
    }
    if (tipo === 0xd9 || tipo === 0xda) return null; // fine immagine o dati, prima di un SOF
    const lunghezza = (buf[i + 2] << 8) | buf[i + 3];
    // SOF0-SOF15, tranne DHT (C4), JPG (C8) e DAC (CC).
    if (tipo >= 0xc0 && tipo <= 0xcf && tipo !== 0xc4 && tipo !== 0xc8 && tipo !== 0xcc) {
      if (i + 9 > buf.length) return null;
      return { width: (buf[i + 7] << 8) | buf[i + 8], height: (buf[i + 5] << 8) | buf[i + 6] };
    }
    i += 2 + lunghezza;
  }
  return null;
}

export const GRUPPI = {
  tutti: 'Per tutti',
  gestori: 'Per chi gestisce',
};

/**
 * Una domanda frequente.
 * @typedef {{ testo: string, nota?: string, img?: string, alt?: string, soloWeb?: boolean }} Passo
 *   `img` e' il nome del file in `faq/img/` (es. `raccolta-differenziata-1.jpg`), 540 x 1056.
 *   `img` e `alt` sono facoltativi ma vanno insieme: o entrambi o nessuno. Senza, il
 *   passo e' solo testo (niente immagine e niente riquadro dello screen).
 *   `soloWeb: true`: il passo compare sulla pagina web ma non sul foglio A4 stampato
 *   (lo legge la stampa; `renderPagina` lo ignora).
 * @typedef {{
 *   n: number,
 *   gruppo: 'tutti' | 'gestori',
 *   nome: string,
 *   domanda: string,
 *   risposta: string,
 *   description: string,
 *   passi: Passo[],
 * }} Voce
 */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** URL assoluto dell'indice (senza argomento) o di una pagina, sempre con la barra finale. */
export function urlFaq(nome) {
  if (nome === undefined) return `${SITE_ORIGIN}/faq/`;
  if (typeof nome !== 'string' || !SLUG_RE.test(nome)) throw new Error(`nome FAQ non valido: ${JSON.stringify(nome)}`);
  return `${SITE_ORIGIN}/faq/${nome}/`;
}

const pathFaq = (nome) => urlFaq(nome).slice(SITE_ORIGIN.length);
/**
 * Toglie la coppia di «» che racchiude tutta la domanda, se c'e'; le «» interne
 * (es. il nome di un pulsante) restano. «A» o «B» non e' una coppia esterna.
 */
function senzaVirgolette(s) {
  const t = String(s).trim();
  if (!t.startsWith('«') || !t.endsWith('»')) return t;
  let livello = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '«') livello++;
    else if (t[i] === '»' && --livello === 0 && i < t.length - 1) return t;
  }
  return livello === 0 ? t.slice(1, -1).trim() : t;
}

function etichettaGruppo(gruppo) {
  const e = GRUPPI[gruppo];
  if (!e) throw new Error(`gruppo FAQ sconosciuto: ${JSON.stringify(gruppo)}`);
  return e;
}

const perNumero = (voci) => [...voci].sort((a, b) => a.n - b.n);

// ----- Fine riga -------------------------------------------------------------

/** L'a capo usato da un file: `\r\n` se ne ha almeno uno, altrimenti `\n`. */
export function fineRigaDi(testo) {
  return String(testo).includes('\r\n') ? '\r\n' : '\n';
}

/**
 * Lo stesso testo con un solo tipo di a capo. Il generatore scrive le pagine con
 * l'a capo dei file del sito che ha accanto (nel checkout Windows con
 * `core.autocrlf=true` e' CRLF; nel repo git restano LF).
 * @param {string} testo
 * @param {'\r\n' | '\n'} eol
 */
export function conFineRiga(testo, eol) {
  if (eol !== '\r\n' && eol !== '\n') throw new Error(`fine riga non valido: ${JSON.stringify(eol)}`);
  const lf = String(testo).replace(/\r\n/g, '\n');
  return eol === '\n' ? lf : lf.replace(/\n/g, '\r\n');
}

// ----- Regole di copy -------------------------------------------------------

const REGOLE = [
  [/—/, 'em dash (—)'],
  [/\bluog/i, '«luogo»: si dice «entità» o il nome concreto'],
  [/4 dicembre/i, 'riferimento al 4 dicembre'],
  [/\b\d{1,2}[:.]\d{2}\b/, 'orario scritto nel testo'],
  [/\d{6,}/, 'numero lungo scritto nel testo'],
  [/\btest\b|ledger|fixture|user4|pageadmin|account di prova/i, 'parola interna'],
];

/** Errori di copy di un testo (vuoto se il testo va bene). */
export function erroriTesto(s) {
  const testo = String(s ?? '');
  return REGOLE.filter(([re]) => re.test(testo)).map(([re, msg]) => `${msg}: ${testo.match(re)[0]}`);
}

// ----- Pezzi comuni delle pagine --------------------------------------------

// Stesso markup dei pulsanti di /scarica/ (un test lo confronta col file).
const STORE_BUTTONS = `      <a class="store-btn" data-store="ios" href="https://apps.apple.com/app/id6761307454" aria-label="Scarica InComune su App Store">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
        <span class="store-label"><span class="store-small">Scarica su</span><span class="store-name">App Store</span></span>
      </a>
      <a class="store-btn" data-store="android" href="https://play.google.com/store/apps/details?id=app.incomune" aria-label="Scarica InComune su Google Play">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5v-17c0-.59.34-1.11.84-1.35L13.69 12l-9.85 9.85c-.5-.24-.84-.76-.84-1.35zm13.81-5.38L6.05 21.34l8.49-8.49 2.27 2.27zm.91-.91L19.59 12l-1.87-2.21-2.27 2.27 2.27 2.15zM6.05 2.66l10.76 6.22-2.27 2.27-8.49-8.49z"/></svg>
        <span class="store-label"><span class="store-small">Scarica su</span><span class="store-name">Google Play</span></span>
      </a>`;

const CSS = `
  .faq { --colw: 480px; }
  .faq .col { width: 100%; max-width: var(--colw); margin-inline: auto; }
  .sec { padding: 48px 26px; }
  .sec + .sec { border-top: 1px solid color-mix(in srgb, var(--border) 55%, transparent); }
  .kicker {
    font-size: 0.8125rem; font-weight: 800; text-transform: uppercase;
    letter-spacing: 0.12em; color: var(--terracotta-scuro); margin-bottom: 14px;
  }
  .faq h1, .faq h2 {
    font-family: var(--font-serif); font-weight: 400; letter-spacing: 0; text-wrap: balance;
  }
  .faq h1 { font-size: clamp(2.15rem, 1.6rem + 2.4vw, 3rem); line-height: 1.06; }
  .faq h2 { font-size: 1.75rem; line-height: 1.1; }
  .big { font-size: 1.25rem; line-height: 1.45; margin-top: 18px; }
  .soft { color: var(--text-secondary); }

  /* ----- Passi: in colonna sul telefono, affiancati su schermo largo -------- */
  .steps { list-style: none; display: grid; grid-template-columns: minmax(0, 1fr); gap: 34px; margin-top: 30px; }
  .step { min-width: 0; display: flex; flex-direction: column; }
  .step .n {
    display: inline-grid; place-items: center; width: 44px; height: 44px; border-radius: 50%;
    background: var(--terracotta); color: #fff; font-weight: 800; font-size: 1.25rem;
  }
  .step .testo { margin-top: 12px; font-size: 1.25rem; font-weight: 800; line-height: 1.3; }
  .step .nota { margin-top: 6px; font-size: 1.0625rem; line-height: 1.45; color: var(--text-secondary); }
  /* Voce con un passo solo, su schermo largo: righe lunghe quanto l'intro. */
  .step .testo, .step .nota { max-width: 640px; }
  .shot {
    margin: 18px auto 0; width: min(100%, 250px); aspect-ratio: ${IMG_WIDTH} / ${IMG_HEIGHT};
    border-radius: 30px; overflow: hidden; background: var(--pill-quieto-sottile);
    border: 6px solid var(--bruno-seppia); box-shadow: var(--shadow-lg);
  }
  .shot img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
  /* Senza screen i passi sono corti: meno spazio tra uno e l'altro. */
  .steps--testo { gap: 24px; }

  /* ----- App, indice, supporto -------------------------------------------- */
  .stores { margin-top: 22px; display: flex; flex-direction: column; gap: 12px; }
  .stores .store-btn { justify-content: center; padding-inline: 14px; }
  .stores .store-name { white-space: nowrap; font-weight: 800; }
  /* In colonna a ogni larghezza: Prima e Dopo sono domande intere, di lunghezza diversa. */
  .more { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; font-weight: 800; font-size: 1.0625rem; }
  .faq p a, .faq .more a { color: var(--terracotta-scuro); text-decoration: underline; text-underline-offset: 3px; }

  /* ----- Indice ------------------------------------------------------------ */
  .lista { list-style: none; margin-top: 18px; display: grid; gap: 10px; }
  .lista a {
    display: flex; gap: 14px; align-items: baseline; padding: 14px 16px;
    background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow-sm);
    border: 1px solid color-mix(in srgb, var(--border) 45%, transparent);
    font-size: 1.125rem; font-weight: 800; line-height: 1.35;
  }
  .lista a { color: var(--text); }
  .lista a:hover { color: var(--terracotta-scuro); text-decoration: none; }
  .lista .num { flex: none; min-width: 1.6em; color: var(--terracotta-scuro); font-variant-numeric: tabular-nums; }

  @media (min-width: 640px) {
    .stores { flex-direction: row; }
    .stores .store-btn { flex: 1 1 0; }
  }
  @media (min-width: 900px) {
    .faq.pagina { --colw: 960px; }
    .faq.pagina .intro { max-width: 640px; }
    .steps { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); grid-template-columns: none; }
    /* Testi di lunghezza diversa: gli screen restano allineati in fondo al passo. */
    .step .shot { margin-top: auto; }
    .step > p:last-of-type { margin-bottom: 18px; }
    /* Voce senza screen: i passi restano in colonna, larghi quanto l'intro. */
    .steps.steps--testo {
      grid-auto-flow: row; grid-template-columns: minmax(0, 1fr); grid-auto-columns: auto; max-width: 640px;
    }
    .steps--testo .step > p:last-of-type { margin-bottom: 0; }
    .stores { max-width: 520px; }
  }
`;

function head({ title, description, url }) {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${t} | InComune Novoli</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${url}">

<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
<meta name="theme-color" content="#F17100">

<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="it_IT">
<meta name="twitter:card" content="summary_large_image">

<link rel="preload" href="/assets/fonts/Nunito-400.ttf" as="font" type="font/ttf" crossorigin>
<link rel="preload" href="/assets/fonts/Nunito-800.ttf" as="font" type="font/ttf" crossorigin>
<link rel="preload" href="/assets/fonts/DMSerifDisplay-400.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/styles.css">

<style>${CSS}</style>
</head>
<body>

  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand-lockup" href="/" aria-label="InComune, home">
        <img class="logo-mark" src="/assets/logo-in.svg" alt="" width="23" height="30">
        <span class="wordmark">InComune</span>
      </a>
      <nav>
        <a href="/">Home</a>
        <a href="/supporto/">Supporto</a>
      </nav>
    </div>
  </header>
`;
}

const FOOTER = `
  <footer class="site-footer">
    <div class="container">
      <div class="site-footer__grid">
        <div style="max-width: 280px;">
          <a class="brand-lockup" href="/" aria-label="InComune, home">
            <img class="logo-mark" src="/assets/logo-in.svg" alt="" width="23" height="30">
            <span class="wordmark">InComune</span>
          </a>
          <p class="muted" style="margin-top:12px; font-size: var(--fs-small);">L'app della comunità di Novoli (LE). Fatta nel paese, per il paese.</p>
          ${FOOTER_INDIPENDENTE}
        </div>
        <div class="site-footer__col">
          <h4>App</h4>
          <a href="/#funzioni">Cosa fa</a>
          <a href="/#scarica">Scarica</a>
          <a href="/supporto/">Supporto</a>
          ${FOOTER_LINK}
        </div>
        <div class="site-footer__col">
          <h4>Legale</h4>
          <a href="/privacy-policy/">Privacy</a>
          <a href="/termini/">Termini</a>
          <a href="/accessibilita/">Accessibilità</a>
        </div>
        <div class="site-footer__col">
          <h4>Contatti</h4>
          <a href="mailto:info@incomune.app">info@incomune.app</a>
          <a href="https://instagram.com/incomune_novoli" target="_blank" rel="noopener">Instagram</a>
          <a href="https://facebook.com/app.incomune" target="_blank" rel="noopener">Facebook</a>
        </div>
      </div>
      <div class="site-footer__bottom">© 2026 InComune · incomune.app</div>
    </div>
  </footer>

</body>
</html>
`;

// ----- Pagina di una voce ---------------------------------------------------

const pieno = (s) => typeof s === 'string' && s.trim() !== '';

/** Lo screen del passo c'e'? `img` e `alt` vanno insieme, altrimenti errore. */
function haScreen(passo, i, nome) {
  const img = pieno(passo.img);
  const alt = pieno(passo.alt);
  if (img && !alt) throw new Error(`passo ${i + 1} di «${nome}»: manca alt (img e alt vanno insieme)`);
  if (alt && !img) throw new Error(`passo ${i + 1} di «${nome}»: manca img (img e alt vanno insieme)`);
  return img;
}

// Solo un nome di file in faq/img/: niente cartelle, `..`, virgolette o maiuscole.
const IMG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|png|webp)$/;

/** Controlla la forma di una voce; lancia un errore che dice cosa non va. */
function validaVoce(v) {
  if (!Number.isInteger(v?.n) || v.n < 1) throw new Error(`n non valido in «${v?.nome}»: ${JSON.stringify(v?.n)}`);
  urlFaq(v.nome);
  etichettaGruppo(v.gruppo);
  if (!Array.isArray(v.passi) || v.passi.length === 0) throw new Error(`«${v.nome}»: nessun passo`);
  v.passi.forEach((p, i) => {
    if (!pieno(p?.testo)) throw new Error(`passo ${i + 1} di «${v.nome}»: senza testo`);
    if (haScreen(p, i, v.nome) && !IMG_RE.test(p.img)) {
      throw new Error(`passo ${i + 1} di «${v.nome}»: img non valida ${JSON.stringify(p.img)}`);
    }
  });
}

/**
 * Controlla tutte le voci: ognuna ben fatta, nessun `nome` e nessun `n` ripetuti.
 * @param {Voce[]} tutte
 */
export function validaVoci(tutte) {
  if (!Array.isArray(tutte)) throw new Error('le voci FAQ devono essere un array');
  const nomi = new Set();
  const numeri = new Set();
  for (const v of tutte) {
    validaVoce(v);
    if (nomi.has(v.nome)) throw new Error(`nome ripetuto: ${v.nome}`);
    if (numeri.has(v.n)) throw new Error(`n ripetuto: ${v.n}`);
    nomi.add(v.nome);
    numeri.add(v.n);
  }
}

function renderPasso(passo, i) {
  const nota = passo.nota ? `\n          <p class="nota">${escapeHtml(passo.nota)}</p>` : '';
  const shot = pieno(passo.img)
    ? `\n          <div class="shot"><img src="/faq/img/${escapeHtml(passo.img)}" width="${IMG_WIDTH}" height="${IMG_HEIGHT}" alt="${escapeHtml(passo.alt)}"></div>`
    : '';
  return `        <li class="step">
          <span class="n">${i + 1}</span>
          <p class="testo">${escapeHtml(passo.testo)}</p>${nota}${shot}
        </li>`;
}

/**
 * HTML completo di `/faq/<nome>/`.
 * @param {Voce} voce
 * @param {Voce[]} tutte tutte le voci, per i link alla domanda prima e dopo
 */
export function renderPagina(voce, tutte) {
  validaVoci(tutte);
  validaVoce(voce);
  const gruppo = etichettaGruppo(voce.gruppo);
  const domanda = senzaVirgolette(voce.domanda);
  const ordinate = perNumero(tutte);
  const i = ordinate.findIndex((v) => v.nome === voce.nome);
  const prima = i > 0 ? ordinate[i - 1] : null;
  const dopo = i >= 0 && i < ordinate.length - 1 ? ordinate[i + 1] : null;
  const vicina = (v, etichetta) =>
    v ? `\n        <a href="${pathFaq(v.nome)}">${etichetta}: «${escapeHtml(senzaVirgolette(v.domanda))}»</a>` : '';
  // Nessuno screen nella voce: i passi restano in colonna anche su schermo largo.
  const conScreen = voce.passi.map((p, k) => haScreen(p, k, voce.nome)).some(Boolean);
  const classeSteps = conScreen ? 'steps' : 'steps steps--testo';

  return `${head({ title: domanda, description: voce.description, url: urlFaq(voce.nome) })}
  <main class="faq pagina">
    <div class="col">
    <section class="sec">
      <div class="intro">
        <p class="kicker">${gruppo} · ${voce.n}</p>
        <h1>«${escapeHtml(domanda)}»</h1>
        <p class="big">${escapeHtml(voce.risposta)}</p>
      </div>
      <ol class="${classeSteps}">
${voce.passi.map(renderPasso).join('\n')}
      </ol>
    </section>

    <section class="sec">
      <h2>Non hai ancora l'app?</h2>
      <p class="big soft">InComune è gratis, per iPhone e Android.</p>
      <div class="stores">
${STORE_BUTTONS}
      </div>
      <p class="big soft">Dal telefono puoi anche aprire <a href="/scarica/">incomune.app/scarica</a>: riconosce da solo quale store ti serve.</p>
    </section>

    <nav class="sec more" aria-label="Altre domande">
      <a href="/faq/">← Tutte le domande</a>
      <a href="/supporto/">Serve altro? Scrivici</a>${vicina(prima, 'Prima')}${vicina(dopo, 'Dopo')}
    </nav>
    </div>
  </main>
${FOOTER}`;
}

// ----- Indice ---------------------------------------------------------------

/**
 * HTML completo di `/faq/`.
 * @param {Voce[]} tutte
 */
export function renderIndice(tutte) {
  validaVoci(tutte);
  const ordinate = perNumero(tutte);
  const gruppi = Object.entries(GRUPPI)
    .map(([chiave, etichetta]) => {
      const voci = ordinate.filter((v) => v.gruppo === chiave);
      if (voci.length === 0) return '';
      const righe = voci
        .map(
          (v) =>
            `        <li><a href="${pathFaq(v.nome)}"><span class="num">${v.n}</span><span>«${escapeHtml(senzaVirgolette(v.domanda))}»</span></a></li>`,
        )
        .join('\n');
      return `
    <section class="sec">
      <h2>${etichetta}</h2>
      <ul class="lista">
${righe}
      </ul>
    </section>
`;
    })
    .join('');

  return `${head({
    title: 'Domande frequenti',
    description: "Le domande più comuni su InComune, l'app di Novoli, con la risposta passo per passo.",
    url: urlFaq(),
  })}
  <main class="faq indice">
    <div class="col">
    <section class="sec">
      <p class="kicker">InComune</p>
      <h1>Domande frequenti</h1>
      <p class="big">Tocca una domanda: la risposta è passo per passo, con le schermate dell'app.</p>
    </section>
${gruppi}
    <section class="sec">
      <p class="big">Account, password o altro? Vai al <a href="/supporto/">supporto</a>.</p>
      <p class="big soft">Non hai ancora l'app? <a href="/scarica/">Scaricala, è gratis</a>.</p>
    </section>
    </div>
  </main>
${FOOTER}`;
}

// ----- Sitemap --------------------------------------------------------------

const escXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Aggiunge in fondo a `sitemap.xml` le `<url>` che mancano, una per riga come
 * quelle che ci sono. Idempotente; il resto del file resta identico.
 * @param {string} xml
 * @param {string[]} urls
 * @param {string} [lastmod] `YYYY-MM-DD`, scritto solo sulle URL aggiunte ora
 */
export function aggiornaSitemap(xml, urls, lastmod) {
  if (lastmod !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
    throw new Error(`lastmod non valido: ${JSON.stringify(lastmod)}`);
  }
  const fine = xml.lastIndexOf('</urlset>');
  if (fine < 0) throw new Error('sitemap senza </urlset>');
  const eol = xml.includes('\r\n') ? '\r\n' : '\n';
  const rientro = (xml.match(/^([ \t]*)<url>/m) ?? [null, '  '])[1];
  const mod = lastmod ? `<lastmod>${lastmod}</lastmod>` : '';

  const nuove = [];
  for (const u of urls) {
    const loc = `<loc>${escXml(u)}</loc>`;
    if (xml.includes(loc) || nuove.some((r) => r.includes(loc))) continue;
    nuove.push(`${rientro}<url>${loc}${mod}</url>${eol}`);
  }
  if (nuove.length === 0) return xml;

  const inizioRiga = xml.lastIndexOf('\n', fine - 1) + 1;
  const primaDellaChiusura = xml.slice(inizioRiga, fine);
  // `</urlset>` sulla sua riga: le nuove righe vanno prima. Altrimenti (stessa
  // riga di altro) si va a capo prima di inserirle.
  if (/^[ \t]*$/.test(primaDellaChiusura)) {
    return xml.slice(0, inizioRiga) + nuove.join('') + xml.slice(inizioRiga);
  }
  return xml.slice(0, fine) + eol + nuove.join('') + xml.slice(fine);
}

// ----- Piè di pagina delle altre pagine -------------------------------------

const COLONNA_APP_RE = /<div class="site-footer__col">\s*<h4>App<\/h4>[\s\S]*?<\/div>/;
const SUPPORTO_RE = /([ \t]*)<a href="\/supporto\/">Supporto<\/a>(\r?\n)/;

/**
 * Inserisce «Domande frequenti» subito dopo «Supporto» nella colonna App del
 * piè di pagina. Se il link c'e' gia' o la colonna manca, `html` torna invariato.
 * @param {string} html
 */
export function aggiungiLinkFooter(html) {
  const col = COLONNA_APP_RE.exec(html);
  if (!col || col[0].includes('href="/faq/"')) return html;
  const sup = SUPPORTO_RE.exec(col[0]);
  if (!sup) return html;
  const dove = col.index + sup.index + sup[0].length;
  return html.slice(0, dove) + sup[1] + FOOTER_LINK + sup[2] + html.slice(dove);
}

// ----- Link alle FAQ in supporto/ -------------------------------------------

export const SUPPORTO_LI = {
  it: `<li><a href="/faq/">Domande frequenti sull'uso dell'app</a></li>`,
  en: '<li><a href="/faq/">Frequently asked questions (in Italian)</a></li>',
};

/**
 * Mette il link alle FAQ in cima alla lista «Risorse utili» (parte italiana) e
 * «Useful resources» (parte inglese) di `supporto/index.html`, con lo stesso
 * rientro e a capo degli altri `<li>`. Una lista che ha gia' un link a `/faq/`
 * resta com'e'. Se una delle due liste non si trova, lancia un errore (la
 * pagina e' cambiata: meglio fermarsi che scrivere nel posto sbagliato).
 * @param {string} html
 */
export function aggiungiLinkSupporto(html) {
  let out = html;
  for (const [h2, li] of [
    ['Risorse utili', SUPPORTO_LI.it],
    ['Useful resources', SUPPORTO_LI.en],
  ]) {
    const m = new RegExp(`<h2>${h2}</h2>\\s*<ul>(\\r?\\n)([ \\t]*)<li>`).exec(out);
    if (!m) throw new Error(`supporto: lista «${h2}» non trovata`);
    const fine = out.indexOf('</ul>', m.index);
    if (out.slice(m.index, fine).includes('href="/faq/"')) continue;
    const dove = m.index + m[0].length - '<li>'.length;
    out = out.slice(0, dove) + li + m[1] + m[2] + out.slice(dove);
  }
  return out;
}
