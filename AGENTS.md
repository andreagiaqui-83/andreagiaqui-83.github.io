# Regole permanenti per il sito

Le modifiche richieste dall’utente devono conservare e sviluppare tutte le ottimizzazioni già implementate: SEO, coerenza con le campagne Google Ads, conversioni e consenso, prestazioni, accessibilità e impaginazione responsive da PC a tablet e smartphone. Controllare grafica, grammatica, ortografia e sintassi dei testi italiani.

- La homepage è la landing dei servizi; `/lezioni-autocad/` è una landing separata, con istruzioni proprie. Conservare collegamenti, ancore usate negli annunci, parametri di attribuzione e distinzione degli eventi di conversione.
- Per i servizi, `service_quote_success` scatta solo dopo l’invio riuscito. Non alterare raccolta del consenso o protezione dei dati nei tracciamenti.
- Nel Preventivo online, per gli edifici e in particolare per le nuvole di punti, sono ammessi indirizzo fisico, coordinate geografiche e link Google Maps/Google Earth; restano facoltativi e non vanno inviati ai sistemi di misurazione. Nel modulo storico mantenuto solo per compatibilità preservare i contratti esistenti. Allegati e dettagli restano facoltativi.
- Conservare nomi/ID dei campi e contratti con il backend, salvo una modifica funzionale esplicitamente richiesta. Verificare gli invii con test simulati, senza produrre richieste o recensioni reali.
- Descrivere la compatibilità CAD/BIM con formati e versioni concordati; non promettere compatibilità universale o conservazione integrale di ogni funzione nativa. Incoraggiare materiali complementari pertinenti e disponibili, senza renderli obbligatori.
- Sincronizzare FAQ visibili e dati strutturati. Conservare canonical, metadati, gerarchia dei titoli, immagini ottimizzate e regole in `.github/SERVICES-PUBLICATION.md`.
- Prima della pubblicazione, eseguire le verifiche pertinenti già presenti e controllare le aree modificate alle larghezze desktop e mobile; verificare che i link legali siano allineati. Aggiornare build e versione CSS quando necessario.

## Footer comune e pagine dei progetti — direttiva del 27 settembre 2026
- Tutte le landing pubbliche, le guide web e le pagine di servizio usano il footer comune in `partials/site-footer.html` e `assets/site-footer.css`. Eseguire `node scripts/sync-site-footer.cjs` dopo una modifica al componente; conservare il contenuto HTML statico e i collegamenti accessibili senza JavaScript. Aggiungere al generatore le nuove pagine pubbliche.
- Identità: Andrea Giaquinto, **Disegnatore CAD e BIM**. Telefono +39 333 724 0544, email andrea.giaqui@gmail.com, WhatsApp e Facebook con icone e link verificati (nessun pulsante LinkedIn nel footer); navigazione incrociata, privacy, preferenze cookie e diritti. Non inventare recapiti, partita IVA o profili.
- Anche il modulo recensioni delle lezioni resta sempre visibile, senza riquadri richiudibili. Conservare IDs, consenso e invio separato dalle richieste di lezione.
- I visual dei plugin devono essere professionali e realistici, ottimizzati per dispositivo. Le illustrazioni non vanno presentate come schermate autentiche o lavori consegnati. Su richiesta dell’utente, usare didascalie descrittive senza diciture «illustrativa» o riferimenti all’IA. Non modificare gli installer per un intervento sul sito.
- Per SEO e ricerca IA: contenuti HTML accessibili, navigazione crawlable, canonical, sitemap e dati strutturati aderenti ai testi. Non promettere indicizzazione, citazioni o ranking; non aggiungere testo nascosto o istruzioni rivolte ai crawler.

## Continuità e navigazione — direttiva del 30 settembre 2026
- Conservare la baseline avanzata delle quattro landing e le tariffe pubblicate. Non estendere la tariffa di 10 € a video, walkthrough o pacchetti; tali attività sono concordate nel preventivo.
- Il footer non include «Seguimi su LinkedIn». Conservare gli altri contatti e i riferimenti all’identità nei dati strutturati, salvo nuova richiesta.
- Eliminare nelle didascalie «immagine illustrativa», formule equivalenti e riferimenti all’IA. Distinguere comunque stato attuale e proposta; non presentare un render come lavoro già realizzato.
- Ogni pagina pubblica resta registrata in `scripts/site-pages.json`. Le landing secondarie usano il menu globale e non mostrano più il pulsante/breadcrumb Home ridondante. La direttiva finale del 4 ottobre rimuove anche i ritorni di guide e rapporti: usare il menu globale statico, senza `history.back()` o referrer.
- Dopo aggiunte o aggiornamenti eseguire `node scripts/sync-page-navigation.cjs` e `node scripts/sync-site-footer.cjs`; registrare tutte le nuove pagine HTML, escluse soltanto verifiche di proprietà e frammenti di template. I test devono essere superati prima della pubblicazione; ogni pagina deve avere le dieci destinazioni globali valide e nessun pulsante di ritorno ridondante.
- Home: render e planimetrie commerciali si rivolgono anche ad agenzie, property manager, proprietari, imprese e piccoli studi. Preservare gli altri servizi tecnici, i quattro stili e la quinta proposta. Le nuove preferenze visuali usano il contratto esistente `Render_viste[]`: non modificare nomi/ID o backend senza necessità.

## Richieste guidate — aggiornamento del 30 settembre 2026
- Dal carosello recensioni della home, il link «Lascia la tua recensione» porta a `#lascia-recensione`, senza invii né eventi lead.
- Specifiche CAD/BIM: mantenere `Indicazioni_output`, con istruzioni pertinenti alle selezioni attive; template esistenti conservati subito dopo.
- «Altro» nei render apre `Render_personalizzato`; Disegno meccanico apre `Indicazioni_disegno_meccanico`; «Altro / da valutare» apre `Richiesta_personalizzata`. Ogni nuovo testo è facoltativo, massimo 3000 caratteri, validato anche dal backend.
- Nascondere e disabilitare i campi inattivi senza cancellarne il testo nella pagina; riattivarli con le scelte precedenti. Nessun autofocus al cambio servizio; ripristino dopo errore e azzeramento solo dopo invio confermato.
- La landing Lezioni AutoCAD non usa più il breadcrumb «Home / Lezioni AutoCAD»: la navigazione avviene tramite l’header globale statico, disponibile anche senza JavaScript.

## DOCFA e navigazione Home — 30 settembre 2026
- Planimetrie DOCFA apre `docfaPreferences` con il campo `Indicazioni_planimetria_DOCFA`: facoltativo, massimo 3000 caratteri, validato e trasmesso soltanto per il servizio attivo. Conservazione temporanea in pagina, esclusione quando deselezionato, reset soltanto dopo invio riuscito. Nessun dato catastale nei tracciamenti.
- Il servizio DOCFA è supporto grafico al professionista, non una pratica completa con firma e presentazione. Chiedere dati identificativi, rilievo e riferimenti pertinenti, senza richiedere credenziali o documenti d’identità. Per testi e aggiornamenti consultare le fonti annotate in `.github/DOCFA-CONTENT-SOURCES.md`.
- Le landing non mostrano pulsanti Home aggiuntivi. `sync-page-navigation.cjs` rimuove i breadcrumb Home dalle landing; guide e report usano anch’essi il menu globale senza ritorni aggiuntivi. Non introdurre varianti locali concorrenti.

## Struttura del sito — 3 ottobre 2026
- Navigazione globale statica tramite `scripts/sync-site-header.cjs`, con 10 destinazioni, inclusi Preventivo online e Disegnatore online. Sulle landing il menu globale è il riferimento principale; evitare header duplicati visibili. Eseguire i tre sincronizzatori (ritorni, footer, header) e controllare anche senza JavaScript.
- AG CAD Tools 2.0 sostituisce la landing Express Tools; URL precedente mantenuto con collegamento al nuovo progetto e canonical coerente. Archivio Express non promosso per download correnti. La chiave backend `express-tools` conserva la bacheca storica sotto il nome AG CAD Tools.
- BlockHub CAD resta in aggiornamento senza download fino a rilascio autorizzato. Contatti ha endpoint privato `/api/contact`, distinto da preventivi e lezioni, senza conversioni commerciali. Proposte con link passano dal modulo privato; i commenti pubblici restano moderati.
- Portfolio web e PDF mostrano chiaramente lo stato di aggiornamento; non inserire progetti fittizi. Recensioni approvate ordinate dalla più recente; date non fornite e voti non vanno inventati. Vincenzo G. è una testimonianza sulle lezioni, non sui servizi CAD.
- Tariffe CAD 0,20 e 0,30 €/m² lordo complessivo dei piani trattabili secondo fabbricato, anche al ribasso. Render e piante Interior Design a partire da 10 € per elaborato; numero, complessità e altre attività concordati nel preventivo. FAQ visibili e JSON-LD allineati.

## Superfici per il Preventivo online — 4 ottobre 2026
- Tutti i calcoli basati sui metri quadrati usano la **superficie lorda complessiva dei piani effettivamente interessati dall'incarico**, già sommata tra i piani e misurata al lordo delle murature. Non moltiplicare mai nuovamente tale valore per il numero dei piani.
- Dalla superficie lorda vanno esclusi balconi, terrazzi, cortili, giardini, aree esterne, porticati o logge aperte e altre pertinenze/accessori esterni, salvo che siano essi stessi oggetto della lavorazione richiesta. Eventuali opere esterne restano richieste distinte e non devono alterare la superficie lorda dei piani.

## Navigazione e portfolio — 4 ottobre 2026
- Sulla homepage deve essere visibile un solo header/menu principale. L'eventuale header locale storico non deve comparire né creare un secondo menu su smartphone; la homepage non contiene più il vecchio `topbar` locale.
- Su smartphone il menu globale si apre come pannello verticale a larghezza utile, con scorrimento interno se necessario, chiusura su link/Escape/click esterno e blocco dello scroll della pagina durante l'apertura.
- Le landing secondarie non mostrano pulsanti/breadcrumb Home ridondanti. Anche guide e report non mostrano ritorni aggiuntivi alla pagina madre.
- Nella home, «Strumenti per il tuo AutoCAD» è una sezione visivamente separata dal portfolio, con titolo più grande, margine superiore e separatore dedicato.

## Backend Preventivo online — 4 ottobre 2026
- La pagina `/preventivo/` usa esclusivamente il Worker esistente `cad-bim-preventivi.andrea-giaqui.workers.dev`: sessione firmata, token, upload a `/api/upload/{sessionId}` e invio a `/api/submit`. Non introdurre endpoint paralleli non verificati.
- Il backend accetta sia i valori storici di `Output[]` sia i servizi del nuovo preventivatore (CAD 2D/3D, Revit/BIM, Scan to CAD/BIM, computi, DOCFA, meccanica, planimetrie commerciali/3D, render, virtual staging, Interior Design, video/walkthrough e Altro).
- `service_quote_success` può essere emesso anche dalla pagina `preventivo`, ma soltanto dopo una risposta positiva del backend con requestId UUID; nessun dato personale, importo o contenuto dei campi va inviato a GA4.
- La copia email al cliente è facoltativa e viene tentata soltanto se richiesta; un eventuale errore della copia non deve invalidare la richiesta principale. La UI deve mostrare un fallback onesto alla copia stampabile/PDF.
- La copia stampabile della stima resta informativa, con filigrana e disclaimer; non è un preventivo definitivo né un documento da firmare o accettare.

## Revisione finale cumulativa — 4 ottobre 2026
- Ordine unico di header e footer: Servizi, Preventivo online, Disegnatore online, Lezioni AutoCAD, YQArch Italiano, AG CAD Tools, BlockHub CAD, Portfolio, Recensioni, Contatti. L'HTML resta utilizzabile senza JavaScript. Mobile: pannello scorrevole, Escape/link/esterno chiudono, focus visibile.
- La home mantiene prezzi iniziali sintetici, trattabilità anche al ribasso e rinvio al Preventivo; la nuova landing `/disegnatore-online/` presenta la collaborazione esterna con responsabilità e confini chiari. PDF tecnici gratuiti; catalogo distinto.
- Nessun controllo Home/Torna/breadcrumb in landing, guide e report. Eseguire i sincronizzatori navigazione, header e footer; devono essere idempotenti anche con `--check`. Aggiornare i checksum dei documenti web senza modificare gli archivi software.
- Il preventivatore conserva la configurazione economica. Testare formule singole, combinazioni, minimi, Scan, computi, catalogo, fallback manuale e invio. Escludere i campi inattivi, preservare valori al cambio, congelare il payload durante invio/retry; una conferma incompleta non è successo.
- Nuvole, localizzazione facoltativa e catalogo devono essere effettivamente visibili quando pertinenti. Non usare una regola CSS generale che nasconda tutte le schede dettagli. Il PDF stampa riferimento, dati principali, filigrana e limiti; non è un'offerta firmabile.
- La Ribbon AG è lo screenshot originale PNG fornito dall'utente; nessuna interfaccia inventata. Recensioni: visual di contesto senza clienti, stelle o testimonianze fittizie. Contatti: piccolo ritratto reale, collaborazione online in Italia, senza affermazioni territoriali.
- Il sito pubblico non usa Gmail API. La policy dell'app privata CAD/BIM JobMailer è separata in `/cad-bim-job-mailer/privacy/`, `noindex,nofollow`, esclusa da sitemap e menu. Il vecchio deep link privacy con hash resta compatibile.
- Per questa revisione verificare Chromium, Firefox e WebKit alle larghezze 320, 360, 375, 390, 393, 412, 430, 600, 768, 820, 1024, 1366, 1440, 1920 (800 e 1280 aggiuntive). Nessun invio reale nei test. Pubblicare solo dopo CI pertinente verde e verificare i file online.

- Associazione dei profili Maps confermata dall'utente il 4 ottobre 2026: `https://share.google/jGcqtu9IW1WccgA6V` = Locate Varesino (CO); `https://share.google/w1R3HKoVL3Cqr5KmB` = Cosenza (CS). Nel footer ordine Cosenza, poi Locate Varesino, con etichette complete «Vedi il mio profilo Google Maps di …». Non dedurre le zone operative dai profili.

## Direttiva prevalente — 7 ottobre 2026
- Il menu globale raggruppa YQArch Italiano, AG CAD Tools e BlockHub CAD in un’unica voce «Plugin per AutoCAD», con sottomenu accessibile anche senza JavaScript. Le dieci destinazioni restano presenti; nel footer possono rimanere link diretti.
- Eliminare i due profili Google Maps da tutti i footer. Mantenerli soltanto nel contenuto della pagina Contatti, invertiti su esplicita correzione dell’utente: `https://share.google/jGcqtu9IW1WccgA6V` = Cosenza (CS); `https://share.google/w1R3HKoVL3Cqr5KmB` = Locate Varesino (CO). Questa associazione sostituisce quella errata del 4 ottobre.
- Pubblicazione autorizzata di BlockHub CAD 1.23 definitiva BH-123-FINALE, installer approvato byte-identico. Aggiornare landing, homepage, FAQ, dati strutturati e manifest con download attivo; non pubblicare candidature AG CAD Tools non approvate.

## Preventivi e digitalizzazione CAD/BIM — 10 ottobre 2026
- La pagina Preventivo offre subito due percorsi: contatto diretto per un preventivo personalizzato, con email e WhatsApp visibili, oppure simulazione indicativa nel modulo sottostante. Conservare recapiti, consenso e distinzione fra clic di contatto e invio riuscito.
- La homepage presenta il servizio da carta, PDF e immagini a DWG/DXF AutoCAD e RVT Revit prima della sezione nuvole di punti. Ridisegno CAD e modellazione BIM sono lavorazioni concordate sui dati disponibili, senza promessa di conversione automatica o precisione indipendente dai materiali.
- Immagini pertinenti ottimizzate per dispositivo, didascalie descrittive e testo alternativo. Non presentare i visual come progetti consegnati o schermate software reali. Tariffe, formule, campi, endpoint, plugin e navigazione restano invariati.

## Ribbon AG CAD Tools — 11 ottobre 2026
- Nella pagina AG CAD Tools non mostrare mai la dicitura della versione didattica/non commerciale presente nella barra del titolo dello screenshot sorgente. Presentare soltanto la scheda Ribbon e i comandi autentici, escludendo barra del titolo, menu superiore e area di disegno.
- Anche la vista ingrandita deve usare lo stesso ritaglio, senza collegamenti o file pubblici che aprano lo screenshot integrale. La risorsa SVG autonoma mantiene il ritaglio anche quando viene aperta direttamente; lo screenshot sorgente completo resta recuperabile nella storia Git. Conservare icone, etichette e proporzioni originali; niente ricostruzioni dell’interfaccia. Ingrandimento e scorrimento devono funzionare anche senza JavaScript.

## Direttiva prevalente del 15 ottobre 2026 — pagina unica e richiesta semplice
Questa direttiva esplicita di Andrea sostituisce le indicazioni storiche incompatibili sopra.
- Una sola landing plugin: `/ag-cad-tools/`, voce globale esatta «Plugin AG CAD Tools». Header/footer hanno otto destinazioni dirette. Le vecchie landing YQArch, BlockHub e Express sono ponti noindex verso le sezioni pertinenti, con canonical della pagina unica; mantenere archivi e URL storici senza promuoverli come release correnti.
- Pubblicare soltanto l’installer AG CAD Tools 2.2 approvato dall’autore: 51.700.736 byte, SHA256 `42f7cc51d4ef4bbf1931bd08bbfe64e33e41e7142c987b2fbe7c40d1737192c3`. Non ricompilarlo o modificarlo. Include BlockHub (solo questo nome nelle prose attuali), 219 strumenti AG, 2 servizi e 20 accessi a comandi nativi (241 schede), 16 categorie AG più BlockHub. La nuova Ribbon autentica include BlockHub e non contiene la barra del titolo educativa.
- BlockHub: 4.029 asset con anteprime, inclusi 153 blocchi dinamici; non chiamare dinamica l’intera libreria. YQArch è spiegato soltanto come riferimento della futura integrazione di funzioni analoghe indipendenti: non è incluso nella 2.2. Il repertorio Express Tools è riproposto con implementazioni AG proprie, non componenti Autodesk né garanzia di identica implementazione in ogni caso.
- Compatibilità dichiarata AutoCAD completo Windows x64 2024–2027. Riferimento verificato dall’autore: 2027 italiano/Windows 11. Non estendere la prova a tutte le versioni, lingue o funzioni. La copia web della guida può aggiornare nome/stato di pubblicazione; preservare schede, limiti e licenze. Sincronizzare gli hash con `sync-download-checksums.cjs` (file corrente 2.2).
- Render e Interior Design: da 0,10 €/m² di superficie lorda complessiva. Restano le tariffe CAD 0,20/0,30 e le regole della superficie complessiva (nessuna moltiplicazione ulteriore per piani). Non estendere la tariffa render a video o altre prestazioni.
- `/preventivo/`: mantenere il riquadro blu e i contatti diretti, sostituire il simulatore con un solo modulo: selezione multipla elaborati, file di qualsiasi formato pertinente, link cloud, note e recapiti. Nome/email/consenso e almeno un elaborato obbligatori; materiale, telefono e note facoltativi. Andrea risponde via email con preventivo personalizzato. Nessun calcolo/stima automatica nel nuovo percorso.
- Preservare sessione firmata, upload privato con dimensione reale, 90 MiB/file e 500 MiB totali, idempotenza e UUID di conferma; ammettere anche formati nuvola di punti entro i limiti, consigliando cloud per materiale grande. Mantenere compatibilità del backend con moduli storici, distinguendo la copia email della richiesta dalla vecchia stima automatica. Solo conferma positiva con UUID atteso genera `service_quote_success`; niente dati personali/materiali nei tracciamenti.
- Disegnatore online: titolo «I vantaggi del disegnatore online», vantaggi economici e lavoro remoto, documentazione fiscale secondo regime applicabile senza inventare partita IVA o regime. Email e WhatsApp con pulsanti accessibili.
- Recensioni: carosello compatto, tutte le testimonianze conservate, approvate più recenti prima; non inventare date. Modulo recensioni sempre disponibile e separato dalle conversioni commerciali.

## Revisione dei contenuti — 15 ottobre 2026, seconda richiesta
- Home: mantenere soltanto i quattro riquadri prezzo e una CTA al Preventivo nella sezione tariffe. Dettagli economici, trattabilità anche al ribasso, superficie lorda e trattamento fiscale sono nella pagina Preventivo. Le tariffe sono compensi netti indicativi; IVA, ritenute e oneri applicabili vengono distinti nel preventivo senza inventare un regime fiscale.
- Le indicazioni sui materiali da carta/PDF/immagini e sulle nuvole di punti sono sintetiche in home e complete nel Preventivo, visibili al selezionare degli elaborati pertinenti. Nessun nuovo campo obbligatorio o passaggio: indirizzo/coordinate e riferimenti restano facoltativi nelle note.
- Disegnatore online include l’invito a chi usa altri software CAD/BIM, con formati di interscambio e limiti concordati. Ambiti ed elaborati sempre espansi e non richiudibili. CTA finale con tre pulsanti di uguale dimensione: preventivo, Email e WhatsApp, affiancati su desktop e adattati su mobile.
- AG significa Andrea Giaquinto. Spiegare in linguaggio semplice la licenza MIT e il suo perimetro limitato ai componenti identificati. Visual installer 2.2 originale dal pacchetto verifiche della release, senza modifiche all’interfaccia o all’EXE.
- Contatti: certificazione personale dichiarata dall’utente Autodesk Certified User (ACU) per AutoCAD; non estenderla a Revit/BIM. Dopo le FAQ, sezione Sostieni i miei progetti con gli stessi destinatari e controlli di copia della pagina AG CAD Tools.

## Rifiniture richieste — 16 ottobre 2026
- La voce Contatti usa lo stesso stile delle altre voci del menu, inclusi hover, focus e pagina corrente; nessuna evidenza verde dedicata.
- Home: tariffe e invito al preventivo riuniti in una sola sezione con quattro prezzi e un unico pulsante. Conservare le ancore `#tariffe` e `#modulo`, ora nello stesso blocco; nessun cambiamento a prezzi, consenso o modulo storico di compatibilità.
- Contatti: prima il profilo Google Maps di Locate Varesino (CO), poi quello di Cosenza (CS), senza cambiare associazione fra URL ed etichetta.
- Sotto il link cloud del Preventivo, promemoria sempre visibile per accompagnare la nuvola di punti con foto interne/esterne, planimetrie e indirizzo fisico, se disponibili. Riferimenti facoltativi, indirizzo nelle note; nessun campo aggiuntivo o obbligo.

## Direttiva prevalente — 16 ottobre 2026, approfondimento economico
- La home mantiene quattro prezzi e il pulsante al Preventivo, aggiungendo soltanto «Costi indicativi e trattabili» e il rimando «Perché conviene un disegnatore online?» alla sezione `/disegnatore-online/#compenso-a-progetto`.
- Nel Preventivo usare «Prezzi indicativi e trattabili», senza «anche al ribasso», con lo stesso rimando. Questa scelta sostituisce le precedenti formulazioni incompatibili; importi, superficie lorda e condizioni fiscali restano invariati.
- Disegnatore online: approfondimento dopo i vantaggi sulla convenienza del compenso a progetto rispetto alle ore, tratto dall’articolo dell’autore. Distinguere lavoro da remoto e criterio di compenso; nessuna promessa di risparmio automatico, tempi o qualità garantiti. Importo stabile per attività e condizioni definite, revisioni incluse esplicite, variazioni concordate prima dell’esecuzione. Lavoro orario utile per esigenze non ancora delimitate.
- Visual editoriale illustrativo, senza presentarlo come un progetto eseguito: varianti WebP 640/1120 px, caricamento differito e dimensioni dichiarate. Tabelle HTML e testo leggibile senza JavaScript, FAQ visibili e JSON-LD allineati.

## Direttiva prevalente — 16 ottobre 2026, convenienza del servizio di Andrea
- La pagina Disegnatore online promuove esplicitamente il servizio di Andrea da remoto e a progetto, con prezzi economici, elaborati curati e collaborazione semplice da documentare. Sostituisce il precedente confronto neutrale fra formule. Eliminare la FAQ «Un disegnatore a progetto costa sempre meno di uno a ore?» sia dal contenuto visibile sia dal JSON-LD.
- Esempio dichiarato dall’autore: casa con 3 piani da 100 m² lordi = 300 m² complessivi; 300 × 0,20 € = 60 € indicativi e trattabili secondo tipologia di edificio e incarico. Comprende nell’esempio le tre planimetrie, pianta della copertura, DWG dettagliato, layer professionali, stili testo/quote/stampa, layout, cartiglio e tavola; PDF tecnici se richiesti. La copertura non aggiunge 100 m² alla base dell’esempio.
- Confronto numerico richiesto: 3/4 ore a 25/45 €/ora danno 75/135/100/180 €. Differenza rispetto a 60 €: da 15 a 120 €, 20% nel caso 3 ore × 25 €. Presentare ore e tariffe come ipotesi esplicite, non misurazioni, media nazionale o preventivo di un concorrente. Comparare compensi sulla stessa base prima degli oneri fiscali; nessuna affermazione di superiorità qualitativa dimostrata sui concorrenti.
- Mettere in evidenza qualità concreta della consegna, standard dello studio, gestione da remoto e ricevuta/fattura secondo regime applicabile, senza inventare regime, partita IVA o detraibilità. Conservare gli attuali prezzi e le condizioni del Preventivo, formati di interscambio, ambiti sempre espansi e CTA finali uniformi.

## Misurazione e collegamenti — 22 ottobre 2026
- Consenso pubblicitario per importazione GA4 coerente tra Home servizi e Preventivo; comportamento della landing Lezioni preservato. Basic Consent Mode: nessuna richiesta Google dopo rifiuto; nessun recupero retroattivo delle interazioni precedenti al consenso.
- Nel Preventivo, `form_view` e `form_start` sono micro-eventi deduplicati con `form_id=online_quote`; soltanto conferma UUID del backend genera `service_quote_success`. `generate_lead` resta distinto per le lezioni.
- Le visite di collaudo possono usare `?ag_test=1`, opt-out dei tag Google limitato alla scheda e conservato in sessionStorage. `?ag_test=0` lo rimuove. Non classificare automaticamente come interno il traffico di Cosenza, Direct, ChatGPT o ricorrente.
- UTM soltanto nei link esterni in ingresso, mai nei collegamenti fra pagine del sito; non inserire dati personali. Guida operativa in `docs/MEASUREMENT-20261022.md`.
- Il report gratuito delle lezioni resta dedicato alla landing e alla campagna configurata. L’estensione `GA4_Site_Events` raccoglie separatamente i due lead e il funnel del Preventivo; dichiarare attiva l’automazione soltanto dopo installazione e verifica in Apps Script. Non convertire errori di lettura in zeri.
- AG CAD Tools conserva la 2.2 approvata, con indice statico compatto. Lezioni: metadati per lezioni private/ripetizioni, senza alterare prezzi o offerta.

## Direttiva prevalente — 23 ottobre 2026, distribuzione unica e metodo di lavoro
- Su richiesta esplicita dell’autore rimuovere dalla distribuzione corrente gli installer e i documenti di YQArch, BlockHub autonomo, Express Tools e AG CAD Tools 2.0. Questa scelta sostituisce le vecchie istruzioni di conservazione degli archivi pubblici. Mantenere soltanto AG CAD Tools 2.2, il suo installer byte-identico, guida, compatibilità, sostegno, mappa dei comandi e licenze pertinenti.
- Le vecchie landing restano ponti verso AG CAD Tools per non interrompere i collegamenti. Anche la vecchia guida Express rimanda alla guida attuale. Non ripubblicare i pacchetti ritirati dai vecchi commit o dai workflow storici.
- BlockHub integrato e la futura roadmap di funzioni analoghe a YQArch restano descritti nella pagina AG CAD Tools; non confonderli con download autonomi correnti.
- FAQ sul metodo nella pagina Disegnatore online: collaborazione con disegnatori esperti, prevalenza della lavorazione manuale, AutoLISP/AG CAD Tools/IA come supporto ad attività ripetitive e controllo professionale. Tempi e costo sono concordati sul materiale; non promettere CAD/BIM completi e corretti in automatico. FAQ visibili e JSON-LD coerenti.
- La rimozione dal ramo corrente e dalle release pubblicate non equivale alla cancellazione della cronologia Git. Non riscrivere la storia o eliminare repository interi durante la normale manutenzione del sito.

## Preventivo online — semplificazione del 23 ottobre 2026
- Nel blocco finale del Preventivo mostrare soltanto un collegamento graficamente evidente alla pagina Disegnatore online, dove restano spiegazione del metodo e FAQ completa. Non duplicare domanda e risposta nel Preventivo né mantenerne uno schema FAQPage senza contenuto visibile. Conservare modulo, tariffe e altre CTA.

## Menu mobile — correzione del 25 ottobre 2026
- Il blocco dello scroll non deve creare un contenitore di scorrimento sul body né ritagliare il pannello del menu: l'header sticky deve restare visibile e azionabile anche dopo lo scorrimento. Bloccare il viewport e preservare la posizione della pagina alla chiusura.
- Verificare posizione e raggiungibilità effettiva di pulsante e link, non soltanto classi e ARIA: apertura ripetuta a inizio, metà e fondo pagina, schermo orizzontale, scorrimento interno, Escape/click esterno e passaggio a desktop. Controllo browser condiviso in `scripts/check-mobile-menu.cjs`, eseguito dall'audit completo su Chromium, Firefox e WebKit.

## Interior Design in Home — direttiva prevalente del 26 ottobre 2026
- Eliminare la sezione autonoma con quattro stili e quinta proposta. Presentare «Interior Design su misura» come voce della sezione render/planimetrie: planimetrie renderizzate e proposte d'arredo sviluppate sulle idee, preferenze e specifiche del cliente, senza numero predefinito di alternative.
- Conservare l'ancora `#interior-design` sulla nuova voce e il collegamento al Preventivo con Interior Design preselezionato. Allineare scheda riepilogativa e dati strutturati; mantenere tariffa da 0,10 €/m² lordo complessivo.
- Rimuovere immagini e stili CSS usati esclusivamente dal vecchio blocco. Preservare il modulo corrente, le compatibilità del modulo storico inerte, i contratti backend e il menu mobile corretto il 25 ottobre. Questa direttiva sostituisce le precedenti indicazioni di mantenere quattro stili e quinta proposta nella presentazione pubblica.

- Rifinitura del 26 ottobre: «Brevi video e walkthrough» è il punto 06 della stessa griglia render, accanto a Interior Design (05) su desktop e in sequenza su mobile. Il costo resta definito nel preventivo.

## Metodo di lavoro — 27 ottobre 2026
- Pubblicata la sezione approvata `#metodo-di-lavoro` in Disegnatore online, dopo il confronto economico, in sostituzione del precedente riepilogo della collaborazione. Cinque passaggi, materiali complementari facoltativi, strumenti e controlli DWG/Revit.
- Conservare la lettura sintetica: passaggi e controlli principali visibili; approfondimenti nativi apribili su IA e verifiche tecniche. Nessun riferimento bibliografico finale. Ambiti sempre espansi, FAQ e relativi dati strutturati invariati.
- CSS circoscritto alla sezione, senza modifiche a menu, footer, consenso o tracciamenti. AutoLISP, AG CAD Tools e IA supportano il lavoro del disegnatore, senza promesse di elaborati automaticamente corretti.

## Revisione autorizzata — 28 ottobre 2026
- Migliorare chiarezza della Home e collegamenti contestuali; preservare consenso, eventi distinti servizi/lezioni, modulo semplice, prezzi e AG CAD Tools 2.2.
- Nessuna nuova pagina servizio. Su successiva indicazione esplicita dell’autore, Portfolio web, PDF e materiali restano invariati fino a quando fornirà nuovi lavori.
- Il collegamento al metodo dal Preventivo arriva a `/disegnatore-online/#metodo-di-lavoro`. Recensioni mantiene il carosello compatto e offre percorsi verso servizi e lezioni.
- Il collaudo del Preventivo in CI intercetta sessione, allegati e invio: non generare richieste/email reali né lead fittizi in GA4. Una conferma visibile non richiede una nuova pagina Grazie.


## 2026-10-29 — Portfolio pubblicato e commenti semplificati

L’utente autorizza la pubblicazione del portfolio web e PDF, superando il precedente congelamento della sezione. La copertina mette in risalto restituzione CAD/BIM e lavori tecnici reali; le planimetrie commerciali restano l’ultima categoria. Dichiarare che la selezione è in continuo aggiornamento, che gli incarichi seguono specifiche dei professionisti committenti e che non sono modelli universali. Vietare copia, riproduzione e diffusione senza autorizzazione scritta. Il PDF resta all’URL stabile `downloads/portfolio/Andrea_Giaquinto_Portfolio.pdf`; il generatore `scripts/build-portfolio.py` utilizza esclusivamente le figure ripulite in `assets/portfolio/`.

La bacheca AG CAD Tools richiede soltanto nome/nickname, commento e consenso privacy. Conservare moderazione, risposte, antispam e contratto API esistenti: `kind` e `environment` sono campi tecnici nascosti. Non inviare commenti reali durante i test. AG CAD Tools 2.2 e il suo installer restano invariati.


## 2026-10-30 — Rifinitura del portfolio

Le planimetrie commerciali possono comparire nella copertina web e PDF come immagine secondaria; il lavoro CAD/BIM resta in primo piano. La categoria commerciale resta ultima. Nella pagina web evitare la riga di recapiti ripetuta sotto la CTA finale: i recapiti completi restano nel footer comune. Nel PDF autonomo conservare la pagina contatti.


## 2026-10-30 — Tariffe render e planimetrie commerciali

Su richiesta dell’autore, render e planimetrie commerciali, incluse le planimetrie renderizzate per Interior Design, partono da **15 € per elaborato**, con prezzo da concordare insieme in base alla complessità e alle richieste. Questa direttiva sostituisce le tariffe storiche di 0,10 €/m² e 10 € per questa categoria. Mantenere coerenti Home, Preventivo, Disegnatore online e relativi dati strutturati. Le tariffe CAD/BIM restano al m² lordo complessivo; video e walkthrough restano da concordare separatamente. Nessuna modifica a moduli, backend o tracciamenti.


## 2026-10-30 — Richiami grafici in Home

Le tre promozioni Lezioni AutoCAD, Portfolio e AG CAD Tools usano un unico componente `home-promo`, con immagini pertinenti già presenti sul sito, accenti blu/petrolio/viola e pulsanti colorati accessibili. Conservare ancore `#formazione-autocad` e `#portfolio`, link al portfolio PDF e `data-cta="course_landing_click"`. Le immagini sono differite e con dimensioni esplicite; nessun nuovo JavaScript o modifica alle pagine di destinazione. I lavori reali restano distinti dal visual delle lezioni; AG CAD Tools rimane 2.2.

## 2026-10-30 — Rilascio AG CAD Tools 2.3

La conferma diretta dell’autore e il rapporto aggiornato chiudono la sospensione della pubblicazione. Il riferimento corrente è l’installer 2.3 corretto, collaudato su AutoCAD 2027 italiano, invariato dopo il test. Seguire `.github/PLUGINS-PUBLICATION.md` e `.github/AG23-RELEASE.md`; non estendere la verifica alle altre combinazioni Windows/AutoCAD/lingua.

Preservare gratuità evidente, novità disponibili distinte dal programma 2.4, Muri e pilastri come funzioni analoghe indipendenti senza equivalenza completa YQArch, quattro comandi personali con limiti e rimandi alla guida. Usare i conteggi del pacchetto, contestualizzando le schermate. La guida web conserva 298 schede e limiti; CSS circoscritto al contenuto senza modificare la navigazione comune. Nessuna modifica all’installer.

## 2026-11-01 — Esercitazioni con gli studenti

La categoria finale del portfolio web e PDF è «Esercitazioni con gli studenti», dopo le planimetrie commerciali. Questa richiesta prevale sul precedente ordine finale delle categorie. Distinguere le esercitazioni didattiche dagli incarichi professionali; cinque temi e undici viste tratte dai PDF forniti. Pubblicare soltanto le figure selezionate e ripulite: niente dati personali, aziendali o scolastici, cartigli identificativi, note di revisione o commenti sulle incongruenze. Titoli, quote e richiami descrittivi pertinenti possono restare. Non pubblicare i PDF originali né alterare le geometrie. PDF del portfolio a 26 pagine, URL stabile, contatti in chiusura. Conservare immagini ingrandibili, diritti, contenuti precedenti, gratuità e navigazione comune.


## 2026-11-01 — Canale YouTube

Il canale confermato direttamente da Andrea è `https://www.youtube.com/@DisegnatoreAutoCADRevitonline`. Nel footer comune, dopo WhatsApp e Facebook, mostrare «Iscriviti al mio canale YouTube» con icona riconoscibile; il riferimento compare anche nella scheda recapiti della pagina Contatti. Link statici, nuova scheda con `noopener noreferrer`, nessun widget o script YouTube. Pulsanti affiancati quando lo spazio lo consente e impilati su smartphone. Preservare contatti, consenso e navigazione.


## 2026-11-01 — Portfolio di riqualificazione energetica

Il nuovo lavoro si trova in `/portfolio/#riqualificazione-energetica`, all’interno della sezione Dai documenti al CAD e al BIM. Pubblicare esclusivamente il PDF pubblico anonimizzato di sette pagine e immagini ricavate da esso. Il PDF dedicato usa `downloads/portfolio/Portfolio_Riqualificazione_Energetica.pdf`; è ottimizzato senza perdita dalla versione 3 approvata, con flussi decodificati invariati e confronto visivo identico su tutte le pagine; il PDF generale del portfolio e i lavori esistenti restano invariati. Niente originali catastali, elenco immobili, file CAD/BIM, indirizzi, località, nominativi, riferimenti catastali o codici della commessa, anche in nomi file e metadati.

Render di progetto come immagine principale del caso; distinguere chiaramente render illustrativi e fotografie reali. Questa istruzione esplicita prevale sulle precedenti indicazioni generiche sulle didascalie per questo lavoro. Contributo di Andrea: elaborazione CAD e modellazione, senza attribuire calcoli energetici o certificazioni. Elenco: otto piante (PT, P1-P6 e copertura), quattro prospetti, quattro abachi dei serramenti, inquadramento territoriale, stato di fatto e interventi. Cappotto, intradossi e copertura: tutti da 20 cm. La copertura resta nell’elenco, ma non ha pagina autonoma nel PDF. Preservare galleria ingrandibile, ultima categoria didattica, footer YouTube, consenso e moduli.

## 2026-11-01 — Copertina e restituzioni CAD del portfolio

La nuova richiesta sostituisce il precedente congelamento dei PDF: copertina web e PDF generale con il render di progetto del condominio, mantenendo le planimetrie commerciali secondarie. Il caso della casa da tavola scansionata include ora piante PT/P1, copertura, quattro prospetti e due sezioni CAD 2D, ricavati dal pacchetto geometrico originale e coordinati con il modello esistente. Conservare le misure documentate; applicare metri, gerarchie di linea, quote blu, aperture arancioni, campiture grigie e tracce rosse. I file tecnici e le note di ricostruzione restano privati: sul sito soltanto figure di presentazione e PDF pubblico.

Il portfolio generale passa a 30 pagine, con indice aggiornato. Nel caso energetico mostrare le due facciate principali con linee più marcate e un estratto anonimizzato dell’abaco serramenti; il PDF dedicato rimane di sette pagine, con pagina 4 aggiornata coerentemente. Questa autorizzazione consente l’estratto grafico ripulito dal CAD sorgente, senza pubblicare l’originale. Non alterare le geometrie dei prospetti e i valori dell’abaco. Preservare tutti gli altri contenuti, la categoria didattica finale, navigazione, consenso, moduli e installer.


## 2026-11-01 — Direttiva prevalente: portfolio esclusivamente online

Il portfolio e tutti i suoi casi studio sono consultabili esclusivamente su `/portfolio/`. Questa decisione sostituisce ogni precedente autorizzazione alla produzione o conservazione dei PDF del portfolio, generali o dedicati. Non generare più PDF di presentazione, non ripristinare i documenti ritirati e non inserirli in nuovi archivi. Rimuovere i download pubblici e i relativi pulsanti, richiami, metadati e procedure di generazione; conservare gallerie, ingrandimenti, fonti descritte e CTA al Preventivo. Le citazioni di PDF come materiale ricevuto o formato dei servizi rimangono pertinenti: questa regola non elimina documenti tecnici estranei al portfolio.

Non riscrivere la cronologia Git durante la manutenzione ordinaria. La rimozione riguarda la distribuzione corrente e gli archivi accessibili individuati; eventuali copie storiche non eliminabili vanno dichiarate senza affermare una cancellazione completa. Preservare navigazione, consenso, moduli, tariffe, installer e guide dei plugin.


## 2026-11-01 — Tavole dell’autore e sezioni storiche

Nel caso casa `#cad-2d` usare esclusivamente le piante, i quattro prospetti e le due sezioni del DXF fornito direttamente da Andrea, sostituendo le precedenti restituzioni generate. Le geometrie, coordinate, misure e struttura del suo disegno restano invariate: gli adattamenti riguardano solo standard grafici, quote e leggibilità. Il CAD originale e quello adattato restano privati.

Il caso `#sezioni-storiche`, nella categoria Dai documenti al CAD/BIM, presenta soltanto le sezioni A-B e C-D del pacchetto aggiornato: fotografie anonimizzate e tavole CAD dell’autore, con i due render interpretativi sviluppati dalle fotografie. Conservare la palette desaturata già presente negli asset, non alterare geometrie, non ripristinare il prospetto eliminato. Il render C-D è la copertina del caso; il render del condominio resta la copertina generale. Didascalie esplicite sui render sono richieste dall’autore. Anche questo caso è solo online: nessun PDF né download CAD.

## 2026-11-01 — Casi portfolio e prospetti laterali

Conservare la copertina generale e le quattro copertine di categoria approvate. I tredici casi usano presentazioni coerenti con i casi energetico e storico: palette petrolio/salvia/sabbia, una vista principale, tre passaggi Materiali / Interpretazione / Restituzione e gallerie native espandibili per le sequenze lunghe. Conservare tutte le immagini, ingrandimenti e ancore; un collegamento diretto apre il gruppo di tavole pertinente. Le esercitazioni restano l'ultima categoria e distinte dagli incarichi.

I confronti laterali nord-ovest e sud-est del caso energetico sono estratti dalle geometrie e dai retini originali documentati nel DXF privato, senza alterare misure o inventare interventi. Contorni antracite sottili e quote petrolio, campiture desaturate; sul sito solo WebP anonimizzati. Il confronto dei prospetti principali resta leggibile con URL versionato contro copie obsolete in cache. Il portfolio rimane esclusivamente online, senza PDF o download tecnici.

## 2026-11-01 — Standard grafico permanente del portfolio

L’autore conferma questa impostazione come riferimento per ogni futuro inserimento e revisione del portfolio: palette desaturata petrolio/salvia/sabbia, riquadro introduttivo con immagine principale, tre passaggi Materiali / Interpretazione / Restituzione e gallerie espandibili quando la sequenza di tavole è lunga. Conservare immagini ingrandibili, contorni leggibili su sfondo bianco senza spessori eccessivi e resa coerente su desktop e smartphone. Usare i casi energetico e storico come riferimento; non introdurre stili concorrenti. Copertina generale e quattro copertine di categoria restano approvate salvo nuova richiesta esplicita. Restano valide riservatezza, fedeltà geometrica, SEO e portfolio esclusivamente online.


## 2026-11-01 — Recensioni nelle due landing

La pagina autonoma `/recensioni/` viene eliminata su richiesta dell’autore. Le recensioni dei servizi CAD/BIM e degli altri elaborati restano in Home; quelle delle lezioni e ripetizioni restano in `/lezioni-autocad/`. Preservare tutte le testimonianze autentiche, ordinamento, caroselli, moduli sempre visibili, consenso e moderazione prima della pubblicazione. Non unire le sorgenti API `cad-services` e `autocad-lessons`.

Entrambe le pagine offrono «Condividi link recensione», che copia il rispettivo URL canonico con `#lascia-recensione`, senza parametri di visita o dati personali. Se gli appunti non sono disponibili, mostrare un campo selezionabile con il collegamento e un messaggio corretto. La copia non invia recensioni e non registra lead. Menu e footer passano a sette destinazioni; sitemap e richiami puntano alle due raccolte pertinenti. Il pulsante YouTube usa lo stesso fondo e bordo del pulsante Facebook, conservando il logo rosso. Nessuna modifica al portfolio.


## 2026-11-01 — Scale didattiche e standard di quotatura

Portfolio esclusivamente online: la conferma più recente dell’autore esclude qualsiasi PDF, anche per le due nuove scale. I PDF ricevuti servono soltanto come fonti private; nessun nuovo PDF generale o dedicato, download CAD o archivio tecnico pubblico.

La terza categoria si chiama esattamente «Render e planimetrie commerciali». Le due schede «Scala a due rampe» e «Scala con gradini a ventaglio» appartengono alla categoria finale delle esercitazioni con gli studenti. Non pubblicare fotografie degli schizzi originari né inventare nomi, istituti, date o risultati didattici. Le viste 3D wireframe e concettuale della scala a ventaglio mantengono la stessa camera e dimensione; le assunzioni geometriche restano esplicite e non costituiscono un progetto esecutivo.

In TUTTE le esercitazioni presenti e future, le quote devono essere completamente prive di entrambe le linee di estensione. Restano linea di quota, valore e trattini obliqui architettonici. Impostare DIMSE1=1 e DIMSE2=1 nei CAD e in tutti gli stili, senza modificare misure o geometrie; aggiornare tutte le esportazioni pertinenti. Se il CAD sorgente non è disponibile, correggere soltanto le fonti vettoriali realmente disponibili e dichiararlo nel rapporto di lavorazione.

Lo studio «Scala a ventaglio: due interpretazioni materiche» è nella terza categoria ed è collegato all’esercitazione. Distinguere esplicitamente visualizzazioni illustrative da opere realizzate e progetti verificati; mantenere separata la copia per visualizzazione dal modello didattico originale. Le risoluzioni native e gli eventuali ingrandimenti devono essere dichiarati correttamente. Conservare la grafica approvata, le cinque copertine e i contenuti precedenti salvo gli adattamenti esplicitamente richiesti.

Rifinitura finale dei render: mantenere la composizione illustrativa con i pianerottoli originari, senza aggiungere un piano superiore esteso. Eliminare la chiusura trasversale davanti allo sbocco; conservare i corrimano laterali lungo rampe e pianerottoli. La nuova indicazione esplicita sostituisce la precedente richiesta di proseguire il piano superiore oltre l’inquadratura.


## 2026-11-01 — Correzione delle pedate centrali

Su correzione esplicita dell’autore, le otto pedate rettilinee della scala a ventaglio misurano **0,25 m**, non 0,15 m. Lo sviluppo centrale è **2,00 m** e l’ingombro complessivo **2,40 × 4,40 m**; larghezza rampa 1,20 m, 17 alzate da 0,18 m e quota finale 3,06 m restano invariati. Aggiornare la geometria sorgente, le proiezioni 2D, tutte le viste 3D, le anteprime e i due render; non limitarsi a cambiare il testo delle quote. I settori superiori e il pianerottolo traslano di 0,80 m. Quote reali senza entrambe le linee di estensione e trattini architettonici; portfolio solo online. Conservare sbocchi aperti e corrimano laterali nei render, senza traversi davanti all’uscita.

## 2026-11-12 — Pagine servizio e collaborazione da remoto
La richiesta dell’autore autorizza quattro pagine dedicate: `/pdf-in-dwg/`, `/pdf-in-revit-bim/`, `/nuvole-di-punti-cad-bim/`, `/render-planimetrie-commerciali/`. Il corpo principale della Home resta invariato; il menu condiviso «Servizi» diventa un disclosure nativo accessibile anche senza JavaScript, con panoramica e quattro destinazioni. Conservare il fix dello scroll mobile: niente body fixed o overflow hidden sul body.
Le pagine restano sintetiche, con materiali richiesti, elaborati, benefici, prezzi indicativi coerenti e link a metodo, portfolio online e preventivo. Non generare PDF del portfolio né promettere conversioni automatiche corrette, precisione indipendente dalle fonti o compatibilità universale. Gli esempi derivano dalle immagini già approvate; master e gallerie del portfolio restano invariati.
Disegnatore online include indice, approfondimento IA sempre visibile e quattro fasi della collaborazione da remoto. Accettazione scritta del preventivo prima dell’avvio; varianti e revisioni concordate. FAQ del metodo collegata all’approfondimento e sincronizzata con JSON-LD.
`ag-cad-tools/release.json` viene generato da `downloads/releases.json` tramite `scripts/build-release-metadata.cjs`; non modificare l’installer. `scripts/update-sitemap.cjs` verifica hash del contenuto principale e metadati; usare `--date=YYYY-MM-DD` solo con la data della modifica effettiva. La semplice rigenerazione di menu/footer non cambia lastmod. `llms.txt` è un indice pubblico informativo, senza garanzie di citazione o ranking. Nessun UTM nei link interni, nessuna modifica al sistema gratuito dei report Google.

### 12 novembre 2026 — ritmo cromatico delle pagine servizio
- Alternare con misura sezioni salvia, azzurro tenue e sabbia, mantenendo contrasto e coerenza con il sito; evitare lunghe pagine visivamente monocromatiche. Non estendere automaticamente il restyling alla Home o alle copertine già approvate del portfolio.
- Nei contatti delle quattro landing servizio mantenere le CTA principali e due pulsanti secondari per Contatti e collaborazione da remoto; non duplicare email e telefono in una riga testuale sotto i pulsanti.
- L’approfondimento IA di Disegnatore online resta integralmente visibile, evidenziato da un fondo caldo distinto.
- L’esempio PDF in DWG utilizza la planimetria complessa del caso pubblico PDF e scansioni, con collegamento diretto a quel caso.

### 13 novembre 2026 — immagini Revit/BIM e note nelle tavole
- La hero PDF in Revit/BIM usa il render esterno della casa già presente nel portfolio, con proporzioni integrali 3:2 e varianti responsive.
- Nelle immagini del portfolio eliminare le piccole note operative sotto titolo e scala, come unità/misure dedotte e riferimenti alla veranda prima della rimozione. Conservare titoli, scala, geometrie, quote e firma professionale. La planimetria `dwg-scansione.webp` è ripulita nell’asset condiviso: anteprima servizio, portfolio e ingrandimento utilizzano la stessa versione.

## 30 novembre 2026 — revisione sito, leggibilità e scoperta dei servizi
- La richiesta dell’autore autorizza collegamenti contestuali dalla Home alle quattro pagine servizio, oltre al menu comune; supera il precedente congelamento del corpo principale per questi inserimenti mirati. Conservare le CTA, i moduli e i tracciamenti esistenti.
- I richiami editoriali all’IA e al controllo umano usano azzurro petrolio e salvia desaturati, sostituendo i precedenti fondi caldi. Questa indicazione prevale sulla richiesta del 12 novembre di evidenziare l’IA con fondo caldo. L’approfondimento resta sempre visibile; la pagina PDF in DWG vi rimanda con un pulsante descrittivo.
- I collegamenti tra categorie del Portfolio e servizi rispettano il contenitore e i margini comuni. Verificare entrambi i bordi del testo, anche quando il browser non mostra una barra di scorrimento orizzontale.
- Le quattro pagine servizio hanno una sintesi visibile: destinatari, materiali, consegna, limiti e avvio. Conservare dati strutturati coerenti e riferimenti a casi autentici. Non confondere il prezzo dei render per elaborato con le tariffe CAD/BIM per superficie.
- La pulizia riguarda risorse prive di riferimenti attuali e procedure una tantum ormai superate. Conservare installer, URL storici concordati, guide, risorse social e materiali sorgente utili; nessuna riscrittura della cronologia Git.

### 30 novembre 2026 — date coerenti e notifiche ai motori
- `scripts/sitemap-content.json` conserva le date effettive: lo script sitemap allinea anche il `dateModified` della pagina principale, senza modificare le date delle opere incluse. I checksum versione 2 escludono questo solo campo derivato. Non aggiornare date al semplice deploy.
- Le quattro landing hanno breadcrumb JSON-LD con due livelli reali, Andrea Giaquinto → servizio. Non inventare una pagina `/servizi/` e non duplicare la navigazione visibile.
- IndexNow notifica soltanto URL canonici pubblici dopo il successo di `Complete site audit` su main, che verifica il deploy Pages e il confronto dei documenti online. La chiave nel file pubblico è una prova di proprietà, non una credenziale privata. Una risposta accettata non dimostra indicizzazione, posizionamento o citazioni IA.
- Conservare i testi delle nuove landing e i metadati Lezioni mentre si raccolgono dati successivi all'aggiornamento. Per le istruzioni operative vedere `docs/seo-metadata-indexnow.md`.

### 1 dicembre 2026 — immagini e prestazioni
- Home e quattro landing servizio usano varianti AVIF responsive con fallback WebP. Conservare fonti, proporzioni, contenuti e ingrandimenti autentici; la ricodifica non autorizza modifiche delle geometrie.
- `sizes` segue colonne e limiti di larghezza reali: non ripristinare valori desktop senza limite in `vw`. Preservare priorità alta delle hero e caricamento differito delle altre immagini.
- Generatore facoltativo e verifiche in `docs/mobile-performance-20261201.md`. Non confondere risparmio di byte, misurazioni Lighthouse, dati reali e indicizzazione. Nessuna modifica al consenso, al tracking o agli account Cloudflare/Bing come effetto implicito dell'ottimizzazione immagini.

## 3 dicembre 2026 — misurazione e report esclusivamente gratuiti
- Usare soltanto servizi gratuiti già disponibili. Nessun abbonamento, prova a pagamento, BigQuery o upgrade per aggirare limiti dei connettori. Preservare gli account di altri progetti.
- Lezioni: misurare la visibilità attuale dopo consenso; non consumare i flag prima dell'opt-in né recuperare retroattivamente gli input. I test non inviano email reali.
- `plugin_installer_download` resta un clic, con soli `file_name` e `plugin_version` ricavati dal nome pubblico validato dell'installer sullo stesso dominio. Nessun dato di allegati clienti, URL completi o telemetria di installazione.
- I report gratuiti mantengono storico e stato di ogni raccolta. Errori o date senza dati non diventano zeri; totali Search Console da aggregazione giornaliera, distinti da query visibili e URL indicizzate. Conservare fusi, date di disponibilità e distinzione tra bot IA, visite referral e citazioni.

## 5 dicembre 2026 — recensioni delle lezioni su siti esterni
La nuova richiesta dell’autore prevale sulle precedenti direttive relative alle recensioni interne delle lezioni. In `/lezioni-autocad/` rimuovere testimonianze, carosello, modulo di invio, copia del link e richieste alle API recensioni. Mostrare soltanto due pulsanti statici e accessibili: lettura su `https://www.letuelezioni.it/insegnanti/andrea-7596204.htm` e scrittura su `https://www.letuelezioni.it/opinion/andrea-7596204`. Conservare le ancore `#recensioni` e `#lascia-recensione` come destinazioni dei collegamenti precedenti. Nessuna recensione o valutazione duplicata localmente; altri siti saranno aggiunti solo su successiva indicazione. Le recensioni dei servizi in Home, i dati storici del backend, il modulo lezioni e i suoi tracciamenti restano invariati.

## 5 dicembre 2026 — AG CAD Tools 2.5 definitiva
La pubblicazione in produzione della 2.5 (setup 2.5.0.9) è autorizzata. Seguire `.github/AG25-RELEASE.md` per originali, hash, conteggi, compatibilità, immagini autentiche e controlli. La rettifica esplicita dell’autore prevale sulla prima copia del prompt: Muro stratigrafico permette da 1 a 128 strati lungo un segmento, sul layer corrente; niente descrizioni limitate a tre strati o layer distinti. Conservare pagina unica, navigazione, bacheca/moderazione, gratuità e tracciamenti. La roadmap descrive soltanto casi reali/correzioni, estensione delle prove native e importazione DXF in DOCFA ancora da verificare.

## 6 dicembre 2026 — AG CAD Tools 2.5, revisione 2.5.0.17
La pubblicazione dei nuovi originali e delle tavole anonime è autorizzata. Seguire `.github/AG25-RELEASE.md`. Il nome pubblico resta 2.5, con setup 2.5.0.17. **Guida web e offline devono entrambe conservare i byte originali**: questa indicazione prevale sulle precedenti aggiunte di menu/footer/correzioni all’HTML della Guida. Usare il tipo `artifact` nei generatori e verifiche dedicate. Conservare il resto del sito e i tracciamenti. DOCFA prepara la copia nel DWG: niente promesse di esportazione diretta DXF/PDF. Mostrare il nuovo caso Confronta stati, con colori e geometrie originali, senza indirizzi o dati identificativi. Collaudi desktop nativi della .17 ancora aperti, distinti dai riscontri sulla .15. Solo servizi gratuiti.

## 6 dicembre 2026 — AG CAD Tools 2.5, revisione 2.5.0.22
Pubblicazione autorizzata dei nuovi originali EXE, ZIP e Guida; seguire `.github/AG25-RELEASE.md`. Conservare gli esatti byte, gli URL pubblici, gli esempi anonimi Confronta stati/DOCFA e i quattro strumenti principali. Abaco planimetria, Controlla disegno e Area vano sono disponibili; non lasciarli in roadmap. Nuove tavole approvate e ingrandibili, 133 schede Guida e 11 barre/159 pulsanti. Setup non firmato: dichiarare i possibili blocchi di Windows, senza suggerire di disattivare protezioni. Le prove dell’autore su Windows Server non sostituiscono i collaudi desktop nativi della .22 ancora aperti. Infrastruttura esclusivamente gratuita.

## 12 dicembre 2026 — preventivi e misurazione
Per i preventivi usare i contatti diretti accessibili anche senza JavaScript, con tariffe consultabili a richiesta. Conservare gli URL esistenti, i recapiti verificati e la possibilità di scrivere senza argomento. Niente form o upload pubblici su questa pagina. I test delle vecchie API restano isolati. Preservare i moduli attivi delle lezioni e gli altri servizi.
Sui dispositivi mobili lasciare liberi menu, consenso, campi, finestre e piè di pagina. Per portare il plugin sul PC copiare il collegamento stabile alla sezione download. Non generare clic di prova nei dati reali. Distinguere clic, invii confermati, richieste HTTP e installazioni. Mantenere separati accessi dei crawler e sessioni da assistenti. Solo risorse già incluse, senza costi, nuovi piani o prove a scadenza.

## 23 dicembre 2026 — Elaborati del portfolio senza note
Per ogni lavoro nuovo o aggiornato rimuovere sempre dalle copie pubbliche tutte le note al disegno, di qualunque colore, comprese quelle a mano, i richiami associati, i testi di verifica e i commenti nei margini o nel cartiglio. Conservare geometrie, quote, assi, tracce, titoli, scale, legende e dati tecnici. Lavorare sugli elaborati senza alterare gli originali privati. Prima della pubblicazione controllare le immagini a piena risoluzione e tutte le versioni derivate, incluse miniature, viste per telefono e tavole composte. Verificare anche la galleria online dopo la pubblicazione.

## 23 dicembre 2026 — Pantheon e Torre di Pisa
Omettere ogni riferimento al numero di punti di queste due nuvole, compresi conteggi parziali e percentuali per le sezioni, nel testo, negli abachi, nei metadati e nelle immagini pubblicate. Controllare anche i cartigli, le miniature e gli ingrandimenti. Conservare le quote e le distanze misurate, insieme ai dati del modello e degli elementi architettonici.
