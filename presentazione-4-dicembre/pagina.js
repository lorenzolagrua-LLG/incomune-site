/* Disegna le slide da window.DECK e le fa avanzare con window.Motore. */
(function () {
  var DECK = window.DECK;
  var M = window.Motore;
  var palco = document.getElementById('palco');
  var prova = document.getElementById('prova');
  var inProva = /[?&]prova=1\b/.test(location.search);

  var pos = M.daHash(DECK, location.hash);
  var slideMostrata = -1;
  var video = null;
  var gettone = 0; // annulla l'attesa di fine passo quando arriva un nuovo comando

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
    if (slide.video) {
      video = el('video');
      video.src = slide.video;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      c.appendChild(video);
    } else {
      video = null;
      var sp = el('div', 'segnaposto');
      sp.appendChild(el('div', 'etichetta-sp', 'Qui il video'));
      sp.appendChild(img('logo.svg', 'logo-sp'));
      sp.appendChild(el('div', 'testo-sp'));
      sp.appendChild(el('div', 'passo-sp'));
      c.appendChild(sp);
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

  function disegnaSlide(i) {
    var slide = DECK[i];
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
    } else {
      nodo.appendChild(telefono(slide));
      var col = el('div', 'colonna');
      if (slide.tipo === 'apertura') {
        nodo.appendChild(img('logo.svg', 'marchio-grande'));
        col.appendChild(el('h1', 'domanda serif', slide.domanda));
        col.appendChild(el('p', 'sottotitolo', slide.passi[0].testo));
      } else {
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
        nodo.appendChild(img('logo.svg', 'marchio'));
      }
      nodo.appendChild(col);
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

  function riproduci(int) {
    if (!video || !int) return;
    var mio = ++gettone;
    var v = video; // la slide può cambiare mentre si aspetta: si lavora sempre su questo elemento
    v.currentTime = int.da;
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
    var controlla = function () {
      if (mio !== gettone) return;
      if (v.currentTime >= int.a || v.ended) {
        v.pause();
        v.currentTime = int.a;
        return;
      }
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(controlla);
      else setTimeout(controlla, 30);
    };
    controlla();
  }

  function vai(nuova, azione) {
    pos = nuova;
    gettone++; // ogni comando annulla l'attesa di fine passo del precedente, anche cambiando slide
    if (pos.s !== slideMostrata) disegnaSlide(pos.s);
    aggiornaPasso();
    var int = M.intervallo(DECK, pos);
    if (!int) return;
    if (azione === 'riproduci') riproduci(int);
    else fermaA(int.a);
  }

  function adatta() {
    var k = Math.min(innerWidth / 1920, innerHeight / 1080);
    var x = (innerWidth - 1920 * k) / 2;
    var y = (innerHeight - 1080 * k) / 2;
    palco.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')';
  }

  document.addEventListener('keydown', function (e) {
    var r = null;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') r = M.avanti(DECK, pos);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') r = M.indietro(DECK, pos);
    else if (e.key === 'f' || e.key === 'F') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
      return;
    }
    if (!r) return;
    e.preventDefault();
    if (r.azione !== 'nessuna') vai(r.pos, r.azione);
  });

  document.addEventListener('click', function () {
    var r = M.avanti(DECK, pos);
    if (r.azione !== 'nessuna') vai(r.pos, r.azione);
  });

  window.addEventListener('hashchange', function () {
    var h = M.daHash(DECK, location.hash);
    if (h.s !== pos.s || h.p !== pos.p) vai(h, 'fermo');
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
  vai(pos, 'fermo');
})();
