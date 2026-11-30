// Testi delle 15 domande frequenti di InComune: fonte unica delle pagine
// incomune.app/faq/<nome>/, dell'indice /faq/ e dei fogli A4 del muro di QR.
// Regole: italiano parlato, frasi brevi, niente orari, giorni o numeri che
// cambiano (si dice dove trovarli nell'app); ogni passo descrive solo cio' che
// mostra il suo screen in faq/img/. I nomi sono fissi: stanno nei QR stampati.

/** @type {import('./faq-core.mjs').Voce[]} */
export const FAQ = [
  {
    n: 1,
    gruppo: 'tutti',
    nome: 'raccolta-differenziata',
    domanda: '«Che giorno passa la plastica?»',
    risposta:
      "Apri la scheda del Comune di Novoli dal menu in alto a sinistra. Su «Info utili» c'è la Raccolta differenziata: cosa tirare fuori oggi, la prossima raccolta e tutta la settimana.",
    description:
      'Che giorno passa la plastica a Novoli? Su InComune la raccolta differenziata è nella scheda del Comune, giorno per giorno.',
    passi: [
      {
        testo: 'Apri la scheda del Comune e tocca «Info utili»',
        nota: "In cima c'è la Raccolta differenziata, con il prossimo giorno di raccolta.",
        img: 'raccolta-differenziata-1.jpg',
        alt: 'La scheda del Comune di Novoli su Info utili, con la Raccolta differenziata in cima',
      },
      {
        testo: 'Tocca «Raccolta differenziata»',
        nota: 'Su «Oggi» vedi cosa tirare fuori oggi e la prossima raccolta. Scorri di lato per i giorni dopo. Più sotto ci sono il numero verde e il calendario del gestore.',
        img: 'raccolta-differenziata-2.jpg',
        alt: 'La raccolta differenziata sulla vista Oggi, scorsa al lunedì con Plastica e metalli e Organico, la prossima raccolta e il numero verde',
      },
      {
        testo: 'Tocca «Settimana» per vedere tutti i giorni',
        nota: 'Giorno per giorno, cosa tirare fuori. Con le frecce cambi settimana.',
        img: 'raccolta-differenziata-3.jpg',
        alt: 'La raccolta differenziata sulla vista Settimana, con cosa tirare fuori giorno per giorno',
      },
    ],
  },
  {
    n: 2,
    gruppo: 'tutti',
    nome: 'uffici-comune',
    domanda: "«A che ora apre l'ufficio protocollo?»",
    risposta:
      'Apri la scheda del Comune di Novoli dal menu in alto a sinistra. Su «Info utili», alla voce Uffici comunali, ogni ufficio ha i suoi giorni e orari di apertura.',
    description:
      "Orari degli uffici del Comune di Novoli, dall'Anagrafe al Protocollo: su InComune li trovi nella scheda del Comune.",
    passi: [
      {
        testo: 'Apri la scheda del Comune',
        nota: 'Su «Contatti» trovi indirizzo, telefono, email e gli orari del Comune.',
        img: 'uffici-comune-1.jpg',
        alt: 'La scheda del Comune di Novoli su Contatti, con indirizzo, telefono, email e social',
      },
      {
        testo: 'Tocca «Info utili» e poi «Uffici comunali»',
        img: 'uffici-comune-2.jpg',
        alt: 'La scheda Info utili del Comune con la voce Uffici comunali',
      },
      {
        testo: 'Tocca un ufficio per vedere i suoi orari',
        nota: "Ogni ufficio, dall'Anagrafe al Protocollo, ha i suoi giorni di apertura e le note utili, come anche da dove si entra.",
        img: 'uffici-comune-3.jpg',
        alt: "L'elenco degli uffici comunali con l'ufficio Protocollo aperto e i suoi orari giorno per giorno",
      },
    ],
  },
  {
    n: 3,
    gruppo: 'tutti',
    nome: 'orari-cimitero',
    domanda: '«Quando è aperto il cimitero?»',
    risposta:
      'Il Cimitero Comunale è nella sezione Chiese, che apri dal menu in alto a sinistra. Nella sua scheda vedi se è aperto adesso e gli orari di tutta la settimana.',
    description:
      'Orari del Cimitero Comunale di Novoli: su InComune vedi se è aperto adesso e gli orari di apertura di tutta la settimana.',
    passi: [
      {
        testo: 'Apri «Chiese»: il Cimitero Comunale è in cima',
        nota: 'Sotto il nome vedi quando apre la prossima volta.',
        img: 'orari-cimitero-1.jpg',
        alt: "L'elenco Chiese con il Cimitero Comunale in cima e, sotto, le parrocchie di Novoli",
      },
      {
        testo: 'Tocca «Cimitero Comunale»',
        nota: "Vedi subito se è aperto o chiuso, l'indirizzo e il telefono.",
        img: 'orari-cimitero-2.jpg',
        alt: 'La scheda del Cimitero Comunale con lo stato, la prossima apertura e i contatti',
      },
      {
        testo: 'Scorri per gli orari di tutta la settimana',
        nota: 'Con «Salva nei preferiti» lo ritrovi al volo.',
        img: 'orari-cimitero-3.jpg',
        alt: 'Gli orari di apertura del Cimitero Comunale giorno per giorno e il pulsante Salva nei preferiti',
      },
    ],
  },
  {
    n: 4,
    gruppo: 'tutti',
    nome: 'orari-messe',
    domanda: '«A che ora è la messa?»',
    risposta:
      'Apri Chiese dal menu in alto a sinistra: per ogni parrocchia e chiesa di Novoli vedi quando è la prossima messa. Nella scheda della chiesa ci sono tutti gli orari.',
    description:
      'Orari delle messe nelle parrocchie e nelle chiese di Novoli: su InComune vedi la prossima messa e gli orari dei feriali e dei festivi.',
    passi: [
      {
        testo: 'Apri «Chiese»',
        nota: "Sotto il nome di ogni chiesa c'è la prossima messa.",
        img: 'orari-messe-1.jpg',
        alt: "L'elenco Chiese con le parrocchie e le chiese di Novoli e, sotto ogni nome, la prossima messa",
      },
      {
        testo: 'Tocca una chiesa per tutti gli orari',
        nota: 'Nel riquadro «Funzioni» ci sono le messe dei giorni feriali e delle domeniche e festivi.',
        img: 'orari-messe-2.jpg',
        alt: "La scheda della Parrocchia Sant'Antonio Abate con il riquadro Funzioni e gli orari delle messe",
      },
    ],
  },
  {
    n: 5,
    gruppo: 'tutti',
    nome: 'eventi-e-iscrizioni',
    domanda: "«Cosa c'è da fare stasera?»",
    risposta:
      "Apri il Feed, su Eventi: c'è tutto quello che succede a Novoli, giorno per giorno. Se un evento chiede l'iscrizione, ti iscrivi dall'app e il biglietto con il QR resta nel telefono.",
    description:
      "Eventi a Novoli: su InComune vedi cosa c'è in programma, ti iscrivi dall'app e il biglietto con il QR resta nel telefono.",
    passi: [
      {
        testo: 'Apri «Feed» e scegli «Eventi»',
        nota: 'Per ogni evento vedi il giorno, chi lo organizza, dove si fa e a che ora. Puoi vederli anche in calendario.',
        img: 'eventi-e-iscrizioni-1.jpg',
        alt: 'Il feed degli eventi con gli appuntamenti in programma, ognuno con giorno, organizzatore e ora',
      },
      {
        testo: 'Tocca un evento e poi «Iscriviti»',
        nota: "Il pulsante c'è solo se l'evento prevede l'iscrizione.",
        img: 'eventi-e-iscrizioni-2.jpg',
        alt: 'La pagina di un evento con data e orario e il pulsante Iscriviti in basso',
      },
      {
        testo: 'Il biglietto con il QR è pronto',
        nota: 'Puoi aggiungerlo al wallet del telefono o al calendario. Lo ritrovi nel profilo, in «Iscrizioni».',
        img: 'eventi-e-iscrizioni-3.jpg',
        alt: "Il biglietto dell'iscrizione con il codice QR, la scritta Valido e i pulsanti per il wallet e il calendario",
        // Biglietto col QR: sulla pagina web sì, sul foglio A4 no.
        soloWeb: true,
      },
    ],
  },
  {
    n: 6,
    gruppo: 'tutti',
    nome: 'posti-teatro',
    domanda: '«Come scelgo il posto a teatro?»',
    risposta:
      "Per gli spettacoli del Teatro Comunale con i posti numerati, quando ti iscrivi scegli il posto sulla piantina, oppure prendi quello che ti propone l'app.",
    description:
      "Teatro Comunale di Novoli: con InComune scegli il tuo posto sulla piantina della sala, oppure prendi quello che ti propone l'app.",
    passi: [
      {
        testo: "Tocca «Iscriviti»: l'app ti propone un posto",
        nota: 'Se ti va bene, tocca «Prendi questi». Se no, scegli tu la zona sulla piantina.',
        img: 'posti-teatro-1.jpg',
        alt: 'La schermata Scegli i posti del Teatro Comunale con il posto proposto e la piantina delle zone',
      },
      {
        testo: 'Tocca il posto che vuoi, poi «Continua»',
        nota: 'I posti occupati sono barrati, quello che scegli diventa arancione.',
        img: 'posti-teatro-2.jpg',
        alt: 'La piantina della platea con i posti liberi e occupati, il posto scelto in arancione e il pulsante Continua',
      },
    ],
  },
  {
    n: 7,
    gruppo: 'tutti',
    nome: 'prenotare',
    domanda: '«Come prenoto un appuntamento?»',
    risposta:
      "Se un'attività accetta prenotazioni, nella sua scheda c'è «Prenota un appuntamento»: scegli servizio e orario, senza telefonare. Se il pulsante non c'è, in quell'attività non si prenota dall'app.",
    description:
      "Prenotare un appuntamento da un'attività di Novoli con InComune: servizio, giorno e orario dall'app, e come disdire.",
    passi: [
      {
        testo: "Nella scheda dell'attività tocca «Prenota un appuntamento»",
        nota: 'È nel riquadro «Appuntamenti».',
        img: 'prenotare-1.jpg',
        alt: "La scheda di un'attività con il riquadro Appuntamenti e il pulsante Prenota un appuntamento",
      },
      {
        testo: "Scegli l'orario e tocca «Avanti»",
        nota: "In alto c'è il servizio che hai scelto. Al passo dopo controlli e confermi.",
        img: 'prenotare-2.jpg',
        alt: "La scelta dell'orario, con il servizio in alto, la griglia degli orari liberi e il pulsante Avanti",
      },
      {
        testo: 'La prenotazione è fatta',
        nota: "Se l'attività conferma a mano, resta «In attesa» finché non risponde. Per disdire apri «Vedi le mie prenotazioni», anche dal profilo, e tocca «Disdici».",
        img: 'prenotare-3.jpg',
        alt: 'La conferma della prenotazione con il giorno, l\'ora e il pulsante per aggiungerla al calendario',
      },
    ],
  },
  {
    n: 8,
    gruppo: 'tutti',
    nome: 'domande-alle-attivita',
    domanda: '«Posso fare una domanda a un negozio?»',
    risposta:
      "Sì, se nella scheda dell'attività c'è «Hai una domanda?». Guarda prima le domande frequenti, poi tocca «Scrivici»: la risposta arriva in app, per telefono o per email, come preferisci.",
    description:
      "Fare una domanda a un negozio o a un'attività di Novoli con InComune: domande frequenti, Scrivici e risposta in app, per telefono o email.",
    passi: [
      {
        testo: 'Guarda prima le domande frequenti',
        nota: "Le trovi nella scheda dell'attività, sotto «Hai una domanda?». Se la risposta non c'è, tocca «Scrivici».",
        img: 'domande-alle-attivita-1.jpg',
        alt: "Le domande frequenti di un'attività, con una risposta aperta e il pulsante Scrivici",
      },
      {
        testo: 'Scrivi la domanda e scegli come vuoi la risposta',
        nota: 'Qui in app, per telefono o per email. Non scrivere dati sulla salute o altre informazioni delicate.',
        img: 'domande-alle-attivita-2.jpg',
        alt: 'Il modulo Scrivici con la domanda scritta, la scelta della risposta in app e il pulsante Invia richiesta',
      },
      {
        testo: 'La richiesta è partita',
        nota: "Ti avvisiamo quando l'attività risponde. Ritrovi tutto in «Le mie richieste», anche dal profilo.",
        img: 'domande-alle-attivita-3.jpg',
        alt: 'La conferma Richiesta inviata con il riepilogo della domanda e il pulsante Le mie richieste',
      },
    ],
  },
  {
    n: 9,
    gruppo: 'tutti',
    nome: 'preferiti-e-notifiche',
    domanda: '«Come faccio a non perdermi nessun evento e nessuna novità?»',
    risposta:
      'Salva con la stellina le attività, le associazioni e le chiese che ti interessano: ti arriva una notifica quando pubblicano un evento o un post. Dalla campanella scegli quali notifiche ricevere.',
    description:
      'Notifiche di InComune: salva con la stellina le attività e le associazioni di Novoli che segui e scegli quali avvisi ricevere.',
    passi: [
      {
        testo: 'Tocca la stellina in alto a destra',
        nota: 'La scheda va nei preferiti: ti arrivano i suoi nuovi eventi e post.',
        img: 'preferiti-e-notifiche-1.jpg',
        alt: "La scheda di un'associazione con la stellina piena in alto e l'avviso Aggiunta ai preferiti",
      },
      {
        testo: 'Le notifiche sono nella campanella',
        nota: "Con l'ingranaggio in alto a destra scegli quali ricevere: nuovi eventi, post dei preferiti, promemoria degli eventi.",
        img: 'preferiti-e-notifiche-2.jpg',
        alt: "La schermata Notifiche con l'avviso di un nuovo evento e l'ingranaggio delle impostazioni in alto",
      },
    ],
  },
  {
    n: 10,
    gruppo: 'tutti',
    nome: 'novita-delle-attivita',
    domanda: '«Dove vedo le novità delle attività?»',
    risposta:
      'Nel Feed, su Novità, trovi gli ultimi post delle attività e delle associazioni di Novoli: offerte, avvisi, novità. Puoi vedere tutto o solo le pagine che hai salvato.',
    description:
      'Le novità delle attività e delle associazioni di Novoli: su InComune i loro post sono nel Feed, alla voce Novità.',
    passi: [
      {
        testo: 'Apri «Feed» e tocca «Novità»',
        nota: "Ogni post mostra chi l'ha scritto e quando. Con la stellina in alto vedi solo le pagine che hai salvato.",
        img: 'novita-delle-attivita-1.jpg',
        alt: "Il feed sulla voce Novità con il post di un'attività, il suo nome e la data",
      },
    ],
  },
  // Voci 11 e 12: per ora solo testi, gli screen non ci sono ancora. Gli alt
  // previsti per ogni passo sono in muro-qr-4-dicembre/sdd/task-3-report.md
  // («Testi completi»); i file attesi in faq/img/ sono segnala-evento-1..3.jpg e
  // segnala-scheda-1..3.jpg (img e alt si aggiungono insieme, passo per passo).
  //
  // Procedura quando arrivano gli screen (SITO = questo worktree, oggi
  // "C:\Pjt. InComune\wt-site-faq", o il checkout del sito dopo il merge):
  //  1. Dalla cartella C:\Pjt. InComune\muro-qr-4-dicembre, per ognuno dei 6
  //     screen (catture adb 1080 x 2340):
  //       node strumenti/screen.mjs ritaglia <cattura.png> segnala-evento-1 --wt "SITO" --desc "..."
  //     (poi segnala-evento-2, -3, segnala-scheda-1, -2, -3). Scrive il PNG
  //     1080 x 2112 in screen/, il JPG 540 x 1056 in SITO/faq/img/ e la voce in
  //     screen/elenco.json. Controllo: node strumenti/screen.mjs verifica --wt "SITO".
  //     Solo screen.mjs garantisce il formato: un JPG esportato a mano in un
  //     altro formato ferma il generatore (e il test di faq/img/).
  //  2. Qui sotto, in ognuno dei 6 passi, aggiungere insieme
  //       img: 'segnala-evento-1.jpg', alt: '...'
  //     con l'alt di task-3-report.md, voci 11 e 12, copiato com'e'.
  //     Testi, note e domande non si toccano.
  //  3. In scripts/faq-contenuti.test.mjs aggiornare SENZA_SCREEN_OGGI (oggi
  //     [11, 12], poi []): e' l'unico punto che fissa lo stato degli screen,
  //     gli altri test seguono i dati.
  //  4. Dalla cartella SITO: node scripts/genera-faq.mjs
  //     (atteso: «2 file scritti», le pagine di 11 e 12). Con i JPG copiati ma
  //     senza img/alt, o viceversa, si ferma con exit 1 e dice cosa manca: e'
  //     normale a meta' strada, non scrive niente.
  //  5. Dalla cartella SITO: node --test "scripts/*.test.mjs"  (exit 0).
  //  6. Rigenerare la stampa, dalla cartella muro-qr-4-dicembre:
  //       node strumenti/stampa.mjs "SITO"
  //       node --test "test/*.test.mjs"
  //     (i test leggono il sito da FAQ_WT, di default il worktree di oggi:
  //     dopo il merge impostare FAQ_WT=SITO. stampa.test.mjs oggi si aspetta i fogli 11 e 12 a solo testo: va
  //     aggiornato insieme). Poi rileggere i fogli 11 e 12 nel PDF.
  //  7. Aggiornare questo commento (le voci non sono piu' solo testi).
  {
    n: 11,
    gruppo: 'tutti',
    nome: 'segnala-evento',
    domanda: '«Manca un evento: come lo segnalo?»',
    risposta:
      "Apri il profilo, l'icona in alto a destra, e sotto «Manca qualcosa in paese?» tocca «Un evento». Compili il modulo e il team di InComune pubblica l'evento dopo averlo controllato.",
    description:
      "Manca un evento di Novoli su InComune? Segnalalo dall'app: il team di InComune lo controlla e lo pubblica.",
    passi: [
      {
        testo: 'Nel profilo tocca «Un evento»',
        nota: 'È sotto «Manca qualcosa in paese?».',
      },
      {
        testo: "Scegli chi organizza l'evento",
        nota: "Un'attività o un'associazione già in app, nessun organizzatore, oppure un evento privato.",
      },
      {
        testo: 'Compila titolo, giorno, ora e indirizzo, poi invia',
        nota: "Se ce l'hai, aggiungi la locandina. Quando il team l'ha controllato ti avvisiamo con una notifica.",
      },
    ],
  },
  {
    n: 12,
    gruppo: 'tutti',
    nome: 'segnala-scheda',
    domanda: "«Manca un'attività o un'associazione?»",
    risposta:
      "Segnalala dall'app: cercala con la lente e, se non c'è, tocca «Manca qualcosa? Aggiungila». Il team di InComune la controlla e la pubblica.",
    description:
      "Manca un'attività, un'associazione o una chiesa di Novoli su InComune? Segnalala dall'app: il team di InComune la controlla e la pubblica.",
    passi: [
      {
        testo: "Cercala con la lente: se non c'è, tocca «Manca qualcosa? Aggiungila»",
        nota: "Oppure apri il profilo e tocca «Un'entità», sotto «Manca qualcosa in paese?».",
      },
      {
        testo: "Scegli se è un'attività, un'associazione o una chiesa",
      },
      {
        testo: 'Scrivi nome, indirizzo e categoria, poi invia',
        nota: "Telefono, email e social non sono obbligatori. Se l'attività è tua, spunta «Sono io e voglio gestire la scheda».",
      },
    ],
  },
  {
    n: 13,
    gruppo: 'gestori',
    nome: 'rivendica-scheda',
    domanda: "«Ho un'attività: come la rendo mia?»",
    risposta:
      "Apri la scheda della tua attività e, in fondo, tocca «Vuoi gestire o segnalare questa scheda?», poi «Rivendica scheda». Il team di InComune controlla la richiesta: dopo l'approvazione la gestisci tu.",
    description:
      "Hai un'attività o un'associazione a Novoli? Chiedi di gestire la sua scheda su InComune: orari, post, eventi e prenotazioni.",
    passi: [
      {
        testo: 'Cerca la tua attività con la lente e apri la scheda',
        nota: 'In fondo alla scheda tocca «Vuoi gestire o segnalare questa scheda?», poi «Rivendica scheda».',
        img: 'rivendica-scheda-1.jpg',
        alt: "La ricerca dell'app con il nome dell'attività scritto e la sua scheda tra i risultati",
      },
      {
        testo: 'Spiega perché ne sei il titolare e invia',
        nota: 'Scrivi il tuo legame con la scheda: titolare, gestore, presidente. Se vuoi, lascia un telefono o una email.',
        img: 'rivendica-scheda-2.jpg',
        alt: 'Il modulo Gestisci la scheda con il motivo scritto e il pulsante Invia richiesta',
      },
      {
        testo: 'La richiesta arriva al team di InComune',
        nota: "Dopo l'approvazione puoi modificare la scheda, pubblicare post e creare eventi.",
        img: 'rivendica-scheda-3.jpg',
        alt: "La conferma Grazie! che avvisa che la richiesta è arrivata al team di InComune",
      },
    ],
  },
  {
    n: 14,
    gruppo: 'gestori',
    nome: 'pubblica-post-ed-eventi',
    domanda: '«Come pubblico un post o un evento?»',
    risposta:
      "Nella scheda della tua attività o associazione tocca il pulsante arancione in basso a destra e scegli «Post» o «Evento». Il post esce subito, mentre l'evento viene pubblicato solo dopo il controllo del team di InComune.",
    description:
      'Gestisci una scheda su InComune? Pubblica post ed eventi dalla tua scheda: chi ha salvato la tua pagina a Novoli riceve la notifica.',
    passi: [
      {
        testo: 'Nella tua scheda tocca il pulsante arancione',
        nota: 'Si aprono «Post», «Evento» e, per le attività, «Prenotazioni».',
        img: 'pubblica-post-ed-eventi-1.jpg',
        alt: 'La scheda della propria attività con il pulsante arancione aperto sulle voci Prenotazioni, Evento e Post',
      },
      {
        testo: 'Per un evento compila titolo, giorno e ora, poi «Invia»',
        nota: 'Il team di InComune lo controlla prima di pubblicarlo e ti avvisa con una notifica.',
        img: 'pubblica-post-ed-eventi-2.jpg',
        alt: 'Il modulo Nuovo evento con titolo, giorno e ora già compilati',
      },
      {
        testo: 'Per un post scegli la categoria, scrivi e tocca «Pubblica»',
        nota: "Puoi aggiungere una foto. Chi ha salvato la tua pagina riceve una notifica: l'app ti dice quante te ne restano oggi.",
        img: 'pubblica-post-ed-eventi-3.jpg',
        alt: 'La schermata Post con le categorie, il testo, Aggiungi foto e il pulsante Pubblica',
      },
    ],
  },
  {
    n: 15,
    gruppo: 'gestori',
    nome: 'attiva-prenotazioni',
    domanda: '«Come attivo le prenotazioni?»',
    risposta:
      'Apri il profilo e, sotto la tua attività, tocca «Pannello amministratore». Dal riquadro «Attiva le prenotazioni» imposti in pochi passi servizi, giorni e orari, e se confermi tu ogni richiesta o in automatico.',
    description:
      "Hai un'attività a Novoli? Attiva le prenotazioni su InComune: imposti servizi e orari, e i clienti prenotano dall'app senza telefonare.",
    passi: [
      {
        testo: 'Nel pannello tocca «Attiva le prenotazioni»',
        nota: 'Scegli i servizi con durata e prezzo, i giorni, gli orari e fino a quando si può disdire. Poi le richieste arrivano nel riquadro «Prenotazioni».',
        img: 'attiva-prenotazioni-1.jpg',
        alt: 'La schermata Gestisci pagina con la propria attività e i riquadri Eventi, Attiva le prenotazioni e Post',
      },
    ],
  },
];

export const COPERTINA = { titolo: 'Le domande del paese', scarica: "Scarica l'app, è gratis" };
