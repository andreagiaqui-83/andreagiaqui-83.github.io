# AG CAD Tools 2.5 — setup 2.5.0.17, 6 dicembre 2026

Pubblicazione autorizzata dal prompt originale fornito dall’autore. Pagina unica `/ag-cad-tools/`, nome pubblico **AG CAD Tools 2.5**, infrastruttura gratuita esistente. Non ricompilare, eseguire o modificare l’installer, non pubblicare sorgenti del plugin o tavole private.

## Originali approvati

| File sotto `/downloads/ag-cad-tools/` | Byte | SHA-256 |
| --- | ---: | --- |
| `AG_CAD_Tools_2.5_Setup.exe` | 57877504 | f785a0b391a4225329684045c31382db5036cb8153c87cbcf4dbbb1f1786075c |
| `AG_CAD_Tools_Help.html` | 2444607 | 35b939e1cd3e9ac828fd2f66c39010a3d49dd9b26688e34f3f7870d4b2e5e528 |
| `Guida_AG_CAD_Tools_2.5.html.download` | 2444607 | 35b939e1cd3e9ac828fd2f66c39010a3d49dd9b26688e34f3f7870d4b2e5e528 |
| `AG_CAD_Tools_2.5_Windows_x64.zip` | 54616116 | 1d041e165e9cd79d98c11aaefefadf5648e146e5ef4db6ffd10a2003ecc23c0d |

Lo ZIP è l’originale rinominato, non ricompresso. La Guida online e quella offline sono entrambe identiche all’HTML ricevuto. **Questa richiesta esplicita sostituisce le precedenti istruzioni di aggiungere menu, footer, metadati o correzioni editoriali nella Guida web.** Registrata come `kind: artifact`, è esclusa dai generatori del sito e verificata separatamente per integrità, collegamenti, comandi, ricerca e layout. Il pulsante offline conserva `download="Guida_AG_CAD_Tools_2.5.html"`.

La regola Cloudflare `Originale Guida AG CAD Tools`, ID `00aa2a3b68ed45e3ba3fac08b821e284`, disattiva esclusivamente Email Obfuscation sull’host `andreagiaquinto.it` e sul percorso esatto della Guida web, per conservarne l’impronta. Nessuna modifica generale alle protezioni o al tracking.

Il trasferimento GitHub in parti usa il workflow già esistente. Prima della sostituzione controlla hash e dimensione di tutti gli originali, e l’hash della precedente versione se esistente. Rimuove tutte le parti prima del merge. Una differenza inattesa interrompe la sostituzione.

## Contenuti e tavole

- Conservare quattro esempi di strumenti, BlockHub (5.131 blocchi / 100 categorie), Ribbon, bacheca, moderazione, consenso e tracciamenti.
- Crea muro: percorso, assi e stratigrafico; quest’ultimo 1–128 strati lungo un segmento sul layer corrente. Il riepilogo legacy interno alla Guida originale conserva riferimenti incoerenti a tre strati/percorso: segnalati come difetto alla fonte, senza alterare l’HTML autorizzato. La pagina prodotto riporta il comportamento corretto.
- Nuove tavole anonime tratte da geometrie DXF e motore di confronto, **non schermate di AutoCAD**. Nessun indirizzo, cliente, identificativo catastale o disegno completo scaricabile.
- Primo piano: selettore Fatto / Progetto / Comparativo, stessa scala e centro, comparativo predefinito. Piano terra e due retini tangenti in un vertice nel gruppo espandibile. Nessun ritaglio o ridisegno. Ingrandimento SVG, dimensione originale e ritorno del focus.
- Confronta stati: progetto prima del fatto; stessa scala/orientamento; traslazione automatica con riferimento manuale nei casi ambigui; punto di inserimento superiore sinistro; demolizioni gialle, costruzioni rosse, invariato grigio. Due retini separati da 0,200 e 0,315 m², totale 0,515 m², impronta delle murature.
- AG_DOCFA: copia modificabile nel Modello del DWG, calibrazione, esclusioni, indizi P/F/PF, Mantieni originale in caso incerto, classificazione manuale, più schede, inserimento dall’angolo inferiore sinistro. Porte due linee e taglio, finestre tre, portefinestre tre e taglio; luce conservata. Confini come LINE separate. Salvataggio DXF, importazione, poligonazione e pratica sono passaggi separati.
- La nuova schermata intera del setup indica AutoCAD non rilevato su Windows Server: mantenere la didascalia. I ritagli originali delle schede 12 e 14 sono mostrati separatamente. La Home usa il comparativo reale.

## Compatibilità e perimetro delle prove

AutoCAD completo IT/EN: 2024–2025 su Windows 10 dalla 1809 o 11 x64; 2026 su Windows 10/11 x64; 2027 su Windows 11 x64. Plugin e Guida italiani, setup privo di firma Authenticode.

Distinguere controlli setup su Windows Server 2022/2025, prove geometriche fuori AutoCAD, riscontri nativi dell’autore sulla **2.5.0.15 / AutoCAD 2027 italiano**, e collaudi desktop **2.5.0.17 ancora aperti**. Il campione DOCFA di cinque serramenti non è una misura generale di accuratezza. Nessuna certificazione Autodesk o della pratica.

## Verifiche

- `npm test`: integrità originali, struttura e collegamenti, FAQ visibili/JSON-LD, funzioni esistenti, consenso e misurazione senza invii reali.
- `scripts/qa-ag25-release.cjs local|live`: Chromium, Firefox e WebKit a 320/390/1440 px, selettore tastiera, scala stabile, zoom/chiusura/focus, galleria aggiuntiva, DOCFA e Home. Guida: 131 schede, quattro riquadri sostegno, ancore AG_DOCFA/AG_CONFRONTA_STATI e ricerca «angolo inferiore sinistro del riquadro» / «DWG disordinato».
- Audit generale sulle pagine del sito; la Guida originale ha controlli dedicati, non assume il menu comune.
- `scripts/verify-published-downloads.cjs`: download integrali con cache normale e bypass cache, dimensioni e SHA-256 anche della Guida web.
- Checkpoint e risultati effettivi: `docs/AG2517-PUBLICATION-20261206.md`.
