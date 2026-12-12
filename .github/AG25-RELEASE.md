# AG CAD Tools 2.5 — setup 2.5.0.22, 6 dicembre 2026

Per ogni aggiornamento applicare le [regole permanenti sulle prove GitHub Actions e sulla pubblicazione](ACTIONS-STORAGE.md).

Pubblicazione autorizzata dal prompt originale fornito dall’autore. Pagina unica `/ag-cad-tools/`, nome pubblico **AG CAD Tools 2.5**, infrastruttura gratuita esistente. Non ricompilare, eseguire o modificare l’installer, non pubblicare sorgenti del plugin o tavole private.

## Originali approvati

| File sotto `/downloads/ag-cad-tools/` | Byte | SHA-256 |
| --- | ---: | --- |
| `AG_CAD_Tools_2.5_Setup.exe` | 58384896 | 93df6f7d89108cf7703f11d760c519e960f127e065cc5bfd8cb52f6ce93d1448 |
| `AG_CAD_Tools_Help.html` | 2465253 | a028e6f50a4dbd2dcfd1ea9bc7ed134d5bf9ee77a6536f7baea9030737500378 |
| `Guida_AG_CAD_Tools_2.5.html.download` | 2465253 | a028e6f50a4dbd2dcfd1ea9bc7ed134d5bf9ee77a6536f7baea9030737500378 |
| `AG_CAD_Tools_2.5_Windows_x64.zip` | 55112568 | c91d30837a0378eb041d35406c3346ef72d5b776cebc2a3c764f771dba1b9109 |

Lo ZIP è l’originale rinominato, non ricompresso. La Guida online e quella offline sono entrambe identiche all’HTML ricevuto. **Questa richiesta esplicita sostituisce le precedenti istruzioni di aggiungere menu, footer, metadati o correzioni editoriali nella Guida web.** Registrata come `kind: artifact`, è esclusa dai generatori del sito e verificata separatamente per integrità, collegamenti, comandi, ricerca e layout. Il pulsante offline conserva `download="Guida_AG_CAD_Tools_2.5.html"`.

### Integrità della Guida in produzione

Su `andreagiaquinto.it` l'eccezione per l'offuscamento email tutela i tre documenti HTML della release (Guida, Compatibilità e Sostieni). Dal 12 dicembre 2026 una seconda regola esclude dall'inserimento automatico di Cloudflare Web Analytics soltanto il percorso esatto `/downloads/ag-cad-tools/AG_CAD_Tools_Help.html`. Le visite a questo documento non vengono misurate da quello script. Conservare il monitoraggio delle altre pagine e il tracciamento dei clic sul sito.

Per ogni rilascio confrontare con l'originale anche la risposta HTML ricevuta aprendo la Guida dai pulsanti su desktop e mobile. Un controllo con il solo fetch può non rilevare le modifiche apportate durante la navigazione. Eseguire `node .github/scripts/check_download_buttons.cjs` insieme ai controlli degli originali e alla prova offline. Non eliminare script dal corpo della risposta prima del confronto. Se il percorso cambia, verificare la copertura delle regole senza estendere automaticamente le eccezioni.

### Trasferimento degli originali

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

Distinguere controlli setup su Windows Server 2022/2025, prove geometriche fuori AutoCAD, riscontri nativi dell’autore sulla **2.5.0.15 / AutoCAD 2027 italiano**, e collaudi desktop **2.5.0.22 ancora aperti**. Il campione DOCFA di cinque serramenti non è una misura generale di accuratezza. Nessuna certificazione Autodesk o della pratica.

## Verifiche

- `npm test`: integrità originali, struttura e collegamenti, FAQ visibili/JSON-LD, funzioni esistenti, consenso e misurazione senza invii reali.
- `scripts/qa-ag25-release.cjs local|live`: Chromium, Firefox e WebKit a 320/390/1440 px, selettore tastiera, scala stabile, zoom/chiusura/focus, galleria aggiuntiva, DOCFA e Home. Guida: 133 schede, quattro riquadri sostegno, ancore AG_DOCFA/AG_CONFRONTA_STATI e ricerca «angolo inferiore sinistro del riquadro» / «DWG disordinato».
- Audit generale sulle pagine del sito; la Guida originale ha controlli dedicati, non assume il menu comune.
- `scripts/verify-published-downloads.cjs`: download integrali con cache normale e bypass cache, dimensioni e SHA-256 anche della Guida web.
- Checkpoint e risultati effettivi: `docs/AG2522-PUBLICATION-20261206.md`.

## Schede e verifiche aggiunte nella .22

- Abaco planimetria (AG_LOCALI_SUPERFICI, alias AG_ABACO_PLANIMETRIA): selezione di pianta, testi e infissi; campi scelti; n.d. per dati mancanti. Tabella statica, limite iniziale 90%, inserimento superiore sinistro e fallback tabella semplice/blocco. Ricalcolo ripetendo la selezione. Prospetti conserva la procedura RAI precedente.
- Controlla disegno: unità e tolleranza, raccordi, infissi e sovrapposizioni; layer non stampabile AG_VERIFICHE e Pulisci. Correzioni decise dall’utente.
- Area vano: superficie netta con fori, contorno facoltativo; nuovo AG_CONTORNI_VANI congelato/non stampabile, stato esistente preservato. Distinto da Misura e annota aree.
- Immagini originali approvate WebP/SVG con ingrandimento: abaco (ricostruzione grafica dai dati DXF), controllo disegno (simulazione), area vano e barra Tavole e superfici autentica con 13 pulsanti. Non presentarle come schermate native di AutoCAD.
- 118 voci catalogo, 133 schede Guida; 132 pulsanti standard e principali, 27 tematici, 159 nelle 11 barre. 75 gruppi / 221 operazioni, 5.131 blocchi / 100 categorie invariati. Alias non contati separatamente.
- Ricerca delle sette frasi del prompt e apertura delle ancore canoniche/alias dopo chiusura dei dettagli. Guida scaricata dal pulsante, confronto integrale con originale e prove file locale con rete disattivata nei tre browser.
- Defender codice 0 su EXE e cartella installata nelle macchine Windows Server di prova, secondo il rapporto dell’autore. Setup senza Authenticode: possibili avvisi/blocchi SmartScreen o Smart App Control. Non suggerire disattivazioni, eccezioni o di ignorare blocchi. Mostrare SHA-256 e Get-FileHash. Windows 10 fuori supporto standard dal 14 ottobre 2025, distinto dalla matrice di destinazione AutoCAD.
