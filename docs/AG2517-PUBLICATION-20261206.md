# Checkpoint pubblicazione AG CAD Tools 2.5.0.17

Data: 6 dicembre 2026. Nome pubblico AG CAD Tools 2.5. Partenza: main `3ae53523b71d483b3fc87df6b7ece19932e4bc9c`, setup 2.5.0.9 anche nel manifest pubblico. Nessuna revisione successiva rilevata.

## Materiali e integrità

Originali ricevuti con prompt `Prompt_aggiornamento_sito_AG_CAD_Tools_2.5.0.17(1).txt`:
- EXE: 57.877.504 byte, `f785a0b391a4225329684045c31382db5036cb8153c87cbcf4dbbb1f1786075c`.
- Guida: 2.444.607 byte, `35b939e1cd3e9ac828fd2f66c39010a3d49dd9b26688e34f3f7870d4b2e5e528`.
- ZIP: 54.616.116 byte, `1d041e165e9cd79d98c11aaefefadf5648e146e5ef4db6ffd10a2003ecc23c0d`.
- ZIP immagini privato: `6ff64c6b527e4c2802b2b10094f6879c5205a03073d0161b0071c3382d484864`.

Tutti gli hash verificati prima del trasferimento. EXE/ZIP non eseguiti né ricompilati. Il workflow gratuito esistente ha ricomposto e verificato i binari in `26984b7d5cd783ee31e7f1da2bb41c3b40c62a4e`, eliminando le parti di trasporto. Nessun prompt, archivio immagini, CAD completo o repository di sviluppo pubblicato.

## Modifiche

Pagina prodotto e richiamo Home, metadati e FAQ aggiornati. Esempio in costruzione sostituito dalle tre viste del primo piano, tavola del piano terra e dettaglio delle due demolizioni. Zoom SVG, ritorno del focus, pulsanti da tastiera e collegamenti anche senza JavaScript. Le tavole mantengono scala, centro e geometrie. Il controllo ha individuato il nome della via in due SVG e nelle descrizioni: rimossi soltanto quei testi; per le due viste si servono SVG anonimizzati e non i WebP originali con indirizzo.

DOCFA descritto come copia modificabile nel DWG, con calibrazione e controllo manuale degli infissi; quattro esempi geometrici. DXF, importazione, poligonazione e pratica rimangono passaggi separati. Schede originali 12/14 dell’installer e schermata intera con didascalia Windows Server. Quattro strumenti principali, BlockHub, bacheca, consensi e tracciamenti preservati.

Guida web e offline identiche all’originale, come da richiesta esplicita più recente. Nessun menu/footer/metadata iniettato. Controlli dedicati sostituiscono quelli che assumevano il template comune. L’originale contiene ancora vecchie righe su tre strati/percorso completo nella panoramica Crea muri e in alcuni rimandi: vanno corrette dal progetto sorgente in una futura Guida autorizzata; la pagina prodotto usa correttamente 1–128 strati lungo un segmento sul layer corrente.

Cloudflare: regola gratuita `00aa2a3b68ed45e3ba3fac08b821e284`, regola interna `ba7c317534c549c48948b7b1d37d1f23`, limita `email_obfuscation: false` al solo percorso esatto della Guida web su andreagiaquinto.it. Serve a conservare i byte senza cambiare impostazioni generali del dominio.

## Verifiche svolte / da completare

- 140 test applicativi locali passati; hash, manifest derivati, sitemap e collegamenti verificati.
- Browser locali non disponibili: il launcher Chromium presente non ha il binario e il download Playwright è bloccato dall’ambiente. Verifiche grafiche demandate ai runner gratuiti GitHub con Chromium/Firefox/WebKit già presenti.
- In attesa dell’audit del candidato, merge, deploy e download pubblici integrali con/senza cache. Aggiornare questo checkpoint con gli esiti prima della chiusura.
- Restano aperti i collaudi desktop nativi della .17 sul perimetro Windows/AutoCAD dichiarato e verifica/importazione nel software catastale; i test del sito non li sostituiscono.
