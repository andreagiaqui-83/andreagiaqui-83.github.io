# Recensioni delle lezioni — 5 dicembre 2026

Su richiesta di Andrea, la landing `/lezioni-autocad/` usa esclusivamente due collegamenti a LeTueLezioni.it:
- Leggi le recensioni: https://www.letuelezioni.it/insegnanti/andrea-7596204.htm
- Scrivi una recensione: https://www.letuelezioni.it/opinion/andrea-7596204

Rimossi testimonianza nella hero, carosello, modulo recensioni, copia del link, dipendenze condivise non più utilizzate sulla landing e chiamate GET/POST alle API recensioni. Il nuovo riquadro è HTML statico: nessun widget esterno e nessun dato o punteggio duplicato. Le ancore storiche `#recensioni` e `#lascia-recensione` restano valide. Le recensioni dei servizi in Home e lo storico del backend non sono stati eliminati.

Pulsanti con icone, focus visibile, apertura in nuova scheda dichiarata e `noopener noreferrer`. Disposizione affiancata su desktop/tablet, verticale su schermi piccoli. La CTA mobile delle lezioni si nasconde anche quando è visibile il nuovo riquadro.

Conservati prezzi, modulo lezioni, conferma backend, consenso, tracciamenti, canonical e FAQ. Aggiornati build, versioni CSS/JS e data della sola pagina Lezioni in sitemap e JSON-LD. Nessun servizio a pagamento o modifica agli account.

## Verifiche prima della pubblicazione

- 133 test esistenti superati, inclusi invio lezioni simulato, consenso e deduplicazione. Aggiornati i controlli storici che attendevano il modulo recensioni rimosso; quelli della Home restano attivi.
- Sincronizzatori header/footer/navigazione, controllo sitemap, sintassi JavaScript e `git diff --check` superati.
- Browser Chromium in cornice responsive: 320, 360, 375, 390, 412, 430, 600, 768, 800, 1024, 1366, 1440 e 1920 px. La barra di scorrimento desktop occupa 15 px. Nessun overflow; entrambi i pulsanti entro i margini e alti almeno 60 px. Screenshot osservati a 320, 390, 768 e 1440 px; percorso di focus fra i due link verificato.
- Nessun invio reale di richiesta o recensione. Il profilo di lettura esterno è stato verificato; l'indirizzo di scrittura è quello fornito dall'autore, senza compilare o inviare recensioni.

La pagina di anteprima e la cornice di collaudo sono esterne al repository e non vengono pubblicate. I controlli CI e la pubblicazione effettiva sono documentati nella PR associata.

Il vecchio workflow `verify-autocad-175.yml`, congelato sul commit del 17 settembre, resta soltanto manuale: il suo vincolo di identità non è compatibile con le modifiche successive autorizzate. Lo script storico è conservato invariato. Le verifiche automatiche correnti rimangono in `site-complete-audit.yml`, `plugins-verified.yml` e `seo-metadata.yml`; includono responsive, accessibilità, consenso, modulo e documenti effettivamente pubblicati.

## Tracciamento dei due pulsanti

Su richiesta successiva dell'autore, i clic attivano due eventi distinti nella proprietà GA4 già configurata:
- `review_read_click`: apertura del profilo per leggere le recensioni;
- `review_write_click`: apertura della pagina per scrivere una recensione.

Il listener delegato riconosce i due collegamenti esatti nella landing Lezioni, anche cliccando sull'icona, con tastiera o tasto centrale. Mantiene l'apertura nativa in una nuova scheda e non invia l'URL esterno o dati dei moduli a GA4. Non produce lead né conversioni Ads. Conta i clic ripetuti come interazioni, non come persone uniche o recensioni effettivamente pubblicate.

Usa il consenso Analytics esistente: nessuna misurazione prima dell'opt-in, nessun recupero retroattivo, nessuna misurazione nelle sessioni `ag_test=1`. I test simulano gli eventi senza caricare Google e controllano consenso, destinazioni, icone, clic ripetuti, tasto centrale, esclusione del tasto destro, inizializzazione duplicata e assenza di dati personali. Fonte API: https://developers.google.com/analytics/devguides/collection/ga4/events.

Il report gratuito include i due eventi in `GA4_Site_Events` e aggiunge due righe separate al riepilogo dal 5 dicembre 2026. L'accesso Google è stato ripristinato e il codice aggiornato è stato salvato nel progetto Apps Script esistente; dopo il ricaricamento dell'editor il contenuto è risultato identico al sorgente collaudato. La raccolta sul sito verso GA4 è indipendente da quell'aggiornamento.

Verifica nell'account del 5 dicembre: `runDailyGoogleReporting` completata alle 17:03:54 (Europe/Rome), con tutte le 13 raccolte di `Reporting_Status` aggiornate e in stato `OK`. Un primo tentativo interrotto è stato seguito dall'esecuzione completa. Confermata la presenza dell'unico attivatore temporale esistente, senza crearne altri né modificare permessi, manifest o servizi.

Il riepilogo usa l'ultima giornata completa: la prova del 5 dicembre aggiorna quindi il report del 4 dicembre. Le due nuove righe sono previste nel report automatico del 6 dicembre, riferito al 5 dicembre; i dati recenti restano soggetti ai tempi di elaborazione GA4. Non sono stati prodotti clic di prova reali o conteggi retroattivi. Nessun costo aggiuntivo.
