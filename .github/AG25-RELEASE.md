# AG CAD Tools 2.5 — pubblicazione autorizzata del 5 dicembre 2026

Pagina unica: `/ag-cad-tools/`. Revisione del setup: **2.5.0.9**. Usare soltanto l’infrastruttura gratuita esistente. Non ricompilare l’EXE e non pubblicare il repository di sviluppo.

## Originali approvati

| File | Byte | SHA-256 |
| --- | ---: | --- |
| AG_CAD_Tools_2.5_Setup.exe | 57557504 | 16c19d7c5afaef6b5a77a231e0192758c2ef789dc6ae31bd5a541edf0642c8a6 |
| Guida_AG_CAD_Tools_2.5.html | 2443605 | 48aebfff4dffa2e0e5c9ea21db3d7a483636f510a7939f4081a17fd307433ae0 |
| AG_CAD_Tools_2.5_Windows_x64.zip | 54312371 | 21fd5d2e9bc73f262d267e4f95d6a4649f8135311923054982c5181132e76412 |

Tutti sotto `/downloads/ag-cad-tools/`. La Guida originale è servita come `Guida_AG_CAD_Tools_2.5.html.download`: il pulsante `download="Guida_AG_CAD_Tools_2.5.html"` la salva con il nome HTML originale, senza trasformazioni editoriali o aggiunte del sito. La copia web all’URL storico `AG_CAD_Tools_Help.html` mantiene contenuti, ricerca, intestazione blu, schede e quattro riquadri di sostegno, con CSS circoscritto e navigazione/footer comuni. Nella copia web è corretto il riferimento residuo alla build di installazione 2.4-A14 e il link interno `#strumenti` punta direttamente al campo di ricerca; i vecchi alias in ingresso restano gestiti dalla Guida. L’originale offline e quello nello ZIP restano byte-identici.

## Correzione esplicita dell’autore

**Muro stratigrafico crea da 1 a 128 strati lungo un segmento, sul layer corrente.** Non descriverlo come strumento limitato a tre strati su layer distinti. Linee e retini sono sul layer corrente; nessuna testata o raccordo automatico, retini non associativi. Questa rettifica prevale sul testo della prima copia del prompt.

## Presentazione e limiti

- Conservare i quattro strumenti storici, gli esempi, i collegamenti alle operazioni reali della Guida e BlockHub: 5.131 blocchi standard, 100 categorie.
- Distinguere 116 voci di catalogo, 75 comandi di gruppo / 221 operazioni, 131 schede e 157 pulsanti in 10 barre.
- Usare le due schermate autentiche fornite dall’autore: installer 2.5 e Ribbon a otto pannelli. Le tavole estratte dalla galleria del setup illustrano casi d’uso e non sono schermate di AutoCAD. Gli schemi SVG spiegano soltanto la geometria indicata.
- Compatibilità prevista: AutoCAD completo 2024–2026 / Windows 10 o 11 x64; 2027 / Windows 11 x64; host italiano o inglese. Plugin e Guida italiani. Non estendere i riscontri AutoCAD 2027 italiano/Windows 11 a tutta la matrice. Setup senza firma Authenticode.
- Conservare i limiti delle singole funzioni, soprattutto terreno già triangolato, coordinate KML, geometrie ammesse nel confronto e importazione DOCFA ancora da verificare.
- Roadmap: casi reali, correzioni, più configurazioni verificate e prova d’importazione DOCFA. Nessuna 2.6, data o funzione promessa senza conferma.
- Bacheca, moderazione, contatti, sostegno volontario, marchi e licenze restano invariati. Nessun invio reale durante i test.

## Verifiche di rilascio

`npm test` include integrità dei tre originali, ancore raggruppate e ricerca per attività. Il clic EXE 2.5 deve emettere `plugin_installer_download` solo dopo consenso, con nome/versione e senza URL o dati personali. I report esistenti gestiscono dinamicamente il nome della nuova versione.

`scripts/qa-ag25-release.cjs local|live` controlla Chromium, Firefox e WebKit a 320, 390 e 1440 px, pagina/Home, Muro stratigrafico, Confronta stati, ricerca “DWG disordinato” → Appiattisci Z=0, 131 schede e quattro riquadri di sostegno. Le altre verifiche del sito controllano layout, accessibilità, menu, immagini e moduli simulati. `scripts/verify-published-downloads.cjs` riscarica i tre originali e confronta dimensioni e SHA-256. I test del sito non sono collaudi nativi del plugin in AutoCAD.

Rettifica editoriale nella copia web: anche la sintesi Crea muri e i riferimenti di Converti assi in muri riportano 1–128 strati lungo un segmento sul layer corrente. Le opzioni AGAR che richiedono i collegamenti dei vecchi percorsi stratigrafici sono indicate come riferite ai muri storici. Questi passaggi erano rimasti incoerenti nel file originale, che è conservato intatto per rispettare gli hash autorizzati.

## Revisione degli esempi richiesta il 5 dicembre 2026

La sezione si intitola «Alcuni esempi di strumenti utili di AG CAD Tools», senza le precedenti diciture sugli strumenti storici. Ordine: Crea muro (percorso, assi e stratigrafico), Solidi tra profili chiusi (anche piani non paralleli e polilinee 3D non planari), Chiudi polilinee 2D e 3D, Estrai faccia da solido. Conservare limiti e collegamenti alla Guida. Il confronto grafico semplificato da 96 a 100 m² è ritirato dalla pagina e sostituito da «Esempio in costruzione»: attendere il nuovo caso preparato dall’autore nel progetto del plugin.
