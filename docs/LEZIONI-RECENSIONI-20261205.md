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
