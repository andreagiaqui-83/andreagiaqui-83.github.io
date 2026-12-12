# Report Google gratuito — Andrea Giaquinto

Questa soluzione elimina la dipendenza da plugin a pagamento/trial per il monitoraggio di `andreagiaquinto.it`: conserva i report storici della landing Lezioni AutoCAD e aggiunge report site-wide gratuiti da GA4 e Search Console.

## Costi

- Google Sheets: gratuito nell'account Google.
- Google Apps Script: gratuito entro le normali quote Google.
- Google Analytics Data API: nessun abbonamento; usa le quote standard della proprietà GA4.
- Google Search Console API: nessun abbonamento; usa le quote standard Google.
- Google Ads Scripts: gratuito dentro Google Ads e non richiede developer token.
- Nessun plugin esterno è necessario per alimentare il foglio.

Le API hanno quote tecniche, ma non sono piani trial e non scadono dopo 7/14/30 giorni.

## Foglio centrale già creato

`https://docs.google.com/spreadsheets/d/1Zxf83wL3gAJRF2tw-Lz9gGghHMVW6qbUcuAjkezndu0/edit`

Contiene:

- `Dashboard`
- `Config`
- `Ads_Daily`
- `Ads_Keywords`
- `Ads_Search_Terms`
- `Ads_Devices`
- `GA4_Daily`
- `GA4_Sources`
- `GSC_Queries`
- `GSC_Pages`
- `Daily_Report`
- `GA4_Site_Daily`
- `GA4_Site_Pages`
- `GA4_Site_Sources`
- `GA4_Site_Devices`
- `GA4_Site_Geo`
- `GA4_Downloads`
- `GSC_All_Queries`
- `GSC_All_Pages`

I parametri della campagna corrente sono già inseriti nel tab `Config`.

## 1. Collegare Google Analytics 4 + Search Console

1. Apri il foglio centrale.
2. Vai su **Estensioni → Apps Script**.
3. Sostituisci il contenuto di `Code.gs` con il file:
   `apps-script-analytics-search-console.gs`.
4. In **Impostazioni progetto**, abilita la visualizzazione del file manifest `appsscript.json`.
5. Sostituisci il manifest con il file `appsscript.json` di questa cartella.
6. Nel pannello **Servizi** di Apps Script, aggiungi **Google Analytics Data API** se non compare già.
7. Per Search Console, abilita **Search Console API** per il progetto Apps Script. Se compare tra i Servizi, aggiungila. In alternativa apri il progetto Google Cloud associato e abilita `Search Console API` dalla Libreria API. Non serve attivare fatturazione per questa API.
8. Salva.
9. Seleziona la funzione `testConnections` e premi **Esegui**.
10. Accetta le autorizzazioni Google usando l'account che ha accesso a GA4 e Search Console.
11. Se il test è OK, esegui una volta `runDailyGoogleReporting`.
12. Infine esegui una volta `installDailyTrigger`.

Il trigger aggiorna automaticamente GA4 e Search Console ogni mattina.

### Note Search Console

Lo script rileva automaticamente una proprietà tra:

- `sc-domain:andreagiaquinto.it`
- `https://andreagiaquinto.it/`
- `https://www.andreagiaquinto.it/`

Search Console può avere un ritardo di 24–72 ore: lo script rilegge una finestra mobile di più giorni per aggiornare i dati quando diventano disponibili.

## 2. Collegare Google Ads senza API a pagamento

1. Apri Google Ads con l'account `andrea_autocad`.
2. Vai su **Strumenti → Azioni collettive / Script** (il nome può variare leggermente nell'interfaccia).
3. Crea un nuovo script.
4. Incolla il contenuto di `google-ads-script.js`.
5. Autorizza lo script.
6. Premi **Anteprima** se disponibile, quindi **Esegui** una volta.
7. Controlla nel foglio centrale che compaiano dati nei tab `Ads_*`.
8. Imposta la pianificazione **giornaliera**, preferibilmente al mattino presto (es. fascia 06:00–07:00).

Lo script è solo di lettura/reportistica: non cambia budget, durata, keyword, annunci o stato della campagna.

## 3. Report ChatGPT giornaliero

Il report ChatGPT può leggere il foglio centrale via Google Drive e preparare il riepilogo quotidiano. La regola permanente è:

> Budget giornaliero, budget totale, durata e date delle campagne sono sempre decisi esclusivamente dall'utente e non vengono modificati automaticamente.

## Campagna monitorata

- Nome: `Lezioni AutoCAD Online - Ricerca - Manuale`
- Cliente Google Ads: `5762338732`
- Periodo: `2026-09-18` → `2026-09-24`
- Budget totale: `35 €`
- Landing: `https://andreagiaquinto.it/lezioni-autocad/`
- Evento principale: `generate_lead`

## Dati raccolti

### Google Ads

- stato campagna
- impressioni
- clic
- CTR
- costo
- CPC medio
- conversioni
- tasso di conversione
- CPA
- quota impressioni ricerca
- keyword e match type
- termini di ricerca reali
- performance per dispositivo

### Google Analytics 4

- utenti attivi
- nuovi utenti
- sessioni
- visualizzazioni landing
- sessioni coinvolte
- engagement rate
- tempo medio di coinvolgimento
- key events
- `generate_lead`
- source / medium
- campaign
- channel group

### Search Console

- query organiche reali che portano alla landing
- clic
- impressioni
- CTR
- posizione media
- pagine di destinazione

## Sicurezza

Non inserire password, token OAuth, client secret o chiavi API nel repository. L'autorizzazione avviene direttamente nell'account Google tramite Apps Script e Google Ads Scripts.

## Estensione eventi del sito — 22 ottobre 2026

Il sorgente aggiornato aggiunge `GA4_Site_Events` e `GA4_Site_Status`, senza cambiare `Config`, campagne, budget, trigger o tab storici delle Lezioni. Questi ultimi non rappresentano tutte le richieste del sito.

- `service_quote_success`: preventivi confermati dalla Home e dal Preventivo online.
- `generate_lead`: richieste confermate dalla landing Lezioni.
- `form_view`, `form_start`, `form_submit_attempt`, `form_error`: percorso del Preventivo, con conteggi separati.
- `contact_click` e `cta_click`: interazioni secondarie, non contatti acquisiti. Il parametro `contact_method` già inviato distingue email/telefono/WhatsApp; la sua eventuale dimensione personalizzata va verificata in GA4 prima di usarla nei report API.

Il collector rilegge tre giorni, sostituisce soltanto le righe di quelle date e registra errori e limitazioni in una tabella distinta. Una lettura fallita conserva gli ultimi dati ma il riepilogo indica **Non disponibili**; una lettura riuscita senza eventi può riportare zero. Percorsi senza query string; nessun contenuto dei moduli. I dati GA4 includono soltanto le interazioni misurabili con consenso e possono differire dalle richieste realmente ricevute.

**Stato verificato il 22/10/2026:** il report esistente continua ad aggiornarsi; l’estensione è preparata e testata nel repository, ma non è ancora installata nell’editor Apps Script. Google Drive può leggere il foglio, ma non modificare il suo script; la sessione del browser richiede accesso Google. Non considerare quindi i nuovi tab già popolati.

Per completare: sostituire `Code.gs` nel progetto **già collegato al foglio**, salvare ed eseguire `runDailyGoogleReporting`. Il trigger esistente continuerà a richiamare la stessa funzione: non crearne un secondo. Controllare `GA4_Site_Status` e le nuove righe di `Daily_Report`. Prima della sostituzione conservare la versione attiva ed eventuali modifiche effettuate nell’editor non presenti nel repository. Nessuna modifica al manifest o ai permessi è prevista da questa estensione.

Riferimento tecnico: [Google Analytics Data API, filtri e report](https://developers.google.com/analytics/devguides/reporting/data/v1/basics).


## Estensione completa del sito — 11 novembre 2026

Il sorgente Apps Script mantiene i tab storici e aggiunge una raccolta gratuita per l'intero dominio:

- riepilogo GA4 giornaliero del sito;
- pagine visitate;
- sorgenti, medium e channel group;
- dispositivi, sistema operativo, browser e lingua;
- Paese, regione e città quando GA4 li rende disponibili;
- query e pagine Search Console per tutto il dominio;
- conteggio dei clic sull'installer AG CAD Tools tramite l'evento dedicato `plugin_installer_download`.

La raccolta giornaliera rilegge gli ultimi 7 giorni per assorbire aggiornamenti tardivi. La funzione `initializeSiteWideReporting` effettua un backfill iniziale di 30 giorni con poche chiamate aggregate, senza servizi a pagamento.

Il conteggio download misura il clic sull'installer quando l'utente ha accettato Analytics; non certifica che il trasferimento del file sia terminato e non identifica la persona.

Per attivare questa versione nel progetto Apps Script già collegato al foglio: sostituire `Code.gs` con questo sorgente, salvare, eseguire una volta `testConnections`, poi `initializeSiteWideReporting`. Il trigger esistente continua a usare `runDailyGoogleReporting`; non crearne un duplicato.

## Revisione del 3 dicembre 2026 — affidabilità e costo zero

Il report attivo è stato letto nell'editor Apps Script e confrontato con il sorgente precedente nel repository: coincidono. Il trigger esistente aggiornava il foglio anche il 3 dicembre; nessun nuovo trigger va creato. Il collegamento Search Console → proprietà GA4 `554694086`, stream «Andrea Giaquinto - Sito web», è stato creato e confermato da Search Console.

La revisione aggiunge `Reporting_Status`, `GSC_Site_Daily` e `GSC_Landing_Daily`:

- Ogni raccolta registra intervallo richiesto, momento del controllo, successo, errore o limitazioni. Un errore conserva lo storico, ma il riepilogo non lo presenta come lettura aggiornata e non inventa zeri.
- Gli errori della sottolettura `generate_lead` interrompono la sostituzione delle righe; il dashboard non dichiara più indiscriminatamente «OK» dopo errori parziali.
- I totali Search Console arrivano da una richiesta giornaliera senza dimensione query. La somma delle query visibili non comprende necessariamente tutte le ricerche.
- Search Console usa dati finalizzati e le proprie date `America/Los_Angeles`; un giorno omesso resta «Non disponibili». GA4 usa il fuso della proprietà; il collector segnala differenze rispetto al fuso configurato. Non descrivere le due finestre come identiche al minuto.
- Le esecuzioni manuali e automatiche non si sovrappongono grazie al lock; budget e campagne non vengono modificati.

### Interpretazione delle misure

| Misura | Fonte gratuita | Cosa significa |
|---|---|---|
| Visite e interazioni con consenso | GA4 diretto / Apps Script | Eventi misurabili, non tutte le persone che visitano il sito |
| Clic installer | `plugin_installer_download` | Clic sull'EXE pubblico; non download completati né installazioni |
| Versione e file installer | Parametri `plugin_version` e `file_name` | Solo nomi pubblici validati; nessuna query o nome di allegato cliente |
| Richieste del file | Cloudflare, percorso EXE e status 200/206 separati | Include richieste parziali e tentativi ripetuti; non persone uniche |
| Lead misurati | `generate_lead` / `service_quote_success` | Conferma del backend e consenso; separati da CTA e contatti cliccati |
| Richieste realmente ricevute | Ricezione email / archivio backend entro conservazione | Non deducibili dal solo conteggio GA4; nessun invio fittizio durante QA |
| URL indicizzate | Controllo URL Google / Bing | Stato del motore e data di scansione; non accettazione sitemap o IndexNow |
| Accessi dei crawler IA | Cloudflare, bot verificati, status e percorsi | Scansioni tecniche; separare dagli utenti e dalle richieste automatiche di QA |
| Visite provenienti da IA | Sorgenti/referral GA4 | Clic ricevuti quando identificabili; non prova di citazioni complessive |
| Citazioni IA | Evidenze della risposta / strumenti ufficiali disponibili | Nessun totale stimato dalle visite dei bot |

Il riepilogo download conserva lo schema del tab esistente (`Downloads`) per compatibilità, ma lo presenta come **clic installer**. Correzione verificata nella documentazione Google: `file_name` alimenta la dimensione **predefinita** `fileName`; non crearne una copia personalizzata. L'eventuale dimensione `plugin_version` rimane facoltativa per le analisi direttamente nell'interfaccia GA4. Il foglio può ricavare la versione dal nome dell'installer e non dipende da tale registrazione. Nessuna raccolta di installazioni nel software.

### Regola gratuita e collaudi

Usare Google Analytics, Search Console, Apps Script e il connettore Cloudflare già disponibile. Il limite del piano gratuito Windsor non giustifica abbonamenti, prove, nuovi account o la disconnessione degli altri progetti. Nessuna attivazione BigQuery, piano Cloudflare a pagamento o nuovo servizio di log.

Per le verifiche manuali aprire il sito con `?ag_test=1` nella scheda di collaudo; `?ag_test=0` termina l'esclusione dai tag Google. I test automatizzati intercettano anche il beacon Cloudflare tramite `scripts/qa-edge-telemetry.cjs`. Il parametro da solo **non** elimina le richieste HTTP dai log Cloudflare. Non filtrare automaticamente Cosenza, Direct o referral ChatGPT; non escludere indirizzi IP non verificati.

Fonti tecniche: [Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query), [metadati GA4](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/ResponseMetaData).

`GSC_Indexing` registra una volta per esecuzione lo stato Google delle quattro landing servizio: esito, copertura, ultima scansione e canonical scelta. Sono quattro interrogazioni di sola lettura tramite [URL Inspection API](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect), usando il permesso `webmasters.readonly` già presente. La data del controllo è distinta dalla data della scansione. Non invia richieste di indicizzazione, non testa la pagina in tempo reale e non assegna automaticamente lo stato «indicizzata» alle URL in sitemap. Un errore mantiene lo storico e compare in `Reporting_Status`.

### Verifica nell'account del 3 dicembre 2026

La nuova versione è stata salvata nel progetto Apps Script già attivo e `runDailyGoogleReporting` è stata eseguita: tutte le 12 raccolte hanno registrato `OK` in `Reporting_Status`. Nessuna modifica al manifest, nessun nuovo permesso né trigger duplicato. Lo stato Google Ads nel dashboard descrive la presenza dell'export nel foglio per la data richiesta, senza lasciare la vecchia nota di connessione del 16 settembre o affermare che le campagne siano attive.

Il controllo URL del 3 dicembre restituisce `PASS` per Nuvole di punti e Render/planimetrie (canonical coerenti); PDF in DWG e PDF in Revit/BIM sono ancora «Rilevata, ma attualmente non indicizzata». È una fotografia datata: per i report successivi leggere le righe aggiornate.

Resta da verificare nell'amministrazione GA4 la configurazione degli eventi chiave e registrare le dimensioni personalizzate opzionali. Il pannello Analytics ha restituito «Errore interno. Riprova più tardi»; il collegamento GSC è stato completato dalla schermata Associazioni di Search Console. Non dichiarare quindi tutte le impostazioni amministrative GA4 verificate.

### Dettaglio gratuito dei clic per file e versione

`GA4_Downloads_ByFile` usa soltanto le dimensioni native `date` e `fileName`, con filtro sull'evento `plugin_installer_download` e sui due host del sito. La versione è estratta esclusivamente dai nomi pubblici validi `AG_CAD_Tools_<versione>_Setup.exe`. Il dettaglio conserva i clic storici senza nome file sotto **Non disponibile**; non li assegna alla versione attualmente pubblicata e non esporta nomi arbitrari, URL, query string o formule.

La raccolta è indipendente da `GA4_Downloads`: un errore del dettaglio conserva lo storico e non altera il totale. Nel riepilogo giornaliero le versioni sono parti del totale, da non sommare nuovamente. Il trigger esistente rilegge gli ultimi sette giorni; nessuna modifica a permessi, manifest o servizi a pagamento. L'assenza del parametro nei vecchi eventi non è recuperabile retroattivamente; anche gli eventi recenti possono richiedere elaborazione GA4.

Fonte: [dimensione nativa fileName nella Google Analytics Data API](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema). Google raccomanda di [non duplicare dimensioni predefinite](https://support.google.com/analytics/answer/14239696?hl=it).

Tutti i controlli estesi delle PR #49 e #50 sono terminati con successo, compresi quelli sul sito pubblico; il precedente errore di installazione Playwright è risolto dal runner Ubuntu 24.04. Nel nuovo tentativo del 3 dicembre l'amministrazione GA4 restituisce ancora errore interno. Quando accessibile, verificare gli eventi chiave `generate_lead` e `service_quote_success` già emessi dopo conferma del backend; non creare copie degli eventi, non classificare i clic installer come richieste commerciali e non assegnare valori monetari arbitrari. Nessuna modifica alle campagne Ads.

### Clic sulle recensioni delle lezioni — 5 dicembre 2026

Il sito emette `review_read_click` e `review_write_click` per i due pulsanti LeTueLezioni.it, soltanto dopo consenso alle statistiche. Sono clic, non recensioni inviate, persone uniche, lead o conversioni pubblicitarie. I due nomi sono direttamente interrogabili come `eventName`, senza dimensioni personalizzate o servizi aggiuntivi.

Il sorgente di questa cartella li include in `GA4_Site_Events` e in due righe separate di `Daily_Report` per le date dal 5 dicembre. Non produce conteggi retroattivi prima dell'attivazione. Restano le segnalazioni di errore/limitazione e la conservazione dello storico. **Estensione installata il 5 dicembre 2026 nel progetto Apps Script esistente:** accesso Google ripristinato e codice salvato, verificato dopo il ricaricamento dell'editor come identico al sorgente collaudato. Il tracciamento del sito verso GA4 non dipende dal salvataggio del collector.

La prova completa di `runDailyGoogleReporting` è terminata alle 17:03:54 (Europe/Rome), dopo un primo tentativo interrotto: tutte le 13 raccolte in `Reporting_Status` hanno nuovi orari di verifica e stato `OK`. Confermato l'unico attivatore temporale già presente; nessuna modifica a pianificazione, manifest, permessi o servizi gratuiti.

Il report considera l'ultima giornata completa. La prova del 5 dicembre aggiorna il 4 dicembre, senza aggiungere le righe recensioni a una data anteriore all'attivazione. Le due righe sono previste dal report automatico del 6 dicembre, riferito al 5 dicembre, con l'ordinario ritardo di elaborazione dei dati GA4. Nessun clic reale di collaudo, invio di recensioni o costo aggiunto.

## Andamento sito, 12 dicembre 2026

Il riepilogo privato confronta intervalli di 7, 28 e 90 giorni con i precedenti. Per GA4 si chiude a ieri nel fuso di Roma. Per Search Console vale l’ultima data definitiva del report, nel fuso della sorgente. Verificare sempre giorni disponibili e stato della raccolta. I periodi incompleti sono indicati come n.d. Conservare le schede sorgente e il loro storico.

I clic su telefono, WhatsApp ed email della pagina Preventivo sono dettagli di contact_click e non vanno sommati al totale. Non rappresentano messaggi ricevuti. Per AG CAD Tools tenere distinti EXE, ZIP, Guida web, Guida offline e copia del collegamento. Un clic o una richiesta HTTP non dimostrano un’installazione. I conteggi per le recensioni esterne indicano l’apertura di un collegamento.

Lo script in questa cartella è una sorgente di progetto. Il rilascio del sito non aggiorna automaticamente il progetto Apps Script collegato al foglio. Prima di sostituirlo confrontare la copia attiva e mantenere configurazione, proprietà e trigger esistenti. Dopo la prima raccolta verificare GA4_Entrances, GSC_Indexing, Reporting_Status e le date di disponibilità. Non creare un secondo trigger. Non pubblicare dati analitici, identificatori privati o credenziali nel repository.
