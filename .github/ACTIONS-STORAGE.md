# GitHub Actions e pubblicazioni del sito

## Regole permanenti

Applicare queste regole anche alle nuove versioni del plugin. Usare l'infrastruttura gratuita e i runner standard. Prima di ogni intervento identificare la revisione realmente pubblicata, aggiornare la base da main e isolare le modifiche in una pull request. Non cambiare piani, protezioni, domini, CDN, hosting o URL con una manutenzione CI.

### Ciclo delle prove

- Ogni verifica ordinaria riuscita lascia un riepilogo in `GITHUB_STEP_SUMMARY`. I test, i browser, le simulazioni e le verifiche di pubblicazione restano obbligatori.
- Con avvio manuale scegliere `summary` di norma. Usare `temporary` per una prova richiesta, con scadenza a **1 giorno**. Riservare `approval` a una revisione visiva o a un confronto richiesto che necessita di tempo per la valutazione, con scadenza a **7 giorni**. I workflow storici che creano candidati hanno effetti di scrittura anche senza allegati. Avviarli solo per un intervento autorizzato sulla relativa funzionalità.
- In caso di errore raccogliere per **3 giorni** la diagnostica disponibile. Nessun caricamento da un job annullato o senza file utili. I log del job restano consultabili se il test si ferma prima dei rapporti. Lasciare scadere gli allegati preesistenti. Non eliminare workflow run, rami, cache, release o cronologia.
- La [raccolta comune](actions/qa-evidence/action.yml) accetta soltanto nomi dedicati sotto `RUNNER_TEMP`. Raccoglie i rapporti una volta per job e registra in `duplicates.json` i percorsi con contenuto identico quando presenti. Mantiene separati browser, esecuzione e tentativo. Per le prove locali si può impostare `RUNNER_TEMP="$PWD/.github/qa-local"` dopo aver creato la cartella. Escludere solo cartelle temporanee precise.
- Usare esclusivamente dati di prova e moduli intercettati. Mai includere dati personali, credenziali, sorgenti riservati, directory di build, dipendenze, installer, copie delle guide o archivi nei rapporti. Usare cache solo per dipendenze ricostruibili.
- Per un nuovo allegato verificare prima letture nello stesso job, in altri job e workflow, da script, API, operatori e in caso di tentativi successivi. La regola breve vale per prove indipendenti. Un ingresso di pubblicazione o ripristino deve restare disponibile sino all'ultimo utilizzo, inclusi i tentativi successivi. Documentare le eccezioni. Ripetere i controlli storici con una nuova esecuzione da un ramo aggiornato compatibile.

### Dipendenze verificate

Le cartelle di prova sono lette nello stesso job. I rispettivi allegati servono alla consultazione umana. Le procedure del sito non li riscaricano per assemblare il sito, proseguire una verifica o ripristinare file.

| Workflow | Prove e utilizzo |
| --- | --- |
| site-complete-audit | Rapporti del sito e simulazioni del preventivo per ciascuno dei tre browser. I flussi successivi leggono esito e commit. |
| plugins-verified | Plugin, Guida, percorsi di navigazione, preventivo e moduli. |
| services-restored-verified | Controlli delle pagine servizio e prove visive. |
| site-performance-audit | Confronto Lighthouse per pagina e dispositivo tra main e candidato. Punteggi nel riepilogo. |
| services-performance, audit-autocad-performance | Misure pubbliche mobile e desktop. Entrambi i rapporti restano obbligatori. |
| docfa-home-verified, verify-autocad-175 | Test e navigazione DOCFA/Home e verifica manuale della base storica. |
| reviews-paged-verified, services-maintenance-verified | Prove locali e pubbliche in una sola raccolta per job. |
| footer-contacts-verified, render-approved-verified, services-training-verified | Il candidato è un commit Git. Le prove locali e pubbliche mantengono nomi distinti. Le sole modifiche YAML non devono generare candidati. |
| indexnow | Conteggio degli URL notificati. La ricevuta non certifica l'indicizzazione. |
| Pages | Il pacchetto di deploy ha un consumatore obbligatorio ed è gestito da Pages. Escluso dalla raccolta QA. |
| finalize-release-assets | Usa le parti verificate nel ramo di pubblicazione. Non dipende dalle prove Actions. |

### Pubblicazione e controlli

1. Mantenere `Complete site audit` e la catena verso `release-downloads.yml` e IndexNow su main. Verificare esito, repository di origine e checkout di `workflow_run.head_sha`. Evitare cancellazioni di verifiche pubbliche o di distribuzioni. Accorpare soltanto prove superate sullo stesso ramo candidato o sulla stessa richiesta.
2. Misurare separatamente byte dei file pubblicabili, dimensione del repository con storia, allegati attivi su tutte le pagine dell'API, cache, Packages e consumi del piano. Confrontare esecuzioni equivalenti e distinguere allegati evitati, file scaduti e consumi maturati. Consultare i [limiti di Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Evitare nuovi duplicati e prove dentro Git. Richiedere autorizzazione prima di qualsiasi trasferimento dei download. Non riscrivere la storia.
3. Per la sola manutenzione CI confrontare l'elenco completo dei file del pacchetto Pages, incluse le impronte SHA-256, prima e dopo. Ricontrollare le esclusioni effettive del processo Pages e la presenza di `CNAME` e `.nojekyll`. Eseguire actionlint, `python3 -B .github/actions/qa-evidence/test_collect.py`, i test esistenti e la verifica dei percorsi pubblici.
4. Per un aggiornamento autorizzato usare gli ultimi originali approvati e le [istruzioni di rilascio](AG25-RELEASE.md). Verificare dimensioni, firme di formato e SHA-256 del nuovo pacchetto e dei file sostituiti prima della ricomposizione con `finalize-release-assets.yml`. Fermarsi se le impronte divergono. Escludere parti residue. Non correggere mai le impronte attese per far passare un test.
5. Tenere distinti conservazione degli originali e permesso di pubblicazione. Conservare solo collegamenti pubblici stabili. Verificare versione, pagina, licenze, manifest, EXE, ZIP ed entrambe le Guide. La Guida web classificata `kind: artifact` resta esclusa dalle trasformazioni HTML. Preservare il nome HTML originale del download offline e la regola di consegna della Guida.
6. Usare Playwright con i browser dei controlli plugin. Eseguire `node .github/scripts/check_download_buttons.cjs` per la prova anonima dai pulsanti, `node scripts/verify-published-downloads.cjs` per tutti i file con e senza cache e `node scripts/qa-ag25-release.cjs live` per ricerca, ancore e uso offline. Confrontare gli stessi URL su desktop e mobile. Distinguere il corpo HTML ricevuto durante la navigazione dal file letto direttamente. Anche un inserimento del servizio di statistiche va segnalato se altera i byte. Non allentare il confronto e non modificare autonomamente le regole CDN. Non eseguire installer. I test nel CAD richiedono un collaudo distinto.
7. Procedere al merge solo con autorizzazione e controlli superati. Attendere la distribuzione del commit corretto e ripetere le prove pubbliche. In caso di problemi fermarsi o annullare il solo cambiamento interessato con un revert mirato e ripetere i controlli. Non ripubblicare versioni precedenti in automatico.
