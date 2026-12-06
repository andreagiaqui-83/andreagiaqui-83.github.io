# Checkpoint AG CAD Tools 2.5.0.22

Pubblicato il 6 dicembre 2026 (Europe/Rome). Nome pubblico AG CAD Tools 2.5, setup 2.5.0.22. Baseline main `79ac15dad9e72992a467cdabe69d9b7972b510e1`, precedente produzione .17. Main e manifest pubblico ricontrollati prima del merge: nessun aggiornamento concorrente o revisione successiva rilevata.

## Originali

| File | Byte | SHA-256 |
| --- | ---: | --- |
| Installer EXE | 58384896 | `93df6f7d89108cf7703f11d760c519e960f127e065cc5bfd8cb52f6ce93d1448` |
| ZIP Windows | 55112568 | `c91d30837a0378eb041d35406c3346ef72d5b776cebc2a3c764f771dba1b9109` |
| Guida web e offline | 2465253 ciascuna | `a028e6f50a4dbd2dcfd1ea9bc7ed134d5bf9ee77a6536f7baea9030737500378` |

Hash verificati prima del trasferimento; EXE e Guida estratti dallo ZIP coincidono con gli originali separati. ZIP non ricompresso; nessuna modifica o esecuzione dei binari. Materiale per il sito e rapporto di verifica conservati privati. Trasporto GitHub verificato dal workflow gratuito, parti rimosse prima del merge.

## Contenuti

Nuove schede Abaco planimetria, Controlla disegno e Area vano con esempi DXF e immagini originali ingrandibili. Abaco statico, n.d. per dati mancanti, limite iniziale 90%, fallback e ricalcolo dichiarati. Controllo manuale e stato dei layer espliciti. Barra Tavole e superfici con icone autentiche; conteggi 118 / 133 / 132 / 11 / 159 distinti. Home, metadati, FAQ, download, roadmap e sitemap allineati.

Preservati i quattro esempi di strumenti, geometrie anonime Confronta stati e DOCFA, BlockHub, supporto facoltativo, tracciamenti e moderazione. Il visualizzatore usa le dimensioni originali di ciascuna tavola, fino a 3040 px per la tabella dell’abaco.

Guida web/offline identiche all’HTML autorizzato. Alcuni testi legacy del riepilogo muri nell’originale restano da correggere alla fonte; la pagina prodotto mantiene 1–128 strati lungo un segmento sul layer corrente.

Il controllo dei download pubblici ora parte dopo il successo dell’audit del sito pubblicato e usa lo stesso commit. Evita il confronto prematuro con la precedente release durante il deploy, mantenendo tutte le verifiche di impronta.

## Verifiche e pubblicazione

Pubblicazione completata con [PR 61](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/pull/61), merge alle 23:14:07 del 6 dicembre (Europe/Rome), commit `1bcf6cba84a2f6749c1fe475e364d0e58e40b1e1`. [Deploy GitHub Pages 47708827303](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47708827303) riuscito.

Collegamenti pubblici:

- [Pagina AG CAD Tools](https://andreagiaquinto.it/ag-cad-tools/)
- [Installer originale](https://andreagiaquinto.it/downloads/ag-cad-tools/AG_CAD_Tools_2.5_Setup.exe)
- [Guida web originale](https://andreagiaquinto.it/downloads/ag-cad-tools/AG_CAD_Tools_Help.html)
- [Guida offline originale](https://andreagiaquinto.it/downloads/ag-cad-tools/Guida_AG_CAD_Tools_2.5.html.download)
- [ZIP originale](https://andreagiaquinto.it/downloads/ag-cad-tools/AG_CAD_Tools_2.5_Windows_x64.zip)

### Candidato prima del merge

- 140 test unitari riusciti; controlli di consenso, misurazione e sicurezza senza invii reali.
- [Plugin pages quality 47707146782](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47707146782) riuscito sul candidato finale `01f7749207c4087edeff74255919a81be3d90acc`.
- Percorso visitatore verificato con Chromium, Firefox e WebKit a 320, 390 e 1440 px: selettore dei confronti, tastiera, ingrandimenti, chiusura e ripristino del focus, nuove tavole, DOCFA e Home.
- Guida originale: sette ricerche del prompt, nove ancore canoniche/alias con dettagli richiusi, 133 schede, quattro riquadri di sostegno. Download dal pulsante, confronto integrale dei byte e consultazione del file locale senza rete nei tre browser. Per WebKit, il blocco HTTP(S) sostituisce l'emulazione offline che rifiuta anche `file://`; non è una modifica alla Guida.
- Audit generale riuscito su 23 pagine, tre browser e 16 larghezze da 320 a 1920 px, senza problemi rilevati. Corretto il contrasto della didascalia della nuova barra prima del merge.
- [Misura prestazioni 47707079676](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47707079676): pagina plugin Lighthouse 96 mobile / 100 desktop, accessibilità 100, SEO 100, CLS 0. Misure di laboratorio, non dati utenti né garanzia di posizionamento.

### Produzione

- [Complete site audit 47708827842](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47708827842): riuscito, inclusi confronto dei documenti pubblicati e controlli live nei tre browser.
- Riusciti SEO metadata consistency `47708827868`, Services public performance audit `47708827887`, Services landing regression `47708827893`, DOCFA/Home `47708827942` e recensioni mobile `47708827835`.
- [Download pubblici e API 47709242619](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47709242619): riuscito sul commit di produzione. Il 6 dicembre alle 23:19 (Europe/Rome), il client browser pubblico ha riscaricato integralmente EXE, ZIP, Guida web e Guida offline con cache normale e ricaricamento. Dimensioni e SHA-256 coincidono con la tabella degli originali. Verificati anche `downloads/releases.json` e il file SHA-256; le tre API pubbliche dei commenti rispondono 200/ok.
- [Notifica ai motori 47709242587](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47709242587): riuscita; non dimostra indicizzazione o citazioni IA.
- Controllo manuale del sito pubblico: revisione .22 presente, abaco ingrandibile e chiusura con Escape, Guida raggiungibile senza login, ricerca `AG_ABACO_PLANIMETRIA` con risultato corretto.
- La suite estesa [Plugin pages quality 47708827836](https://github.com/andreagiaqui-83/andreagiaqui-83.github.io/actions/runs/47708827836) ha già superato test unitari, browser desktop/mobile, Guida/offline, navigazione, preventivo, moderazione simulata e interazioni plugin locali; al momento di questa annotazione i restanti controlli live sono ancora in corso. Consultare il run per l'esito finale.

Lo svuotamento mirato della cache Cloudflare non è stato eseguito: il controllo automatico delle autorizzazioni non ha potuto completare la revisione per un limite di utilizzo della sessione. Nessuna protezione aggirata. I download pubblici successivi, verificati dal workflow già avviato, mostrano che la cache serve già i nuovi originali. Il secondo script locale di riscaricamento non è stato eseguito per lo stesso limite: non viene contato fra le prove riuscite.

## Limiti aperti

Collaudi desktop nativi Windows/AutoCAD .22, avvio con SmartScreen/Smart App Control attivi e validazione/importazione catastale non eseguiti da questa sessione. Le prove Server/Defender dichiarate dall’autore restano distinte.

I sei file di supporto invariati del manifest sono stati verificati sui byte del repository; il workflow pubblico controlla il manifest e i quattro originali principali, ma non riscarica singolarmente quei sei file. Il riscontro integrale pubblico di questi ultimi resta da completare. Nessun servizio a pagamento attivato.
