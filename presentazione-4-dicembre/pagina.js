/* Disegna le slide da window.DECK e le fa avanzare con window.Motore. */
(function () {
  var DECK = window.DECK;
  var M = window.Motore;
  var palco = document.getElementById('palco');
  var prova = document.getElementById('prova');
  var inProva = /[?&]prova=1\b/.test(location.search);
  // ?fermo=1 (catture di controllo): all'apertura ferma sulla fine del passo invece che sull'inizio
  var aperturaAllaFine = /[?&]fermo=1\b/.test(location.search);
  // ?loop=1 (rinfresco del 4 dic): la presentazione scorre da sola e ricomincia; clic e frecce non fanno nulla, F sì
  var inLoop = /[?&]loop=1\b/.test(location.search);
  var timerLoop = null;

  var pos = M.daHash(DECK, location.hash);
  var slideMostrata = -1;
  var video = null;
  var gettone = 0; // annulla l'attesa di fine passo quando arriva un nuovo comando
  var allInizio = false; // video fermo all'inizio del passo (apertura o link diretto): il primo avanti lo riproduce

  function el(tag, classe, testo) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (testo != null) e.textContent = testo;
    return e;
  }

  function img(src, classe) {
    var i = el('img', classe);
    i.src = src;
    i.alt = '';
    return i;
  }

  function segnaposto() {
    var sp = el('div', 'segnaposto');
    sp.appendChild(el('div', 'etichetta-sp', 'Qui il video'));
    sp.appendChild(img('logo.svg', 'logo-sp'));
    sp.appendChild(el('div', 'testo-sp'));
    sp.appendChild(el('div', 'passo-sp'));
    return sp;
  }

  function telefono(slide) {
    var t = el('div', 'telefono');
    var s = el('div', 'schermo');
    var barra = el('div', 'barra-stato');
    barra.appendChild(el('span', null, '20:00'));
    barra.appendChild(el('span', 'tacca'));
    var icone = el('span', 'icone');
    [[4, 8], [4, 12], [4, 16], [26, 13]].forEach(function (d) {
      var i = el('i');
      i.style.width = d[0] + 'px';
      i.style.height = d[1] + 'px';
      icone.appendChild(i);
    });
    barra.appendChild(icone);
    s.appendChild(barra);
    var c = el('div', 'contenuto');
    if (slide.schermo === 'logo') {
      // apertura: solo il logo, fermo, per non distrarre da chi parla
      video = null;
      t.classList.add('su-arancio');
      var sl = el('div', 'schermo-logo');
      sl.appendChild(img('logo.svg'));
      c.appendChild(sl);
    } else if (slide.video) {
      var v = el('video');
      video = v;
      v.src = slide.video;
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.disablePictureInPicture = true;
      // video assente o non leggibile: al suo posto il segnaposto del passo, mai un telefono vuoto
      v.addEventListener('error', function () {
        if (!v.getAttribute('src')) return; // svuotato apposta al cambio slide
        console.error('Video non caricato: ' + slide.video);
        if (video === v) video = null;
        if (v.parentNode) v.parentNode.replaceChild(segnaposto(), v);
        aggiornaPasso();
      });
      c.appendChild(v);
    } else {
      video = null;
      c.appendChild(segnaposto());
    }
    var banner = el('div', 'banner');
    var icona = el('div', 'icona');
    icona.appendChild(img('logo.svg'));
    banner.appendChild(icona);
    var corpo = el('div');
    corpo.appendChild(el('div', 'app', 'InComune'));
    corpo.appendChild(el('div', 'titolo'));
    corpo.appendChild(el('div', 'testo'));
    banner.appendChild(corpo);
    c.appendChild(banner);
    s.appendChild(c);
    t.appendChild(s);
    return t;
  }

  // colonna destra delle sezioni e della registrazione: etichetta, domanda, passi che si accendono
  function colonnaPassi(slide) {
    var col = el('div', 'colonna');
    col.appendChild(el('div', 'etichetta', slide.etichetta));
    col.appendChild(el('h1', 'domanda serif', slide.domanda));
    var lista = el('ol', 'passi');
    slide.passi.forEach(function (p, n) {
      var li = el('li', 'passo dafare');
      li.appendChild(el('span', 'pallino', String(n + 1)));
      li.appendChild(el('span', null, p.testo));
      lista.appendChild(li);
    });
    col.appendChild(lista);
    return col;
  }

  function disegnaSlide(i) {
    var slide = DECK[i];
    // il video della slide lasciata smette di caricare e decodificare (si svuota prima di toglierlo)
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    var nodo = el('section', 'slide entra ' + slide.tipo);
    if (slide.tipo === 'chiusura') {
      video = null;
      var sin = el('div', 'sinistra');
      sin.appendChild(el('h1', 'domanda serif', slide.domanda));
      sin.appendChild(el('p', 'nota', slide.nota));
      nodo.appendChild(sin);
      var qr = el('div', 'scheda-qr');
      qr.appendChild(img('qr-scarica.svg'));
      qr.appendChild(el('div', 'indirizzo', slide.qrTesto));
      nodo.appendChild(qr);
      nodo.appendChild(img('logo.svg', 'marchio'));
    } else if (slide.tipo === 'registrazione') {
      // il QR al posto del telefono: il telefono vero ce l'ha in mano chi presenta, i passi si accendono col clic
      video = null;
      var lato = el('div', 'lato-qr');
      var scheda = el('div', 'scheda-qr');
      scheda.appendChild(img('qr-scarica.svg'));
      scheda.appendChild(el('div', 'indirizzo', slide.qrTesto));
      lato.appendChild(scheda);
      lato.appendChild(el('p', 'nota', slide.nota));
      nodo.appendChild(lato);
      nodo.appendChild(colonnaPassi(slide));
      nodo.appendChild(img('logo.svg', 'marchio'));
    } else {
      nodo.appendChild(telefono(slide));
      if (slide.tipo === 'apertura') {
        var col = el('div', 'colonna');
        // il logo grande è nel telefono: niente doppione sopra il titolo
        if (slide.schermo !== 'logo') nodo.appendChild(img('logo.svg', 'marchio-grande'));
        col.appendChild(el('h1', 'domanda serif', slide.domanda));
        col.appendChild(el('p', 'sottotitolo', slide.passi[0].testo));
        nodo.appendChild(col);
      } else {
        nodo.appendChild(img('logo.svg', 'marchio'));
        nodo.appendChild(colonnaPassi(slide));
      }
    }
    palco.innerHTML = '';
    palco.appendChild(nodo);
    // forza il ricalcolo, poi la dissolvenza in entrata
    void nodo.offsetWidth;
    nodo.classList.remove('entra');
    slideMostrata = i;
  }

  function aggiornaPasso() {
    var slide = DECK[pos.s];
    var passo = slide.passi[pos.p];
    palco.querySelectorAll('.passo').forEach(function (li, n) {
      li.className = 'passo ' + (n < pos.p ? 'fatto' : n === pos.p ? 'acceso' : 'dafare');
    });
    // la domanda può cambiare col passo (es. il Comune: plastica, poi anagrafe)
    var h1 = palco.querySelector('.domanda');
    var domanda = passo.domanda || slide.domanda;
    if (h1 && h1.textContent !== domanda) h1.textContent = domanda;
    var testo = palco.querySelector('.testo-sp');
    if (testo) {
      testo.textContent = passo.segnaposto;
      palco.querySelector('.passo-sp').textContent =
        slide.passi.length > 1 ? 'Passo ' + (pos.p + 1) + ' di ' + slide.passi.length : '';
    }
    var banner = palco.querySelector('.banner');
    if (banner) {
      if (passo.banner) {
        banner.querySelector('.titolo').textContent = passo.banner.titolo;
        banner.querySelector('.testo').textContent = passo.banner.testo;
        requestAnimationFrame(function () { banner.classList.add('visibile'); });
      } else {
        banner.classList.remove('visibile');
      }
    }
    if (inProva) prova.textContent = (pos.s + 1) + '.' + (pos.p + 1);
    history.replaceState(null, '', M.aHash(pos));
  }

  function fermaA(secondi) {
    if (!video) return;
    gettone++;
    video.pause();
    try { video.currentTime = secondi; } catch (e) { /* metadati non ancora pronti */ }
  }

  // alTermine (solo nel loop): chiamata quando il passo arriva alla sua fine, se nel frattempo non è arrivato altro
  function riproduci(int, alTermine) {
    if (!video || !int) return;
    var mio = ++gettone;
    var v = video; // la slide può cambiare mentre si aspetta: si lavora sempre su questo elemento
    v.currentTime = int.da;
    var p = v.play();
    if (p && p.catch) p.catch(function (err) {
      // AbortError = un nuovo comando ha interrotto la riproduzione: normale. Il resto si segnala.
      if (!err || err.name !== 'AbortError') console.error('Video non riprodotto: ' + (err && err.message));
    });
    var controlla = function () {
      if (mio !== gettone) return;
      if (v.currentTime >= int.a || v.ended) {
        v.pause();
        v.currentTime = int.a;
        if (alTermine) alTermine();
        return;
      }
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(controlla);
      else setTimeout(controlla, 30);
    };
    controlla();
  }

  function vai(nuova, azione, alTermine) {
    pos = nuova;
    gettone++; // ogni comando annulla l'attesa di fine passo del precedente, anche cambiando slide
    if (pos.s !== slideMostrata) disegnaSlide(pos.s);
    aggiornaPasso();
    var int = M.intervallo(DECK, pos);
    allInizio = azione === 'inizio' && !!int;
    if (!int) return;
    if (azione === 'riproduci') riproduci(int, alTermine);
    else if (azione === 'inizio') fermaA(int.da);
    else fermaA(int.a);
  }

  // Loop: accende il passo, aspetta la fine del suo video (o il tempo per leggere), poi la pausa, poi il passo dopo.
  function passoLoop(nuova) {
    clearTimeout(timerLoop);
    var mio = null;
    var partito = false;
    var prosegui = function () {
      if (partito || mio !== gettone) return;
      partito = true;
      clearTimeout(timerLoop);
      timerLoop = setTimeout(function () {
        if (mio === gettone) passoLoop(M.prossimoLoop(DECK, pos));
      }, M.attesaLoop(DECK, pos));
    };
    vai(nuova, 'riproduci', prosegui);
    mio = gettone; // dopo vai: riproduci prende un gettone suo
    var int = M.intervallo(DECK, pos);
    if (!int || !video) { prosegui(); return; }
    // rete di sicurezza: un video che si blocca o non si carica non ferma il loop
    timerLoop = setTimeout(prosegui, (int.a - int.da) * 1000 + 8000);
  }

  // best effort: lo schermo non si spegne mentre il loop gira (se il browser non lo concede, si va avanti lo stesso)
  function tieniAcceso() {
    if (!navigator.wakeLock || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').catch(function () {});
  }

  function adatta() {
    var k = Math.min(innerWidth / 1920, innerHeight / 1080);
    var x = (innerWidth - 1920 * k) / 2;
    var y = (innerHeight - 1080 * k) / 2;
    palco.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')';
  }

  document.addEventListener('keydown', function (e) {
    // tasto tenuto premuto (o telecomando che ripete) e scorciatoie del browser: ignorati
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    var r = null;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') r = M.avanti(DECK, pos, allInizio);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') r = M.indietro(DECK, pos);
    else if (e.key === 'f' || e.key === 'F') {
      var q = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (q && q.catch) q.catch(function () {});
      return;
    }
    if (!r || inLoop) return;
    e.preventDefault();
    if (r.azione !== 'nessuna') vai(r.pos, r.azione);
  });

  document.addEventListener('click', function () {
    if (inLoop) return;
    var r = M.avanti(DECK, pos, allInizio);
    if (r.azione !== 'nessuna') vai(r.pos, r.azione);
  });

  window.addEventListener('hashchange', function () {
    var h = M.daHash(DECK, location.hash);
    if (h.s === pos.s && h.p === pos.p) return;
    // nel loop un salto col link riparte da lì e il loop continua
    if (inLoop) passoLoop(h);
    else vai(h, 'inizio');
  });

  var timerMouse;
  document.addEventListener('mousemove', function () {
    document.body.classList.remove('mouse-nascosto');
    clearTimeout(timerMouse);
    timerMouse = setTimeout(function () { document.body.classList.add('mouse-nascosto'); }, 1500);
  });

  window.addEventListener('resize', adatta);
  if (inProva) prova.hidden = false;
  adatta();
  if (inLoop) {
    document.body.classList.add('mouse-nascosto');
    tieniAcceso();
    document.addEventListener('visibilitychange', tieniAcceso); // il blocco cade quando la scheda si nasconde
    passoLoop(pos);
  } else {
    vai(pos, aperturaAllaFine ? 'fermo' : 'inizio');
  }
})();
