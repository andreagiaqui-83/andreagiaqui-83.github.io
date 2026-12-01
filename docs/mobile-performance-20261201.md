# Immagini responsive — 1 dicembre 2026

La Home e le quattro landing servizio offrono varianti AVIF delle immagini approvate, da 640 a 1440 px, con un passaggio intermedio a 768 e 1200 px. I browser che non supportano AVIF conservano il fallback WebP. La scelta della risoluzione segue la larghezza effettiva delle colonne, compreso il limite massimo su desktop.

I master, le geometrie, le gallerie del portfolio, i testi, le CTA e le dimensioni/proporzioni dichiarate restano invariati. In Home le varianti PDF/DWG e nuvole di punti sono riutilizzate anche nelle sezioni differite. Nessun precaricamento delle immagini sotto la prima schermata; nessun nuovo script pubblico.

## Riproduzione e controlli

`scripts/build-service-images.cjs` ricava le 25 varianti dalle fonti già versionate, senza ritagli né ingrandimenti. È uno strumento di manutenzione facoltativo: `npm install --no-save sharp@0.35.5`, quindi `node scripts/build-service-images.cjs`. Il sito pubblica i file statici già generati e non richiede Sharp in esecuzione.

- Decodificate tutte le varianti e verificate le dimensioni effettive.
- Confronto DOM con il commit `d150c6b`: i cinque contenuti principali coincidono dopo la sola normalizzazione dei wrapper `picture`, dei relativi `source` e dell'attributo `sizes`.
- Aggiornato il checksum di protezione della Home dopo tale confronto.
- 124 test Node superati; sincronizzatori di menu/footer/navigazione verificati.
- Date aggiornate al 1 dicembre solo per le cinque pagine modificate.
- Prima del merge: audit completo sui tre browser, verifica responsive e confronto Lighthouse prima/dopo nello stesso runner. Il Chromium locale di emergenza non completa le landing: il collaudo multipiattaforma autorevole è quello CI.

Esempi di peso dei nuovi file a 768 px: Home 27.396 byte, PDF/DWG 23.733, Revit 14.401, nuvole 29.282, render 30.300. Questi sono pesi dei file, non tempi di caricamento né risultati di ranking.

## Verifiche esterne ancora distinte

Il report pubblico precedente misurava la Home a 69 mobile e 93 desktop, con CLS 0. La traccia evidenziava anche costo CPU del beacon Cloudflare e latenza iniziale del documento: la compressione delle immagini non risolve automaticamente questi fattori. Le misurazioni locali e pubbliche non vanno confuse con dati reali Core Web Vitals.

Al controllo del 1 dicembre, il rapporto di indicizzazione Google è ancora aggiornato al 27 novembre (2 pagine indicizzate, 10 rilevate). Il controllo URL di PDF/DWG restituisce «Rilevata, ma attualmente non indicizzata» e nessuna scansione registrata. Le richieste di indicizzazione già inviate il 30 novembre non vengono ripetute senza necessità. Nessuna modifica ai metadati Lezioni prima di dati successivi sufficienti.

Cloudflare e Bing Webmaster richiedono un accesso autenticato per verificare impostazioni e crawl reali. Non dedurre l'accesso dei crawler da un semplice User-Agent simulato. IndexNow è già attivo: una ricevuta, anche positiva, non dimostra indicizzazione.
