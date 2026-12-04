/* Navigazione a passi della presentazione: logica pura, senza DOM. */
(function () {
  function posizioni(deck) {
    var out = [];
    for (var s = 0; s < deck.length; s++) {
      for (var p = 0; p < deck[s].passi.length; p++) out.push({ s: s, p: p });
    }
    return out;
  }

  function indice(deck, pos) {
    var lista = posizioni(deck);
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].s === pos.s && lista[i].p === pos.p) return i;
    }
    return -1;
  }

  // allInizio: il video è fermo all'inizio del passo (apertura del deck o link diretto):
  // il primo avanti riproduce quel passo invece di saltarlo.
  function avanti(deck, pos, allInizio) {
    if (allInizio && intervallo(deck, pos)) return { pos: { s: pos.s, p: pos.p }, azione: 'riproduci' };
    var lista = posizioni(deck);
    var i = indice(deck, pos);
    if (i < 0 || i >= lista.length - 1) return { pos: { s: pos.s, p: pos.p }, azione: 'nessuna' };
    return { pos: lista[i + 1], azione: 'riproduci' };
  }

  function indietro(deck, pos) {
    var lista = posizioni(deck);
    var i = indice(deck, pos);
    if (i <= 0) return { pos: { s: pos.s, p: pos.p }, azione: 'nessuna' };
    return { pos: lista[i - 1], azione: 'fermo' };
  }

  function intervallo(deck, pos) {
    var slide = deck[pos.s];
    if (!slide || !slide.video) return null;
    var da = pos.p > 0 ? slide.passi[pos.p - 1].fine : 0;
    return { da: da, a: slide.passi[pos.p].fine };
  }

  function daHash(deck, hash) {
    var m = /^#s=(\d+)&p=(\d+)$/.exec(hash || '');
    if (!m) return { s: 0, p: 0 };
    var s = Number(m[1]);
    var p = Number(m[2]);
    if (!deck[s] || !deck[s].passi[p]) return { s: 0, p: 0 };
    return { s: s, p: p };
  }

  function aHash(pos) {
    return '#s=' + pos.s + '&p=' + pos.p;
  }

  // Modalità automatica (?loop=1, per il rinfresco del 4 dic): il passo dopo, e dall'ultimo si ricomincia dal primo.
  function prossimoLoop(deck, pos) {
    var r = avanti(deck, pos, false);
    return r.azione === 'nessuna' ? { s: 0, p: 0 } : r.pos;
  }

  // Quanto resta acceso un passo nel loop, in millisecondi. Coi video: la pausa sulla schermata ferma dopo la fine
  // del passo (la durata del video la decide il video). Senza video: il tempo per leggere.
  var ATTESE_LOOP = { dopoVideo: 2500, apertura: 7000, registrazione: 5000, ultimoRegistrazione: 8000, chiusura: 15000, altro: 6000 };

  function attesaLoop(deck, pos) {
    var slide = deck[pos.s];
    if (intervallo(deck, pos)) return ATTESE_LOOP.dopoVideo;
    if (slide.tipo === 'registrazione') {
      return pos.p === slide.passi.length - 1 ? ATTESE_LOOP.ultimoRegistrazione : ATTESE_LOOP.registrazione;
    }
    if (slide.tipo === 'apertura' || slide.tipo === 'chiusura') return ATTESE_LOOP[slide.tipo];
    return ATTESE_LOOP.altro;
  }

  var Motore = {
    posizioni: posizioni,
    avanti: avanti,
    indietro: indietro,
    intervallo: intervallo,
    daHash: daHash,
    aHash: aHash,
    prossimoLoop: prossimoLoop,
    attesaLoop: attesaLoop,
    ATTESE_LOOP: ATTESE_LOOP,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Motore;
  else window.Motore = Motore;
})();
