/* Testi della presentazione del 4 dicembre. Fonte: DESIGN-presentazione.md, tabella «Scaletta».
   `segnaposto` = cosa mostrerà il video in quel passo (lo vede chi guarda la bozza).
   `fine` = secondo del video in cui il passo finisce: null finché non ci sono i video (Fase 2). */
(function () {
  var DECK = [
    {
      id: 'apertura',
      tipo: 'apertura',
      etichetta: 'InComune',
      domanda: '«Da oggi Novoli sta tutta qui»',
      video: null,
      passi: [
        { testo: 'Eventi, attività, associazioni e Comune in un’app sola', segnaposto: 'La home dell’app che scorre: eventi in arrivo, attività, associazioni, Comune.', fine: null },
      ],
    },
    {
      id: 'eventi',
      tipo: 'sezione',
      etichetta: 'Eventi e iscrizioni',
      domanda: '«Cosa c’è da fare stasera?»',
      video: null,
      passi: [
        { testo: 'Trovi l’evento nel feed', segnaposto: 'Il feed degli eventi scorre fino a un evento di Illuminiamo il Natale, che si apre.', fine: null },
        { testo: 'Ti iscrivi con un tocco', segnaposto: 'Tocco su Iscriviti, conferma, iscrizione fatta.', fine: null },
        { testo: 'Il biglietto col QR, anche nel Wallet', segnaposto: 'Si apre il biglietto col QR da mostrare all’ingresso e si aggiunge al Wallet.', fine: null },
        { testo: 'A teatro scegli il posto', segnaposto: 'Evento al Teatro: la piantina della sala, tocco su un posto libero, posto confermato.', fine: null },
      ],
    },
    {
      id: 'attivita',
      tipo: 'sezione',
      etichetta: 'Attività',
      domanda: '«Mi serve un appuntamento»',
      video: null,
      passi: [
        { testo: 'Apri l’attività: orari e servizi', segnaposto: 'La scheda di un’attività: aperta o chiusa adesso, orari, servizi.', fine: null },
        { testo: 'Prenoti uno spazio libero', segnaposto: 'Scelta del servizio, del giorno e di un orario libero, prenotazione inviata.', fine: null },
        { testo: 'Fai una domanda nelle richieste', segnaposto: 'Le richieste: domande frequenti del titolare e modulo per chiedere informazioni.', fine: null },
      ],
    },
    {
      id: 'associazioni',
      tipo: 'sezione',
      etichetta: 'Associazioni',
      domanda: '«Come mi iscrivo all’associazione?»',
      video: null,
      passi: [
        { testo: 'Apri l’associazione', segnaposto: 'La scheda di un’associazione: chi sono, cosa fanno, i prossimi eventi.', fine: null },
        { testo: 'Come tesserarsi e chi contattare', segnaposto: 'La descrizione con le informazioni sul tesseramento e i contatti.', fine: null },
      ],
    },
    {
      id: 'comune',
      tipo: 'sezione',
      etichetta: 'Il Comune',
      domanda: '«Che giorno passa l’umido?»',
      video: null,
      passi: [
        { testo: 'La raccolta differenziata', segnaposto: 'La pagina della raccolta differenziata con i giorni di conferimento.', fine: null },
        { testo: 'Gli uffici del Comune, orari e contatti', segnaposto: 'L’elenco degli uffici comunali, con orari di apertura e contatti.', fine: null },
      ],
    },
    {
      id: 'preferiti',
      tipo: 'sezione',
      etichetta: 'Preferiti e notifiche',
      domanda: '«Non voglio perdermi niente»',
      video: null,
      passi: [
        { testo: 'Salvi la scheda nei preferiti', segnaposto: 'Tocco su Salva nei preferiti in una scheda.', fine: null },
        {
          testo: 'Ti arriva la notifica',
          segnaposto: 'Arriva la notifica di un nuovo evento della scheda salvata.',
          fine: null,
          // Formato reale (DB, notifiche di nuovo evento; testo da app/admin/create-event.tsx:2073).
          banner: { titolo: 'Nuovo evento', testo: '"Inaugurazione “Albero di Natale all’uncinetto”" da Comune di Novoli.' },
        },
        { testo: 'La ritrovi nelle notifiche', segnaposto: 'L’elenco delle notifiche e, da lì, l’evento.', fine: null },
      ],
    },
    {
      id: 'gestori',
      tipo: 'sezione',
      etichetta: 'Per chi gestisce',
      domanda: '«Ho un’attività: come mi trovano?»',
      video: null,
      passi: [
        { testo: 'Cerchi la tua scheda e la rivendichi', segnaposto: 'Ricerca della propria attività e richiesta di gestione inviata al team di InComune.', fine: null },
        { testo: 'Pubblichi eventi e post', segnaposto: 'Dalla gestione della scheda si crea un evento o un post, che arriva a chi la segue.', fine: null },
      ],
    },
    {
      id: 'chiusura',
      tipo: 'chiusura',
      etichetta: 'Scaricala',
      domanda: '«È gratis. Scaricatela adesso»',
      video: null,
      qr: 'https://incomune.app/scarica/',
      qrTesto: 'incomune.app/scarica',
      nota: 'Su iPhone e Android. Siamo qui per aiutarvi.',
      passi: [
        { testo: 'Inquadra il QR', segnaposto: 'QR verso https://incomune.app/scarica/', fine: null },
      ],
    },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = DECK;
  else window.DECK = DECK;
})();
