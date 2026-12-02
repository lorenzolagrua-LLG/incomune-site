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
      // 2 dic: si fa scaricare l'app a chi non ce l'ha e si spiega la registrazione facendo seguire l'app in diretta.
      // Niente video: a sinistra il QR, i passi si accendono col clic mentre si mostra il telefono vero.
      // Testi dei pulsanti come nell'app: landing «Crea il tuo account», poi Google / Apple / «Registrati con l'email».
      id: 'registrazione',
      tipo: 'registrazione',
      etichetta: 'Scarica e registrati',
      domanda: '«Come si comincia?»',
      video: null,
      qr: 'https://incomune.app/scarica/',
      qrTesto: 'incomune.app/scarica',
      nota: 'Gratis per iPhone e Android',
      passi: [
        { testo: 'Inquadra il QR e scarica l’app', segnaposto: 'Dal vivo: si inquadra il QR, si apre la pagina per scaricare l’app da App Store o Google Play.', fine: null },
        { testo: 'Aprila e tocca «Crea il tuo account»', segnaposto: 'Dal vivo: la prima schermata dell’app e il pulsante Crea il tuo account.', fine: null },
        { testo: 'Continua con Google, Apple o la tua email', segnaposto: 'Dal vivo: i pulsanti Continua con Google, Apple e Registrati con l’email.', fine: null },
        // 2 dic, Lorenzo: con l'email arriva una mail di conferma, si tocca il pulsante e poi si accede con la password
        // scelta (nell'app: «Email confermata!» e «Vai al login», app/email-confirmed.tsx)
        { testo: 'Con l’email: conferma dal pulsante nella mail, poi accedi con la tua password', segnaposto: 'Dal vivo: il messaggio Controlla la tua email, il pulsante di conferma nella mail, Email confermata e Vai al login.', fine: null },
      ],
    },
    {
      id: 'eventi',
      tipo: 'sezione',
      etichetta: 'Eventi e iscrizioni',
      domanda: '«Cosa c’è da fare stasera?»',
      video: 'video/eventi.mp4',
      passi: [
        { testo: 'Trovi l’evento nel feed', segnaposto: 'Il feed scorre fino all’evento di prova con la sua locandina; si apre e si scorre per vedere tutti i pulsanti.', fine: 13.42 },
        { testo: 'Ti iscrivi con un tocco', segnaposto: 'Tocco su Iscriviti, conferma, iscrizione fatta.', fine: 15.42 },
        { testo: 'Il tuo biglietto con QR code', segnaposto: 'Si apre il biglietto col QR code da mostrare all’ingresso.', fine: 21.33 },
        { testo: 'Prenotazione a teatro', segnaposto: 'Lo stesso evento, al Teatro: la piantina con metà della platea occupata, scelta di un posto libero e iscrizione.', fine: 52.1 },
      ],
    },
    {
      id: 'attivita',
      tipo: 'sezione',
      etichetta: 'Attività',
      domanda: '«A che ora chiude la macelleria?»',
      video: 'video/attivita.mp4',
      passi: [
        { testo: 'La scheda dell’attività', segnaposto: 'La scheda di un’attività di prova: orari, indirizzo, telefono, badge come Wi-Fi e pagamento con carta.', fine: 5.91 },
        { testo: 'Prenoti il tuo appuntamento', segnaposto: 'Scelta del servizio, del giorno e di un orario libero, prenotazione inviata.', fine: 20.67 },
        { testo: 'Fai una domanda direttamente all’attività!', segnaposto: 'Le richieste: si scrive una domanda all’attività e la si invia.', fine: 39.3 },
      ],
    },
    {
      id: 'associazioni',
      tipo: 'sezione',
      etichetta: 'Associazioni',
      domanda: '«Come mi posso tesserare?»',
      video: 'video/associazioni.mp4',
      passi: [
        { testo: 'La scheda dell’associazione', segnaposto: 'La scheda di un’associazione di prova: chi sono, contatti, prossimi eventi.', fine: 5.06 },
        { testo: 'Come tesserarsi e chi contattare', segnaposto: 'Si scorre la descrizione fino alle informazioni sul tesseramento.', fine: 11.9 },
      ],
    },
    {
      id: 'comune',
      tipo: 'sezione',
      etichetta: 'Il Comune',
      domanda: '«Che giorno passa la plastica?»',
      video: 'video/comune.mp4',
      passi: [
        { testo: 'La raccolta differenziata', domanda: '«Che giorno passa la plastica?»', segnaposto: 'La pagina della raccolta differenziata con i giorni di conferimento.', fine: 14.24 },
        // Tributi e non anagrafe: nella ripresa si apre l'Ufficio tributi (scelta di Lorenzo al montaggio, 29 nov)
        { testo: 'Gli uffici del Comune, orari e contatti', domanda: '«A che ora chiude l’Ufficio tributi?»', segnaposto: 'L’elenco degli uffici comunali, poi l’Ufficio tributi con i suoi orari.', fine: 21.7 },
      ],
    },
    {
      id: 'chiese',
      tipo: 'sezione',
      etichetta: 'Chiese e cimitero',
      domanda: '«Sono cambiati gli orari delle messe?»',
      video: 'video/chiese.mp4',
      passi: [
        { testo: 'Gli orari delle messe', segnaposto: 'La scheda di una chiesa di Novoli con gli orari delle messe.', fine: 10.64 },
        { testo: 'Gli orari del cimitero', segnaposto: 'La scheda del Cimitero Comunale: aperto o chiuso adesso, orari di apertura.', fine: 19.13 },
      ],
    },
    {
      id: 'preferiti',
      tipo: 'sezione',
      etichetta: 'Preferiti e notifiche',
      domanda: '«Non voglio perdermi niente»',
      video: 'video/preferiti.mp4',
      passi: [
        { testo: 'Salvi la scheda nei preferiti', segnaposto: 'Tocco su Salva nei preferiti in una scheda.', fine: 5.56 },
        {
          testo: 'Ti arriva la notifica',
          segnaposto: 'Arriva la notifica di un nuovo evento della scheda salvata.',
          fine: 7.17,
          // Formato reale (DB, notifiche di nuovo evento; testo da app/admin/create-event.tsx:2073), sull'evento
          // di prova delle riprese: la stessa notifica, inserita solo per l'account di ripresa, sta nell'elenco del passo 3.
          banner: { titolo: 'Nuovo evento', testo: '"Serata InComune" da Associazione InComune.' },
        },
        { testo: 'La ritrovi nelle notifiche', segnaposto: 'L’elenco delle notifiche e, da lì, l’evento.', fine: 14.03 },
      ],
    },
    {
      id: 'gestori',
      tipo: 'sezione',
      etichetta: 'Per chi gestisce',
      domanda: '«Ho un’attività: come mi trovano?»',
      video: 'video/gestori.mp4',
      passi: [
        { testo: 'Cerchi la tua scheda e la rivendichi', segnaposto: 'Ricerca della propria attività e richiesta di gestione inviata al team di InComune.', fine: 17.33 },
        { testo: 'Pubblichi eventi e post', segnaposto: 'Dalla gestione della scheda si crea un nuovo evento: titolo, data, locandina, pubblica.', fine: 43.83 },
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
