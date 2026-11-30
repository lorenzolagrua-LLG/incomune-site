// node --test scripts/faq-contenuti.test.mjs
// Testi delle 15 domande frequenti (fonte unica di pagine e fogli): forma dei
// dati, ordine e nomi fissi, immagini presenti in faq/img/, regole di copy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { erroriTesto } from './faq-core.mjs';
import { COPERTINA, FAQ } from './faq-contenuti.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

const NOMI = [
  'raccolta-differenziata',
  'uffici-comune',
  'orari-cimitero',
  'orari-messe',
  'eventi-e-iscrizioni',
  'posti-teatro',
  'prenotare',
  'domande-alle-attivita',
  'preferiti-e-notifiche',
  'novita-delle-attivita',
  'segnala-evento',
  'segnala-scheda',
  'rivendica-scheda',
  'pubblica-post-ed-eventi',
  'attiva-prenotazioni',
];

test('FAQ: 15 voci, n da 1 a 15 in ordine', () => {
  assert.equal(FAQ.length, 15);
  assert.deepEqual(
    FAQ.map((v) => v.n),
    Array.from({ length: 15 }, (_, i) => i + 1),
  );
});

test('FAQ: nomi fissi, nell\'ordine dato', () => {
  assert.deepEqual(
    FAQ.map((v) => v.nome),
    NOMI,
  );
});

test('FAQ: gruppi, 1-12 per tutti e 13-15 per chi gestisce', () => {
  for (const v of FAQ) {
    assert.equal(v.gruppo, v.n <= 12 ? 'tutti' : 'gestori', `voce ${v.n}`);
  }
});

test('FAQ: domande tra «»', () => {
  for (const v of FAQ) {
    assert.match(v.domanda, /^«[^«»]+»$/, `voce ${v.n}: ${v.domanda}`);
  }
});

test('FAQ: risposta e description non vuote, description al massimo 160 caratteri', () => {
  for (const v of FAQ) {
    assert.ok(typeof v.risposta === 'string' && v.risposta.trim().length > 0, `voce ${v.n}: risposta vuota`);
    assert.ok(typeof v.description === 'string' && v.description.trim().length > 0, `voce ${v.n}: description vuota`);
    assert.ok(v.description.length <= 160, `voce ${v.n}: description di ${v.description.length} caratteri`);
  }
});

const pieno = (s) => typeof s === 'string' && s.trim() !== '';
const conImg = (passi) => passi.filter((p) => p.img !== undefined);

test('FAQ: da 1 a 3 passi per voce, ognuno con testo; img e alt insieme o nessuno dei due', () => {
  for (const v of FAQ) {
    assert.ok(Array.isArray(v.passi), `voce ${v.n}: passi mancanti`);
    assert.ok(v.passi.length >= 1 && v.passi.length <= 3, `voce ${v.n}: ${v.passi.length} passi`);
    v.passi.forEach((p, i) => {
      assert.ok(p.testo && p.testo.trim(), `voce ${v.n}: passo ${i + 1} senza testo`);
      const haImg = p.img !== undefined;
      const haAlt = p.alt !== undefined;
      assert.equal(haImg, haAlt, `voce ${v.n} passo ${i + 1}: img e alt vanno insieme`);
      if (haImg) {
        assert.ok(pieno(p.img), `voce ${v.n} passo ${i + 1}: img vuota`);
        assert.ok(pieno(p.alt), `voce ${v.n} passo ${i + 1}: alt vuoto`);
      }
    });
  }
});

test('FAQ: ogni voce ha uno screen per passo oppure nessuno (niente voci a metà)', () => {
  for (const v of FAQ) {
    const conScreen = v.passi.filter((p) => pieno(p.img) && pieno(p.alt)).length;
    assert.ok(conScreen === 0 || conScreen === v.passi.length, `voce ${v.n}: ${conScreen} screen su ${v.passi.length} passi`);
  }
});

// UNICO punto che fissa lo stato attuale degli screen. Quando arrivano gli screen
// di 11 e 12 (procedura nel commento sopra la voce 11 in faq-contenuti.mjs) si
// aggiorna solo questa lista: tutti gli altri test ricavano le attese dai dati.
const SENZA_SCREEN_OGGI = [11, 12];

test(`FAQ: voci senza screen oggi: [${SENZA_SCREEN_OGGI.join(', ')}]`, () => {
  assert.deepEqual(
    FAQ.filter((v) => v.passi.every((p) => p.img === undefined)).map((v) => v.n),
    SENZA_SCREEN_OGGI,
  );
});

test('FAQ: soloWeb solo sul passo 3 della voce 5, il biglietto col QR', () => {
  const soloWeb = FAQ.flatMap((v) =>
    v.passi.flatMap((p, i) => (p.soloWeb !== undefined ? [{ n: v.n, passo: i + 1, valore: p.soloWeb, img: p.img }] : [])),
  );
  assert.deepEqual(soloWeb, [{ n: 5, passo: 3, valore: true, img: 'eventi-e-iscrizioni-3.jpg' }]);
});

test('FAQ: le immagini dei passi sono della voce stessa e non si ripetono', () => {
  const viste = new Set();
  for (const v of FAQ) {
    for (const p of conImg(v.passi)) {
      assert.match(p.img, new RegExp(`^${v.nome}-\\d\\.jpg$`), `voce ${v.n}: ${p.img}`);
      assert.ok(!viste.has(p.img), `immagine ripetuta: ${p.img}`);
      viste.add(p.img);
    }
  }
});

for (const nome of NOMI) {
  test(`FAQ: ogni img di «${nome}» esiste in faq/img/`, () => {
    const v = FAQ.find((x) => x.nome === nome);
    assert.ok(v, `voce ${nome} assente`);
    const mancanti = conImg(v.passi).map((p) => p.img).filter((img) => !existsSync(`${root}faq/img/${img}`));
    assert.deepEqual(mancanti, []);
  });
}

test('FAQ: regole di copy su domanda, risposta, description, testi, note e alt', () => {
  const errori = [];
  for (const v of FAQ) {
    const campi = [
      ['domanda', v.domanda],
      ['risposta', v.risposta],
      ['description', v.description],
      ...v.passi.flatMap((p, i) => [
        [`passo ${i + 1} testo`, p.testo],
        ...(p.nota !== undefined ? [[`passo ${i + 1} nota`, p.nota]] : []),
        ...(p.alt !== undefined ? [[`passo ${i + 1} alt`, p.alt]] : []),
      ]),
    ];
    for (const [campo, testo] of campi) {
      for (const e of erroriTesto(testo)) errori.push(`voce ${v.n} ${campo}: ${e}`);
    }
  }
  assert.deepEqual(errori, []);
});

test('COPERTINA: titolo e invito a scaricare', () => {
  assert.deepEqual(COPERTINA, { titolo: 'Le domande del paese', scarica: "Scarica l'app, è gratis" });
});
