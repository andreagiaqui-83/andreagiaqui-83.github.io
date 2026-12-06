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

## Pubblicazione completata

- PR [59](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/pull/59), candidato finale `ad9e1a0eea38983dcd0788f667de517519597845`.
- Commit di produzione `c5ec660c67ae6b8d12fef80db8f214662625e178`, pubblicato il 6 dicembre 2026.
- GitHub Pages [47656347584](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47656347584): build e deploy riusciti.
- Cache Cloudflare aggiornata soltanto per pagina, Home, metadati, download e risorse della release. Nessun servizio a pagamento attivato.

## Verifiche completate

- 140 test applicativi passati; hash, manifest derivati, sitemap e collegamenti verificati.
- Suite completa del candidato [47654948791](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47654948791): successo, comprese Guida, file originali, galleria, ingrandimento, navigazione, moduli simulati, commenti e moderazione.
- Audit del sito pubblicato [47656348822](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47656348822): successo su Chromium, Firefox e WebKit; 23 pagine registrate, 16 larghezze da 320 a 1920 px, controlli locali e live. Nessun invio reale di moduli.
- Controlli SEO [47656348694](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47656348694), navigazione Home/DOCFA [47656348673](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47656348673), landing servizi [47656348680](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47656348680) e backend preventivi [47656348710](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47656348710): successo.
- Download pubblici via browser [47656348809](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47656348809), secondo tentativo: successo. Il primo tentativo, durante la propagazione, aveva ricevuto dalla cache il precedente installer; dopo il purge mirato, il controllo completo è passato senza ridurre le verifiche di integrità. Verificati anche manifest, file delle impronte, API dei commenti e ritiro dei PDF del Portfolio.
- Verifica indipendente: riscaricati integralmente EXE, ZIP e le due copie della Guida con URL ordinario e query univoca/no-cache. Tutti gli otto download hanno restituito HTTP 200, dimensioni e SHA-256 originali.
- Controllo manuale nel browser pubblico: pagina e Guida accessibili senza account; selettori Stato di fatto/Stato di progetto/Comparativo, zoom SVG a dimensione originale con scorrimento e chiusura; ancore `AG_DOCFA` e `AG_CONFRONTA_STATI`. La ricerca «angolo inferiore sinistro del riquadro» trova Planimetria DOCFA; «DWG disordinato» trova Appiattisci Z=0 e apre il risultato corretto. I controlli responsive sono eseguiti dai browser automatizzati; non sono un collaudo su telefono fisico.
- Confronto prestazioni di laboratorio [47654761537](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47654761537): pagina AG 95 mobile/99 desktop, accessibilità 100, SEO 100, CLS 0. Sono misure di laboratorio, non dati reali di traffico o posizionamento.

La replica estesa dell’intera suite plugin su main [47656348866](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47656348866) era ancora in esecuzione al momento di questo checkpoint; non è inclusa fra gli esiti conclusi sopra. Il candidato aveva già completato la stessa suite e i controlli pubblici dedicati risultano conclusi.

## Impronte ottenute dopo il download pubblico

| File pubblico | Byte | SHA-256 |
| --- | ---: | --- |
| `AG_CAD_Tools_2.5_Setup.exe` | 57877504 | `f785a0b391a4225329684045c31382db5036cb8153c87cbcf4dbbb1f1786075c` |
| `AG_CAD_Tools_Help.html` | 2444607 | `35b939e1cd3e9ac828fd2f66c39010a3d49dd9b26688e34f3f7870d4b2e5e528` |
| `Guida_AG_CAD_Tools_2.5.html.download` | 2444607 | `35b939e1cd3e9ac828fd2f66c39010a3d49dd9b26688e34f3f7870d4b2e5e528` |
| `AG_CAD_Tools_2.5_Windows_x64.zip` | 54616116 | `1d041e165e9cd79d98c11aaefefadf5648e146e5ef4db6ffd10a2003ecc23c0d` |

## Prove e correzioni rimaste aperte

- Collaudi desktop nativi della .17 sulle combinazioni Windows/AutoCAD/lingua dichiarate e verifica/importazione nel software catastale. I test del sito e le prove del setup su Windows Server non li sostituiscono.
- Vecchie descrizioni presenti nell’originale della Guida, segnalate sopra: correggerle nel progetto del plugin e ricevere un nuovo originale autorizzato; non alterare unilateralmente i byte della Guida pubblicata.
- Per un prossimo rilascio, eseguire il controllo download dopo il deploy e l’aggiornamento della cache: il workflow rapido parte sul push e può intercettare temporaneamente l’installer precedente.

## Collegamenti pubblici provati

- [Pagina AG CAD Tools](https://andreagiaquinto.it/ag-cad-tools/)
- [Installer](https://andreagiaquinto.it/downloads/ag-cad-tools/AG_CAD_Tools_2.5_Setup.exe)
- [Guida online](https://andreagiaquinto.it/downloads/ag-cad-tools/AG_CAD_Tools_Help.html)
- [Guida offline](https://andreagiaquinto.it/downloads/ag-cad-tools/Guida_AG_CAD_Tools_2.5.html.download)
- [Pacchetto ZIP](https://andreagiaquinto.it/downloads/ag-cad-tools/AG_CAD_Tools_2.5_Windows_x64.zip)
