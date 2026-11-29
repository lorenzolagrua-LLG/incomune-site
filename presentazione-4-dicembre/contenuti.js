/* Testi della presentazione del 4 dicembre. Fonte: DESIGN-presentazione.md, tabella «Scaletta»,
   rivista con Lorenzo il 29 nov sera (slide chiese e cimitero aggiunta, nuove domande).
   `segnaposto` = cosa mostrerà il video in quel passo (lo vede chi guarda la bozza).
   `domanda` in un passo = la domanda cambia quando si accende quel passo.
   `schermo: 'logo'` = il telefono mostra solo il logo, fermo (niente video).
   `fine` = secondo del video in cui il passo finisce, crescente nella slide. Video e fine escono da
   strumenti/monta.cjs (strumenti/fine-video.json), montaggio del 29 nov: ogni fine cade 0,2 s prima della
   chiusura del passo, dentro la schermata ferma finale. La copia sul sito li azzera (niente video online). */
(function () {
  var DECK = [
    {
      id: 'apertura',
      tipo: 'apertura',
      etichetta: 'InComune',
      domanda: '«La comunità di Novoli, in un’unica app»',
      video: null,
      schermo: 'logo',
      passi: [
        { testo: 'Eventi, attività, associazioni e Comune in un unico posto', segnaposto: 'Il logo di InComune, fermo.', fine: null },
      ],
    },
    {
      id: 'eventi',
      tipo: 'sezione',
      etichetta: 'Eventi e iscrizioni',
      domanda: '«Cosa c’è da fare stasera?»',
      video: null,
      passi: [
        { testo: 'Trovi l’evento nel feed', segnaposto: 'Il feed scorre fino all’evento di prova con la sua locandina; si apre e si scorre per vedere tutti i pulsanti.', fine: null },
        { testo: 'Ti iscrivi con un tocco', segnaposto: 'Tocco su Iscriviti, conferma, iscrizione fatta.', fine: null },
        { testo: 'Il tuo biglietto con QR code', segnaposto: 'Si apre il biglietto col QR code da mostrare all’ingresso.', fine: null },
        { testo: 'Prenotazione a teatro', segnaposto: 'Lo stesso evento, al Teatro: la piantina con metà della platea occupata, scelta di un posto libero e iscrizione.', fine: null },
      ],
    },
    {
      id: 'attivita',
      tipo: 'sezione',
      etichetta: 'Attività',
      domanda: '«A che ora chiude la macelleria?»',
      video: null,
      passi: [
        { testo: 'La scheda dell’attività', segnaposto: 'La scheda di un’attività di prova: orari, indirizzo, telefono, badge come Wi-Fi e pagamento con carta.', fine: null },
        { testo: 'Prenoti il tuo appuntamento', segnaposto: 'Scelta del servizio, del giorno e di un orario libero, prenotazione inviata.', fine: null },
        { testo: 'Fai una domanda direttamente all’attività!', segnaposto: 'Le richieste: si scrive una domanda all’attività e la si invia.', fine: null },
      ],
    },
    {
      id: 'associazioni',
      tipo: 'sezione',
      etichetta: 'Associazioni',
      domanda: '«Come mi posso tesserare?»',
      video: null,
      passi: [
        { testo: 'La scheda dell’associazione', segnaposto: 'La scheda di un’associazione di prova: chi sono, contatti, prossimi eventi.', fine: null },
        { testo: 'Come tesserarsi e chi contattare', segnaposto: 'Si scorre la descrizione fino alle informazioni sul tesseramento.', fine: null },
      ],
    },
    {
      id: 'comune',
      tipo: 'sezione',
      etichetta: 'Il Comune',
      domanda: '«Che giorno passa la plastica?»',
      video: null,
      passi: [
        { testo: 'La raccolta differenziata', domanda: '«Che giorno passa la plastica?»', segnaposto: 'La pagina della raccolta differenziata con i giorni di conferimento.', fine: null },
        // Tributi e non anagrafe: nella ripresa si apre l'Ufficio tributi (scelta di Lorenzo al montaggio, 29 nov)
        { testo: 'Gli uffici del Comune, orari e contatti', domanda: '«A che ora chiude l’Ufficio tributi?»', segnaposto: 'L’elenco degli uffici comunali, poi l’Ufficio tributi con i suoi orari.', fine: null },
      ],
    },
    {
      id: 'chiese',
      tipo: 'sezione',
      etichetta: 'Chiese e cimitero',
      domanda: '«Sono cambiati gli orari delle messe?»',
      video: null,
      passi: [
        { testo: 'Gli orari delle messe', segnaposto: 'La scheda di una chiesa di Novoli con gli orari delle messe.', fine: null },
        { testo: 'Gli orari del cimitero', segnaposto: 'La scheda del Cimitero Comunale: aperto o chiuso adesso, orari di apertura.', fine: null },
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
          // Formato reale (DB, notifiche di nuovo evento; testo da app/admin/create-event.tsx:2073), sull'evento
          // di prova delle riprese: la stessa notifica, inserita solo per l'account di ripresa, sta nell'elenco del passo 3.
          banner: { titolo: 'Nuovo evento', testo: '"Serata InComune" da Associazione InComune.' },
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
        { testo: 'Pubblichi eventi e post', segnaposto: 'Dalla gestione della scheda si crea un nuovo evento: titolo, data, locandina, pubblica.', fine: null },
      ],
    },
    {
      id: 'chiusura',
      tipo: 'chiusura',
      etichetta: 'Scaricala',
      domanda: '«InComune è completamente gratuita. Scaricala adesso!»',
      video: null,
      qr: 'https://incomune.app/scarica/',
      qrTesto: 'incomune.app/scarica',
      nota: 'Grazie per l’attenzione! Siamo qui per rispondere a qualsiasi curiosità o dubbio!',
      passi: [
        { testo: 'Inquadra il QR', segnaposto: 'QR verso https://incomune.app/scarica/', fine: null },
      ],
    },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = DECK;
  else window.DECK = DECK;
})();
