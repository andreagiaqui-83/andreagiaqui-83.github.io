# Date dei contenuti e IndexNow

Aggiornamento tecnico del 30 novembre 2026.

## Metadati

`scripts/sitemap-content.json` registra URL canonico, file, ultima modifica sostanziale e checksum. `node scripts/update-sitemap.cjs --check` verifica sitemap e `dateModified` del nodo principale WebPage/CollectionPage/ContactPage/AboutPage. Le date dei lavori annidati restano indipendenti.

Dopo una modifica reale usare `node scripts/update-sitemap.cjs --date=YYYY-MM-DD` con la sua data effettiva. Menu, footer, pubblicazioni e riparazioni delle sole date non simulano nuovi contenuti. La migrazione al checksum versione 2 richiede che il contenuto corrisponda esattamente al checksum precedente, mantiene lastmod ed esclude il solo dateModified derivato.

Le quattro landing servizio hanno un BreadcrumbList Home → servizio con riferimenti canonici reali. Nessun nuovo percorso visibile o pagina Servizi fittizia.

## Notifiche IndexNow

`Notify search engines after publication` parte dopo il successo di `Complete site audit` su main, che comprende il confronto dei documenti pubblicati e le prove dei tre browser. Il workflow automatico Pages è di tipo `dynamic` e il suo completamento non ha avviato la prima notifica; il collegamento al controllo esplicito evita questa dipendenza. Verifica prima test, metadati e corrispondenza dei documenti pubblicati. Confronta il registro attuale con il primo genitore del commit pubblicato; al primo avvio, quando il genitore non ha la configurazione IndexNow, segnala tutte le URL canoniche del registro. Successivamente segnala nuove pagine, cambiamenti e rimozioni. Un deploy privo di cambiamenti non invia notifiche.

La chiave in `scripts/indexnow-config.json` e nel corrispondente TXT alla radice è pubblica per protocollo: prova il controllo del dominio e non è una password. Lo script controlla la chiave pubblicata e, per ogni pagina, risposta HTTP 200, canonical corretto e assenza di noindex prima di inviare al solo endpoint ufficiale `https://api.indexnow.org/indexnow`. Sono esclusi altri domini, parametri e frammenti. Le rimozioni richiedono 301/308/404/410.

Anteprima senza invio: `INDEXNOW_REPORT=/tmp/indexnow-preview.json node scripts/submit-indexnow.cjs`.

Il workflow conserva il risultato come artifact per 30 giorni. HTTP 200 significa notifica ricevuta; HTTP 202 significa ricevuta con verifica della chiave ancora in corso. Nessuno dei due conferma scansione, indicizzazione, ranking o citazioni nelle risposte IA. IndexNow non sostituisce Search Console e non invia richieste di indicizzazione a Google.

## Verifiche e limiti

`npm test` include migrazione/idempotenza, errori di data, confronto URL e invii simulati con blocco preventivo di pagine indisponibili/noindex/non canoniche. Le prove locali non inviano notifiche reali.

L'accesso consentito da robots.txt non prova che CDN/firewall lascino passare un crawler verificato. Controllare i pannelli proprietari per indicizzazione e blocchi reali; un semplice User-Agent simulato non è una verifica degli IP ufficiali.

Fonti: [IndexNow](https://www.indexnow.org/documentation), [breadcrumb Google](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb), [controllo Search generative AI](https://support.google.com/webmasters/answer/16908024), [crawler OpenAI](https://developers.openai.com/api/docs/bots).
