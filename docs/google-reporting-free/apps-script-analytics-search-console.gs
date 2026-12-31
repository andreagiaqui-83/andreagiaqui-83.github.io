const SPREADSHEET_ID = '1Zxf83wL3gAJRF2tw-Lz9gGghHMVW6qbUcuAjkezndu0';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Report Google gratuito')
    .addItem('Test connessioni', 'testConnections')
    .addItem('Esegui report ora', 'runDailyGoogleReporting')
    .addItem('Inizializza report completo sito (30 giorni)', 'initializeSiteWideReporting')
    .addItem('Installa trigger giornaliero', 'installDailyTrigger')
    .addToUi();
}

function installDailyTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'runDailyGoogleReporting')
    .forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('runDailyGoogleReporting')
    .timeBased()
    .everyDays(1)
    .atHour(7)
    .create();

  setDashboardStatus_('Report giornaliero', 'Trigger installato', 'Esecuzione automatica ogni mattina, fuso Europe/Rome');
}

function testConnections() {
  const cfg = getConfig_();
  const date = dateOffset_(-1, cfg.TIMEZONE || 'Europe/Rome');

  try {
    const r = ga4Run_([], ['activeUsers'], date, date, null, cfg);
    const users = r.rows && r.rows.length ? Number(r.rows[0].metricValues[0].value || 0) : 0;
    setDashboardStatus_('Google Analytics 4', 'OK', 'Connessione attiva. Active users ieri: ' + users);
  } catch (e) {
    setDashboardStatus_('Google Analytics 4', 'ERRORE', String(e.message || e));
    throw e;
  }

  try {
    const site = detectSearchConsoleSite_(cfg);
    setDashboardStatus_('Google Search Console', 'OK', 'Proprietà rilevata: ' + site);
  } catch (e) {
    setDashboardStatus_('Google Search Console', 'ERRORE', String(e.message || e));
    throw e;
  }

  SpreadsheetApp.getActive().toast('Connessioni Google verificate.', 'Report Google gratuito', 5);
}

// Each collector reports its own outcome; failed reads retain historic rows.
let reportWarnings_ = [];
function runReportingJob_(name, start, end, collect) {
  ensureSiteSheet_('Reporting_Status', ['Collector', 'CheckedAt', 'StartDate', 'EndDate', 'Status', 'Note']);
  reportWarnings_ = [];
  let status = 'OK', note = '';
  try { collect(); if (reportWarnings_.length) status = 'LIMITATO'; note = reportWarnings_.join(' | '); }
  catch (e) { status = 'ERRORE'; note = String(e.message || e); console.warn(name + ': ' + note); }
  replaceRowsForDates_('Reporting_Status', [name], [[name, new Date().toISOString(), start, end, status,
    note || 'Lettura completata; dati recenti soggetti ad aggiornamento.']]);
  return status;
}
function reportState_(name, date) {
  const row = rowsForDate_('Reporting_Status', name)[0];
  if (!row || date < row[2] || date > row[3] || row[4] === 'ERRORE') return null;
  return row;
}
function runDailyGoogleReporting() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return; // Avoid overlap with a manual refresh.
  try {
    const cfg = getConfig_(), tz = cfg.TIMEZONE || 'Europe/Rome';
    const reportDate = dateOffset_(-1, tz), startDate = dateOffset_(-7, tz);
    const ga = [];
    ga.push(runReportingJob_('GA4_Site_Events', dateOffset_(-3, tz), reportDate, () => {
      collectSiteMeasurementRolling_(3, cfg);
      for (let i=3;i>=1;i--) {
        const state=rowsForDate_('GA4_Site_Status', dateOffset_(-i,tz))[0];
        if (!state || state[1]==='ERRORE') throw new Error('Raccolta eventi incompleta: consultare GA4_Site_Status.');
        if (state[1]==='LIMITATO') reportWarnings_.push(state[2]);
      }
    }));
    ga.push(runReportingJob_('GA4_Daily', reportDate, reportDate, () => collectGa4Daily_(reportDate, cfg)));
    ga.push(runReportingJob_('GA4_Sources', reportDate, reportDate, () => collectGa4Sources_(reportDate, cfg)));
    ga.push(...collectSiteWideReporting_(7, cfg));
    const gsc = [
      runReportingJob_('GSC_Landing', startDate, reportDate, () => collectSearchConsoleRolling_(7, cfg)),
      runReportingJob_('GSC_Site', startDate, reportDate, () => collectSearchConsoleSiteWideRolling_(7, cfg)),
      runReportingJob_('GSC_Indexing', dateOffset_(0,tz), dateOffset_(0,tz), () => collectServiceIndexing_(cfg))
    ];
    buildDailyReport_(reportDate, cfg);
    const status = values => values.includes('ERRORE') ? 'INCOMPLETO' : values.includes('LIMITATO') ? 'LIMITATO' : 'OK';
    setDashboardStatus_('Google Analytics 4', status(ga), 'Controllo: ' + new Date().toISOString() + '. Dettagli in Reporting_Status.');
    setDashboardStatus_('Google Search Console', status(gsc), 'Solo dati finalizzati disponibili; date Search Console in America/Los_Angeles. Dettagli in Reporting_Status.');
    setDashboardStatus_('Report giornaliero', status(ga.concat(gsc)), 'Data report: ' + reportDate + '. Assenza di dati non significa zero.');
  } finally { lock.releaseLock(); }
}

// Read-only inspection of Google's stored index state, not a live test or indexing request.
function collectServiceIndexing_(cfg) {
  const date=dateOffset_(0,cfg.TIMEZONE || 'Europe/Rome'), site=detectSearchConsoleSite_(cfg);
  ensureSiteSheet_('GSC_Indexing', ['Date','URL','CheckedAt','Verdict','Coverage','LastCrawl','GoogleCanonical','UserCanonical','FetchState']);
  const paths=['/pdf-in-dwg/','/pdf-in-revit-bim/','/nuvole-di-punti-cad-bim/','/render-planimetrie-commerciali/',
    '/', '/lezioni-autocad/', '/preventivo/', '/ag-cad-tools/', '/contatti/', '/portfolio/', '/disegnatore-online/', '/privacy/',
    '/servizi/', '/en/ag-cad-tools/', '/portfolio/scansioni/', '/portfolio/ifc/', '/portfolio/restituzione-nuvola/',
    '/portfolio/schizzi/', '/portfolio/sezioni-storiche/', '/portfolio/riqualificazione/', '/portfolio/commerciali/',
    '/portfolio/pantheon/', '/portfolio/torre-di-pisa/', '/portfolio/campus-ottobrunn/', '/portfolio/living-bim-texas/', '/portfolio/planimetrie-docfa/'];
  const rows=paths.map(path=>{
    const url='https://'+cfg.SITE_DOMAIN+path;
    const data=gscFetch_('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect','post',{inspectionUrl:url,siteUrl:site,languageCode:'it-IT'});
    const state=data.inspectionResult?.indexStatusResult;
    if (!state) throw new Error('Controllo URL senza stato: '+url);
    return [date,url,new Date().toISOString(),state.verdict || 'VERDICT_UNSPECIFIED',state.coverageState || '',state.lastCrawlTime || '',state.googleCanonical || '',state.userCanonical || '',state.pageFetchState || ''];
  });
  replaceRowsForDates_('GSC_Indexing',[date],rows);
}

function collectGa4Daily_(date, cfg) {
  const landingFilter = {
    filter: {
      fieldName: 'landingPagePlusQueryString',
      stringFilter: {matchType: 'BEGINS_WITH', value: cfg.LANDING_PATH, caseSensitive: false}
    }
  };

  const core = ga4Run_(
    [],
    ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagedSessions', 'engagementRate', 'userEngagementDuration', 'keyEvents'],
    date,
    date,
    landingFilter,
    cfg
  );

  const vals = core.rows && core.rows.length ? core.rows[0].metricValues.map(v => Number(v.value || 0)) : [0,0,0,0,0,0,0,0];
  const [activeUsers, newUsers, sessions, views, engagedSessions, engagementRate, engagementSeconds, keyEvents] = vals;

  let generateLead = 0;
  try {
    const leadFilter = {
      andGroup: {
        expressions: [
          {filter: {fieldName: 'eventName', stringFilter: {matchType: 'EXACT', value: 'generate_lead', caseSensitive: true}}},
          // Match the lesson entry cohort, including confirmations on the shared contact page.
          landingFilter
        ]
      }
    };
    const lead = ga4Run_(['eventName'], ['eventCount'], date, date, leadFilter, cfg);
    if (lead.rows && lead.rows.length) generateLead = Number(lead.rows[0].metricValues[0].value || 0);
  } catch (e) {
    throw new Error('Lettura generate_lead fallita; dati precedenti conservati. ' + e);
  }

  const avgEngagementSec = sessions > 0 ? engagementSeconds / sessions : 0;
  replaceRowsForDates_('GA4_Daily', [date], [[
    date, cfg.LANDING_PATH, activeUsers, newUsers, sessions, views, engagedSessions,
    engagementRate, avgEngagementSec, keyEvents, generateLead
  ]]);
}

function collectGa4Sources_(date, cfg) {
  const dims = ['sessionSource', 'sessionMedium', 'sessionCampaignName', 'sessionDefaultChannelGroup'];
  const metrics = ['activeUsers', 'sessions', 'screenPageViews', 'engagedSessions', 'keyEvents'];
  const landingFilter = {
    filter: {
      fieldName: 'landingPagePlusQueryString',
      stringFilter: {matchType: 'BEGINS_WITH', value: cfg.LANDING_PATH, caseSensitive: false}
    }
  };

  const base = ga4Run_(dims, metrics, date, date, landingFilter, cfg);
  const leadMap = {};

  try {
    const leadFilter = {
      andGroup: {
        expressions: [
          {filter: {fieldName: 'eventName', stringFilter: {matchType: 'EXACT', value: 'generate_lead', caseSensitive: true}}},
          // Match the lesson entry cohort, including confirmations on the shared contact page.
          landingFilter
        ]
      }
    };
    const leadReport = ga4Run_(dims, ['eventCount'], date, date, leadFilter, cfg);
    (leadReport.rows || []).forEach(row => {
      const key = row.dimensionValues.map(v => v.value || '').join('||');
      leadMap[key] = Number(row.metricValues[0].value || 0);
    });
  } catch (e) {
    throw new Error('Lettura generate_lead per sorgente fallita; dati precedenti conservati. ' + e);
  }

  const rows = (base.rows || []).map(row => {
    const d = row.dimensionValues.map(v => v.value || '');
    const m = row.metricValues.map(v => Number(v.value || 0));
    const key = d.join('||');
    return [date, d[0], d[1], d[2], d[3], m[0], m[1], m[2], m[3], m[4], leadMap[key] || 0];
  });

  replaceRowsForDates_('GA4_Sources', [date], rows);
}

// Separate from the lesson landing reports and Ads campaign configuration.
// No query strings, client IDs, request IDs or form contents are exported.
function collectSiteMeasurementRolling_(days, cfg) {
  ensureSiteSheet_('GA4_Site_Events', ['Date', 'PagePath', 'EventName', 'EventCount', 'KeyEvents']);
  ensureSiteSheet_('GA4_Site_Status', ['Date', 'Status', 'Note']);
  for (let i = days; i >= 1; i--) {
    const date = dateOffset_(-i, cfg.TIMEZONE || 'Europe/Rome');
    try {
      collectSiteMeasurement_(date, cfg);
    } catch (e) {
      // Preserve previous successful rows; never replace a failed read with zero.
      replaceRowsForDates_('GA4_Site_Status', [date], [[date, 'ERRORE', String(e.message || e)]]);
      console.warn('Site measurement ' + date + ': ' + e);
    }
  }
}

function collectSiteMeasurement_(date, cfg) {
  const names = ['form_view', 'form_start', 'form_complete', 'form_submit_attempt', 'form_error',
    'service_quote_success', 'generate_lead', 'contact_click', 'cta_click', 'plugin_installer_download', 'review_read_click', 'review_write_click',
    'plugin_zip_click', 'plugin_offline_guide_click', 'plugin_web_guide_click', 'plugin_pc_link_copy', 'quote_phone_click', 'quote_whatsapp_click', 'quote_email_click'];
  const filter = {andGroup: {expressions: [
    {filter: {fieldName: 'eventName', inListFilter: {values: names, caseSensitive: true}}},
    {filter: {fieldName: 'hostName', inListFilter: {values: [cfg.SITE_DOMAIN, 'www.' + cfg.SITE_DOMAIN], caseSensitive: false}}}
  ]}};
  const data = ga4Run_(['pagePath', 'eventName'], ['eventCount', 'keyEvents'], date, date, filter, cfg);
  if (Number(data.rowCount || 0) > (data.rows || []).length) throw new Error('Risposta GA4 incompleta: righe oltre il limite. Dati precedenti conservati.');
  const rows = (data.rows || []).map(r => [date, r.dimensionValues[0].value || '', r.dimensionValues[1].value || '',
    Number(r.metricValues[0].value || 0), Number(r.metricValues[1].value || 0)]);
  replaceRowsForDates_('GA4_Site_Events', [date], rows);
  const limited = data.metadata && (data.metadata.subjectToThresholding || data.metadata.dataLossFromOtherRow || (data.metadata.samplingMetadatas || []).length);
  replaceRowsForDates_('GA4_Site_Status', [date], [[date, limited ? 'LIMITATO' : 'OK',
    limited ? 'GA4 segnala soglie, campionamento o aggregazioni: conteggi da interpretare con cautela.' : 'Lettura completata. Solo eventi misurati con consenso; dati recenti soggetti ad aggiornamento.']]);
}

function ensureSiteSheet_(name, header) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() > 0) {
    const current = sh.getRange(1, 1, 1, header.length).getValues()[0];
    if (current.join('|') !== header.join('|')) throw new Error('Intestazioni inattese in ' + name + ': nessuna sovrascrittura.');
  } else {
    sh.getRange(1, 1, 1, header.length).setValues([header]);
  }
  // New Sheets can coerce ISO strings to Date objects. Keep date keys as text
  // so rolling replacements and summary lookups remain idempotent.
  const count = sh.getLastRow() - 1;
  const dates = count > 0 ? sh.getRange(2, 1, count, 1).getValues().map(r => [
    Object.prototype.toString.call(r[0]) === '[object Date]'
      ? Utilities.formatDate(r[0], ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd')
      : String(r[0] || '')
  ]) : [];
  sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setNumberFormat('@');
  if (dates.length) sh.getRange(2, 1, dates.length, 1).setValues(dates);
  sh.setFrozenRows(1);
}

function addSiteMeasurementSummary_(rows, generatedAt, date) {
  const state = rowsForDate_('GA4_Site_Status', date)[0];
  if (!state || state[1] === 'ERRORE') {
    addReportRow_(rows, generatedAt, date, 'GA4 sito', 'Stato dati', 'Non disponibili', state ? state[2] : 'Raccolta eventi sito non eseguita.');
    return;
  }
  const events = rowsForDate_('GA4_Site_Events', date);
  const total = (event, paths) => events.filter(r => r[2] === event && paths.includes(String(r[1]).replace(/index\.html$/, ''))).reduce((sum, r) => sum + Number(r[3] || 0), 0);
  const note = state[2] + ' Eventi misurati, non totale delle richieste ricevute via email.';
  addReportRow_(rows, generatedAt, date, 'GA4 sito', 'Preventivi confermati · service_quote_success', total('service_quote_success', ['/', '/preventivo/']), note);
  addReportRow_(rows, generatedAt, date, 'GA4 sito', 'Richieste lezioni · generate_lead', total('generate_lead', ['/lezioni-autocad/', '/contatti/']), note);
  if (date >= '2026-12-12') {
    for (const [event, label] of [['quote_phone_click','Telefono'],['quote_whatsapp_click','WhatsApp'],['quote_email_click','Email']]) {
      addReportRow_(rows, generatedAt, date, 'Preventivo · contatti', label, total(event, ['/preventivo/']), 'Clic sui recapiti principali. Non prova l’invio o la chiamata. ' + state[2]);
    }
    for (const [event, label] of [['plugin_zip_click','Pacchetto ZIP'],['plugin_offline_guide_click','Guida offline'],['plugin_web_guide_click','Guida web'],['plugin_pc_link_copy','Link per PC copiato']]) {
      addReportRow_(rows, generatedAt, date, 'AG CAD Tools · azioni', label, total(event, ['/ag-cad-tools/']), 'Clic o copia confermata, senza dati di installazione. ' + state[2]);
    }
  } else for (const event of ['form_view', 'form_start', 'form_submit_attempt', 'form_error']) {
    addReportRow_(rows, generatedAt, date, 'GA4 Preventivo', event, total(event, ['/preventivo/']), 'Interazione o tentativo, non contatto acquisito. ' + state[2]);
  }
  if (date >= '2026-12-05') {
    for (const [event, label] of [['review_read_click', 'Clic per leggere le recensioni'], ['review_write_click', 'Clic per scrivere una recensione']]) {
      addReportRow_(rows, generatedAt, date, 'Lezioni · LeTueLezioni.it', label + ' · ' + event, total(event, ['/lezioni-autocad/']),
        'Clic con consenso Analytics dal 5 dicembre 2026; non recensioni inviate né persone uniche. ' + state[2]);
    }
  }
  if (date >= '2026-12-27') addCadBimSummary_(rows, generatedAt, date, events, state[1]);
}

// Keep the daily event collector, historical goals and import into Ads independent.
function addCadBimSummary_(rows, generatedAt, date, events, status) {
  const add = (section, metric, value, note) => addReportRow_(rows, generatedAt, date, section, metric, value, note);
  const path = value => String(value || '').replace(/index\.html$/, '');
  const buttons = {
    '/contatti/': {contact_addplus:'Contatti · Biglietto digitale AddPlus'},
    '/': {home_dwg:'Home · DWG', home_revit:'Home · Revit', home_nuvole:'Home · Nuvole di punti'},
    '/pdf-in-dwg/': {estimate_dwg_hero:'DWG · Preventivo iniziale', estimate_dwg_case:'DWG · Preventivo dopo il confronto', case_dwg_preview:'DWG · Apri il caso'},
    '/pdf-in-revit-bim/': {estimate_revit_hero:'Revit · Preventivo iniziale', estimate_revit_case:'Revit · Preventivo dopo il confronto', case_revit_preview:'Revit · Apri il caso'},
    '/nuvole-di-punti-cad-bim/': {estimate_nuvole_hero:'Nuvole · Preventivo iniziale', estimate_scan_cad:'Nuvole · Scan to CAD', estimate_scan_bim:'Nuvole · Scan to BIM', case_campus:'Nuvole · Apri il campus', case_texas:'Nuvole · Living BIM Texas'},
    '/portfolio/living-bim-texas/': {estimate_texas_cad:'Texas · CAD', estimate_texas_bim:'Texas · BIM'},
    '/render-planimetrie-commerciali/': {estimate_render_gallery:'Render · Preventivo dalla galleria'},
    '/portfolio/': {
      estimate_residenze_dwg:'Residenze · DWG', estimate_residenze_revit:'Residenze · Revit', estimate_residenze_3d:'Residenze · AutoCAD 3D',
      estimate_campus:'Campus · Nuvole', estimate_campus_cad:'Campus · CAD', estimate_campus_bim:'Campus · BIM',
      estimate_torre:'Torre di Pisa · Nuvole', estimate_pantheon:'Pantheon · Nuvole',
      case_texas_tile:'Portfolio · Texas dalla selezione', case_texas_archive:'Portfolio · Texas dall’archivio'
    }
  };
  const forms = {
    contatto_dwg:'DWG', contatto_revit:'Revit', contatto_cad3d:'AutoCAD 3D', contatto_nuvole:'Nuvole di punti',
    contatto_scan_cad:'Scan to CAD', contatto_scan_bim:'Scan to BIM', contatto_docfa:'DOCFA', contatto_meccanica:'Meccanica',
    contatto_computo:'Computi', contatto_render:'Render e planimetrie', contatto_servizi:'Altri servizi',
    contatto_studio:'Collaborazioni con studi', contatto_lezioni:'Lezioni'
  };
  const observed = (page, name) => {
    const values = events.filter(r => path(r[1]) === page && r[2] === name).map(r => Number(r[3]));
    return values.every(v => Number.isSafeInteger(v) && v > 0) ? values.reduce((a,b) => a+b, 0) : NaN;
  };
  const completed = observed('/contatti/', 'form_complete'), lessons = observed('/contatti/', 'generate_lead');
  const pages = Object.keys(buttons);
  const counts = new Map(), clicks = new Map(), byPage = new Map();
  let issue = status !== 'OK' ? 'Raccolta eventi limitata.' : '';
  if (!issue && (completed || Object.keys(buttons).some(p => observed(p, 'cta_click')))) {
    try {
      const cfg = getConfig_();
      const list = (fieldName, values) => ({filter:{fieldName, inListFilter:{values, caseSensitive:true}}});
      const filter = {andGroup:{expressions:[siteHostFilter_(cfg), list('eventName',['cta_click','form_complete']),
        list('pagePath',pages.concat(pages.map(p => p+'index.html'))),
        list('contentId', Object.keys(forms).concat(...Object.values(buttons).map(group => Object.keys(group))))]}};
      const before = reportWarnings_.length;
      const data = ga4Run_(['pagePath','eventName','contentId'], ['eventCount'], date, date, filter, cfg);
      if (reportWarnings_.length !== before) throw new Error('Dati limitati');
      for (const r of data.rows || []) {
        const [p, name, id] = r.dimensionValues.map(d => d.value), page = path(p), n = Number(r.metricValues[0].value);
        if (!Number.isSafeInteger(n) || n <= 0) throw new Error('Conteggio non valido');
        if (name === 'form_complete' && page === '/contatti/' && Object.keys(forms).includes(id)) {
          counts.set(id, (counts.get(id) || 0) + n);
        } else if (name === 'cta_click' && pages.includes(page) && Object.keys(buttons[page] || {}).includes(id)) {
          const label = buttons[page][id];
          clicks.set(label, (clicks.get(label) || 0) + n);
          byPage.set(page, (byPage.get(page) || 0) + n);
        }
      }
    } catch (_) {
      issue = 'Dettaglio GA4 indisponibile o incompleto. Verificare contentId.';
    }
  }
  const known = Array.from(counts.values()).reduce((a,b) => a+b, 0);
  const studio = counts.get('contatto_studio') || 0;
  // Only infer a missing category when the complete breakdown reconciles with the event totals.
  if (!issue && completed > 0 && known === completed && (counts.get('contatto_lezioni') || 0) === lessons) {
    const note = 'Solo conferme del modulo Contatti con consenso. Le lezioni sono conteggiate a parte.';
    add('Contatti · conferme', 'Servizi', completed - lessons - studio, note);
    add('Contatti · conferme', forms.contatto_studio, studio, note);
    for (const [id,n] of counts) if (id !== 'contatto_studio' && id !== 'contatto_lezioni') {
      add('Contatti · dettaglio servizi', forms[id], n, 'Parte delle conferme Servizi. Non sommare al totale.');
    }
  } else {
    add('Contatti · conferme', 'Servizi e collaborazioni', 'n.d.', issue || (completed === 0 && lessons === 0 ?
      'Nessuna riga di conferma sul modulo Contatti.' : 'Conferme incomplete o discordanti. Verificare form_complete, generate_lead e contentId su Contatti.'));
  }
  for (const [page,n] of byPage) if (!(n <= observed(page,'cta_click'))) issue = 'Clic discordanti con la raccolta per pagina.';
  if (issue || !clicks.size) add('CAD e BIM · pulsanti', 'Clic per pulsante', 'n.d.', issue || 'Nessuna riga con un pulsante CAD o BIM riconosciuto.');
  else for (const [label,n] of clicks) add('CAD e BIM · pulsanti', label, n, 'Clic sul pulsante. Non sommare ai recapiti o alle richieste confermate.');
}


function initializeSiteWideReporting() {
  const cfg = getConfig_();
  ensureSiteWideSheets_();
  collectSiteWideReporting_(30, cfg);
  runReportingJob_('GSC_Site', dateOffset_(-30, cfg.TIMEZONE || 'Europe/Rome'), dateOffset_(-1, cfg.TIMEZONE || 'Europe/Rome'), () => collectSearchConsoleSiteWideRolling_(30, cfg));
  SpreadsheetApp.getActive().toast('Report completo inizializzato: ultimi 30 giorni richiesti a GA4 e Search Console.', 'Report Google gratuito', 7);
}

function ensureSiteWideSheets_() {
  ensureSiteSheet_('GSC_Site_Daily', ['Date','Clicks','Impressions','CTR','Position']);
  ensureSiteSheet_('GSC_Landing_Daily', ['Date','Clicks','Impressions','CTR','Position']);
  ensureSiteSheet_('GA4_Site_Daily', ['Date', 'ActiveUsers', 'NewUsers', 'Sessions', 'Views', 'EngagedSessions', 'EngagementRate', 'AvgEngagementSec', 'KeyEvents']);
  ensureSiteSheet_('GA4_Site_Pages', ['Date', 'PagePath', 'ActiveUsers', 'NewUsers', 'Sessions', 'Views', 'EngagedSessions', 'EngagementRate', 'AvgEngagementSec', 'KeyEvents']);
  ensureSiteSheet_('GA4_Site_Sources', ['Date', 'Source', 'Medium', 'ChannelGroup', 'ActiveUsers', 'NewUsers', 'Sessions', 'Views', 'EngagedSessions', 'EngagementRate', 'AvgEngagementSec', 'KeyEvents']);
  ensureSiteSheet_('GA4_Site_Devices', ['Date', 'DeviceCategory', 'OperatingSystem', 'Browser', 'Language', 'ActiveUsers', 'NewUsers', 'Sessions', 'Views', 'EngagedSessions', 'EngagementRate', 'AvgEngagementSec', 'KeyEvents']);
  ensureSiteSheet_('GA4_Site_Geo', ['Date', 'Country', 'Region', 'City', 'ActiveUsers', 'NewUsers', 'Sessions', 'Views', 'EngagedSessions', 'EngagementRate', 'AvgEngagementSec']);
  ensureSiteSheet_('GA4_Downloads', ['Date', 'Installer', 'Downloads']);
  ensureSiteSheet_('GA4_Downloads_ByFile', ['Date', 'FileName', 'Version', 'Clicks']);
  ensureSiteSheet_('GSC_All_Queries', ['Date', 'Query', 'Clicks', 'Impressions', 'CTR', 'Position']);
  ensureSiteSheet_('GSC_All_Pages', ['Date', 'Page', 'Clicks', 'Impressions', 'CTR', 'Position']);
}

function collectSiteWideReporting_(days, cfg) {
  ensureSiteWideSheets_();
  const tz = cfg.TIMEZONE || 'Europe/Rome';
  const startDate = dateOffset_(-days, tz);
  const endDate = dateOffset_(-1, tz);
  const dates = [];
  for (let i = days; i >= 1; i--) dates.push(dateOffset_(-i, tz));
  const jobs = [
    ['GA4_Site_Daily', collectGa4SiteDailyRange_],
    ['GA4_Site_Pages', collectGa4SitePagesRange_],
    ['GA4_Site_Sources', collectGa4SiteSourcesRange_],
    ['GA4_Site_Devices', collectGa4SiteDevicesRange_],
    ['GA4_Site_Geo', collectGa4SiteGeoRange_],
    ['GA4_Downloads', collectGa4DownloadsRange_],
    ['GA4_Downloads_ByFile', collectGa4DownloadsByFileRange_],
    ['GA4_Entrances', collectEntrances_]
  ];
  return jobs.map(job => runReportingJob_(job[0], startDate, endDate, () => job[1](startDate, endDate, dates, cfg)));
}

// Manual backfill for the entry tab only. Do not reset unrelated historical series.
function refreshEntryHistory() {
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const cfg=getConfig_(), tz=cfg.TIMEZONE || 'Europe/Rome';
    const dates=Array.from({length:90},(_,k)=>dateOffset_(k-90,tz));
    const status=runReportingJob_('GA4_Entrances',dates[0],dates[89],()=>{
      collectEntrances_(dates[0],dates[89],dates,cfg,true);
    });
    if (status!=='OK') throw new Error('Verificare GA4_Entrances in Reporting_Status.');
  } finally {lock.releaseLock();}
}

// Aggregate recognised public paths only. Never persist query strings or arbitrary paths.
function collectEntrances_(startDate, endDate, dates, cfg, history) {
  const name = 'GA4_Entrances';
  ensureSiteSheet_(name, ['Date', 'Landing', 'Sessions', 'EngagedSessions']);
  const data = ga4Run_(['date','landingPage'], ['sessions','engagedSessions'], startDate, endDate, siteHostFilter_(cfg), cfg);
  if (history && (!(data.rows || []).length || reportWarnings_.length)) throw new Error('Dati di ingresso incompleti. Storico conservato.');
  const known = new Set(['/','/pdf-in-dwg/','/pdf-in-revit-bim/','/nuvole-di-punti-cad-bim/','/render-planimetrie-commerciali/',
    '/lezioni-autocad/', '/preventivo/', '/ag-cad-tools/', '/contatti/', '/portfolio/', '/disegnatore-online/', '/privacy/',
    '/servizi/', '/en/ag-cad-tools/', '/portfolio/scansioni/', '/portfolio/ifc/', '/portfolio/restituzione-nuvola/',
    '/portfolio/schizzi/', '/portfolio/sezioni-storiche/', '/portfolio/riqualificazione/', '/portfolio/commerciali/',
    '/portfolio/pantheon/', '/portfolio/torre-di-pisa/', '/portfolio/campus-ottobrunn/', '/portfolio/living-bim-texas/', '/portfolio/planimetrie-docfa/']);
  const summary = new Map();
  for (const r of data.rows || []) {
    const date=ga4DateIso_(r.dimensionValues[0].value);
    const path=String(r.dimensionValues[1].value||'').split(/[?#]/)[0].replace(/index\.html$/,'');
    const key=path.replace(/^https?:\/\/(?:www\.)?andreagiaquinto\.it(?=\/)/i,'');
    const slug=key.replace(/^\/+|\/+$/g,'');
    const route=slug ? '/'+slug+'/' : key==='/' ? '/' : '';
    const page=known.has(route) ? route :
      (!key || key==='(not set)' ? 'Non attribuita' : 'Altra pagina');
    const id=date+'|'+page, line=summary.get(id)||[date,page,0,0];
    line[2]+=Number(r.metricValues[0].value||0);line[3]+=Number(r.metricValues[1].value||0);summary.set(id,line);
  }
  replaceRowsForDates_(name, dates, [...summary.values()]);
}

function siteHostFilter_(cfg) {
  return {filter: {fieldName: 'hostName', inListFilter: {values: [cfg.SITE_DOMAIN, 'www.' + cfg.SITE_DOMAIN], caseSensitive: false}}};
}

function assertGa4Complete_(data, label) {
  if (Number(data.rowCount || 0) > (data.rows || []).length) throw new Error(label + ': risposta GA4 incompleta; dati precedenti conservati.');
}

function ga4DateIso_(value) {
  const s = String(value || '');
  return /^\d{8}$/.test(s) ? s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8) : s;
}

function collectGa4SiteDailyRange_(startDate, endDate, dates, cfg) {
  const metrics = ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagedSessions', 'engagementRate', 'userEngagementDuration', 'keyEvents'];
  const data = ga4Run_(['date'], metrics, startDate, endDate, siteHostFilter_(cfg), cfg);
  assertGa4Complete_(data, 'GA4_Site_Daily');
  const byDate = {};
  (data.rows || []).forEach(r => {
    const d = ga4DateIso_(r.dimensionValues[0].value);
    const m = r.metricValues.map(v => Number(v.value || 0));
    byDate[d] = [d, m[0], m[1], m[2], m[3], m[4], m[5], m[2] > 0 ? m[6] / m[2] : 0, m[7]];
  });
  replaceRowsForDates_('GA4_Site_Daily', dates, dates.map(d => byDate[d] || [d,0,0,0,0,0,0,0,0]));
}

function collectGa4SitePagesRange_(startDate, endDate, dates, cfg) {
  const metrics = ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagedSessions', 'engagementRate', 'userEngagementDuration', 'keyEvents'];
  const data = ga4Run_(['date', 'pagePath'], metrics, startDate, endDate, siteHostFilter_(cfg), cfg);
  assertGa4Complete_(data, 'GA4_Site_Pages');
  const rows = (data.rows || []).map(r => {
    const m = r.metricValues.map(v => Number(v.value || 0));
    return [ga4DateIso_(r.dimensionValues[0].value), r.dimensionValues[1].value || '', m[0], m[1], m[2], m[3], m[4], m[5], m[2] > 0 ? m[6] / m[2] : 0, m[7]];
  });
  replaceRowsForDates_('GA4_Site_Pages', dates, rows);
}

function collectGa4SiteSourcesRange_(startDate, endDate, dates, cfg) {
  const metrics = ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagedSessions', 'engagementRate', 'userEngagementDuration', 'keyEvents'];
  const dims = ['date', 'sessionSource', 'sessionMedium', 'sessionDefaultChannelGroup'];
  const data = ga4Run_(dims, metrics, startDate, endDate, siteHostFilter_(cfg), cfg);
  assertGa4Complete_(data, 'GA4_Site_Sources');
  const rows = (data.rows || []).map(r => {
    const m = r.metricValues.map(v => Number(v.value || 0));
    return [ga4DateIso_(r.dimensionValues[0].value), r.dimensionValues[1].value || '', r.dimensionValues[2].value || '', r.dimensionValues[3].value || '', m[0], m[1], m[2], m[3], m[4], m[5], m[2] > 0 ? m[6] / m[2] : 0, m[7]];
  });
  replaceRowsForDates_('GA4_Site_Sources', dates, rows);
}

function collectGa4SiteDevicesRange_(startDate, endDate, dates, cfg) {
  const metrics = ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagedSessions', 'engagementRate', 'userEngagementDuration', 'keyEvents'];
  const dims = ['date', 'deviceCategory', 'operatingSystem', 'browser', 'language'];
  const data = ga4Run_(dims, metrics, startDate, endDate, siteHostFilter_(cfg), cfg);
  assertGa4Complete_(data, 'GA4_Site_Devices');
  const rows = (data.rows || []).map(r => {
    const m = r.metricValues.map(v => Number(v.value || 0));
    return [ga4DateIso_(r.dimensionValues[0].value), r.dimensionValues[1].value || '', r.dimensionValues[2].value || '', r.dimensionValues[3].value || '', r.dimensionValues[4].value || '', m[0], m[1], m[2], m[3], m[4], m[5], m[2] > 0 ? m[6] / m[2] : 0, m[7]];
  });
  replaceRowsForDates_('GA4_Site_Devices', dates, rows);
}

function collectGa4SiteGeoRange_(startDate, endDate, dates, cfg) {
  const metrics = ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagedSessions', 'engagementRate', 'userEngagementDuration'];
  const dims = ['date', 'country', 'region', 'city'];
  const data = ga4Run_(dims, metrics, startDate, endDate, siteHostFilter_(cfg), cfg);
  assertGa4Complete_(data, 'GA4_Site_Geo');
  const rows = (data.rows || []).map(r => {
    const m = r.metricValues.map(v => Number(v.value || 0));
    return [ga4DateIso_(r.dimensionValues[0].value), r.dimensionValues[1].value || '', r.dimensionValues[2].value || '', r.dimensionValues[3].value || '', m[0], m[1], m[2], m[3], m[4], m[5], m[2] > 0 ? m[6] / m[2] : 0];
  });
  replaceRowsForDates_('GA4_Site_Geo', dates, rows);
}

function collectGa4DownloadsRange_(startDate, endDate, dates, cfg) {
  const filter = {andGroup: {expressions: [
    {filter: {fieldName: 'eventName', stringFilter: {matchType: 'EXACT', value: 'plugin_installer_download', caseSensitive: true}}},
    siteHostFilter_(cfg)
  ]}};
  const data = ga4Run_(['date'], ['eventCount'], startDate, endDate, filter, cfg);
  assertGa4Complete_(data, 'GA4_Downloads');
  const byDate = {};
  (data.rows || []).forEach(r => {
    const d = ga4DateIso_(r.dimensionValues[0].value);
    byDate[d] = Number(r.metricValues[0].value || 0);
  });
  replaceRowsForDates_('GA4_Downloads', dates, dates.map(d => [d, 'AG CAD Tools', byDate[d] || 0]));
}

// fileName is a standard GA4 dimension, populated by the existing file_name parameter.
// Keep unattributed clicks: historic events may predate that parameter.
function collectGa4DownloadsByFileRange_(startDate, endDate, dates, cfg) {
  const filter = {andGroup: {expressions: [
    {filter: {fieldName: 'eventName', stringFilter: {matchType: 'EXACT', value: 'plugin_installer_download', caseSensitive: true}}},
    siteHostFilter_(cfg)
  ]}};
  const data = ga4Run_(['date', 'fileName'], ['eventCount'], startDate, endDate, filter, cfg);
  assertGa4Complete_(data, 'GA4_Downloads_ByFile');
  const grouped = new Map();
  (data.rows || []).forEach(r => {
    const date = ga4DateIso_(r.dimensionValues[0].value);
    const match = /^(?:\/downloads\/ag-cad-tools\/)?(AG_CAD_Tools_(\d+(?:\.\d+){1,3})_Setup\.exe)$/.exec(r.dimensionValues[1].value || '');
    const clicks = Number(r.metricValues[0].value);
    if (!dates.includes(date) || !Number.isSafeInteger(clicks) || clicks < 0) throw new Error('Dettaglio installer non valido; dati precedenti conservati.');
    const file = match ? match[1] : 'Non disponibile', version = match ? match[2] : 'Non disponibile';
    const key = date + '|' + file;
    if (!grouped.has(key)) grouped.set(key, [date, file, version, 0]);
    grouped.get(key)[3] += clicks;
  });
  // Never export arbitrary filenames, URLs, query strings or spreadsheet formulas.
  const rows = Array.from(grouped.values()).sort((a,b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  replaceRowsForDates_('GA4_Downloads_ByFile', dates, rows);
}

function collectSearchConsoleSiteWideRolling_(days, cfg) {
  ensureSiteWideSheets_();
  const tz = cfg.TIMEZONE || 'Europe/Rome';
  const endDate = dateOffset_(-1, tz);
  const startDate = dateOffset_(-days, tz);
  const site = detectSearchConsoleSite_(cfg);
  const queryData = gscQuery_(site, {startDate, endDate, dimensions: ['date', 'query'], rowLimit: 25000, dataState: 'final'});
  const queryRows = (queryData.rows || []).map(r => [r.keys[0], r.keys[1], r.clicks || 0, r.impressions || 0, r.ctr || 0, r.position || 0]);
  const pageData = gscQuery_(site, {startDate, endDate, dimensions: ['date', 'page'], rowLimit: 25000, dataState: 'final'});
  const pageRows = (pageData.rows || []).map(r => [r.keys[0], r.keys[1], r.clicks || 0, r.impressions || 0, r.ctr || 0, r.position || 0]);
  const dates = [];
  for (let i = days; i >= 1; i--) dates.push(dateOffset_(-i, tz));
  const totals = gscQuery_(site, {startDate, endDate, dimensions:['date'], rowLimit:25000, dataState:'final'});
  ensureSiteSheet_('GSC_Site_Daily', ['Date','Clicks','Impressions','CTR','Position']);
  replaceRowsForDates_('GSC_Site_Daily', dates, (totals.rows || []).map(r => [r.keys[0],r.clicks,r.impressions,r.ctr,r.position]));
  replaceRowsForDates_('GSC_All_Queries', dates, queryRows);
  replaceRowsForDates_('GSC_All_Pages', dates, pageRows);
}

function addSiteWideSummary_(rows, generatedAt, date) {
  const site = rowsForDate_('GA4_Site_Daily', date);
  if (reportState_('GA4_Site_Daily', date) && site.length) {
    const r = site[0];
    addReportRow_(rows, generatedAt, date, 'GA4 sito completo', 'Utenti attivi', r[1], '');
    addReportRow_(rows, generatedAt, date, 'GA4 sito completo', 'Nuovi utenti', r[2], '');
    addReportRow_(rows, generatedAt, date, 'GA4 sito completo', 'Sessioni', r[3], '');
    addReportRow_(rows, generatedAt, date, 'GA4 sito completo', 'Visualizzazioni', r[4], '');
    addReportRow_(rows, generatedAt, date, 'GA4 sito completo', 'Engagement rate', r[6], '');
    addReportRow_(rows, generatedAt, date, 'GA4 sito completo', 'Tempo medio engagement/sessione (s)', r[7], '');
  }
  if (!reportState_('GA4_Site_Daily', date) || !site.length) addReportRow_(rows, generatedAt, date, 'GA4 sito completo', 'Stato dati', 'Non disponibili', 'Consultare Reporting_Status; righe storiche non confermate non sono dati aggiornati.');
  const downloadRows = rowsForDate_('GA4_Downloads', date);
  if (reportState_('GA4_Downloads', date) && downloadRows.length) {
    const downloads = downloadRows.reduce((sum, r) => sum + Number(r[2] || 0), 0);
    addReportRow_(rows, generatedAt, date, 'AG CAD Tools', 'Clic installer · plugin_installer_download', downloads, 'Clic sul download misurati con consenso Analytics; non prova il completamento del trasferimento.');
  } else addReportRow_(rows, generatedAt, date, 'AG CAD Tools', 'Clic installer', 'Non disponibili', 'Consultare Reporting_Status.');
  if (reportState_('GA4_Downloads_ByFile', date)) {
    rowsForDate_('GA4_Downloads_ByFile', date).forEach(r => {
      addReportRow_(rows, generatedAt, date, 'AG CAD Tools · dettaglio', 'Clic installer · versione ' + r[2], r[3],
        'Dettaglio del totale, da non sommare nuovamente. ' + (r[1] === 'Non disponibile' ? 'Nome file non disponibile in GA4; nessuna versione dedotta.' : 'File pubblico: ' + r[1] + '. Versione ricavata dal nome del file.'));
    });
  } else addReportRow_(rows, generatedAt, date, 'AG CAD Tools · dettaglio', 'Clic per versione', 'Non disponibili', 'Consultare Reporting_Status; il totale dei clic resta separato.');
}

function collectSearchConsoleRolling_(days, cfg) {
  const tz = cfg.TIMEZONE || 'Europe/Rome';
  const endDate = dateOffset_(-1, tz);
  const startDate = dateOffset_(-days, tz);
  const site = detectSearchConsoleSite_(cfg);
  const landingUrl = 'https://' + cfg.SITE_DOMAIN + cfg.LANDING_PATH;

  const queryPayload = {
    startDate,
    endDate,
    dimensions: ['date', 'query'],
    dimensionFilterGroups: [{filters: [{dimension: 'page', operator: 'contains', expression: landingUrl}]}],
    rowLimit: 25000,
    dataState: 'final'
  };
  const queryData = gscQuery_(site, queryPayload);
  const queryRows = (queryData.rows || []).map(r => [r.keys[0], r.keys[1], r.clicks || 0, r.impressions || 0, r.ctr || 0, r.position || 0]);

  const pagePayload = {
    startDate,
    endDate,
    dimensions: ['date', 'page'],
    dimensionFilterGroups: [{filters: [{dimension: 'page', operator: 'contains', expression: landingUrl}]}],
    rowLimit: 25000,
    dataState: 'final'
  };
  const pageData = gscQuery_(site, pagePayload);
  const pageRows = (pageData.rows || []).map(r => [r.keys[0], r.keys[1], r.clicks || 0, r.impressions || 0, r.ctr || 0, r.position || 0]);

  const dates = [];
  for (let i = days; i >= 1; i--) dates.push(dateOffset_(-i, tz));
  const totals = gscQuery_(site, {...pagePayload, dimensions:['date']});
  ensureSiteSheet_('GSC_Landing_Daily', ['Date','Clicks','Impressions','CTR','Position']);
  replaceRowsForDates_('GSC_Landing_Daily', dates, (totals.rows || []).map(r => [r.keys[0],r.clicks,r.impressions,r.ctr,r.position]));
  replaceRowsForDates_('GSC_Queries', dates, queryRows);
  replaceRowsForDates_('GSC_Pages', dates, pageRows);
}

function buildDailyReport_(date, cfg) {
  const rows = [];
  const generatedAt = Utilities.formatDate(new Date(), cfg.TIMEZONE || 'Europe/Rome', 'yyyy-MM-dd HH:mm:ss');

  const ads = rowsForDate_('Ads_Daily', date);
  setDashboardStatus_('Google Ads', ads.length ? 'DATI PRESENTI' : 'NON DISPONIBILI', 'Export nel foglio per ' + date + ': ' + (ads.length ? 'presente; non verifica lo stato attuale delle campagne.' : 'assente; verificare lo script Ads.')) ;
  if (ads.length) {
    const r = ads[0];
    addReportRow_(rows, generatedAt, date, 'Google Ads', 'Impressioni', r[3], '');
    addReportRow_(rows, generatedAt, date, 'Google Ads', 'Clic', r[4], '');
    addReportRow_(rows, generatedAt, date, 'Google Ads', 'CTR', r[5], '');
    addReportRow_(rows, generatedAt, date, 'Google Ads', 'Costo €', r[6], '');
    addReportRow_(rows, generatedAt, date, 'Google Ads', 'CPC medio €', r[7], '');
    addReportRow_(rows, generatedAt, date, 'Google Ads', 'Conversioni', r[8], '');
    addReportRow_(rows, generatedAt, date, 'Google Ads', 'CPA €', r[10], '');
  } else {
    addReportRow_(rows, generatedAt, date, 'Google Ads', 'Stato dati', 'Non ancora disponibili', 'Lo script Google Ads deve essere attivo.');
  }

  const ga4 = rowsForDate_('GA4_Daily', date);
  if (reportState_('GA4_Daily', date) && ga4.length) {
    const r = ga4[0];
    addReportRow_(rows, generatedAt, date, 'GA4', 'Utenti attivi landing', r[2], '');
    addReportRow_(rows, generatedAt, date, 'GA4', 'Sessioni landing', r[4], '');
    addReportRow_(rows, generatedAt, date, 'GA4', 'Visualizzazioni landing', r[5], '');
    addReportRow_(rows, generatedAt, date, 'GA4', 'Engagement rate', r[7], '');
    addReportRow_(rows, generatedAt, date, 'GA4', 'generate_lead', r[10], '');
  }

  if (!reportState_('GA4_Daily', date) || !ga4.length) addReportRow_(rows, generatedAt, date, 'GA4', 'Stato dati', 'Non disponibili', 'Consultare Reporting_Status.');
  addSiteMeasurementSummary_(rows, generatedAt, date);
  addSiteWideSummary_(rows, generatedAt, date);

  for (const [job, sheet, section] of [['GSC_Landing','GSC_Landing_Daily','Search Console lezioni'], ['GSC_Site','GSC_Site_Daily','Search Console sito']]) {
    const data=rowsForDate_(sheet,date), state=reportState_(job,date);
    if (state && data.length) {
      addReportRow_(rows,generatedAt,date,section,'Clic organici',data[0][1],'Dati finalizzati; giorno Search Console in America/Los_Angeles.');
      addReportRow_(rows,generatedAt,date,section,'Impressioni organiche',data[0][2],'Totale API giornaliero, non somma delle query visibili. Non misura le URL indicizzate.');
    } else addReportRow_(rows,generatedAt,date,section,'Stato dati','Non disponibili','Nessuna riga finalizzata per il giorno oppure lettura fallita. Consultare Reporting_Status.');
  }

  const adsDaily = getSheet_('Ads_Daily').getDataRange().getValues().slice(1);
  const start = cfg.CAMPAIGN_START;
  const end = date;
  const cumulative = adsDaily
    .filter(r => String(r[0]) >= start && String(r[0]) <= end)
    .reduce((sum, r) => sum + Number(r[6] || 0), 0);
  const totalBudget = Number(cfg.CAMPAIGN_TOTAL_BUDGET_EUR || 0);
  if (totalBudget > 0) {
    addReportRow_(rows, generatedAt, date, 'Budget', 'Spesa cumulata €', cumulative, '');
    addReportRow_(rows, generatedAt, date, 'Budget', 'Budget residuo €', Math.max(0, totalBudget - cumulative), 'Budget totale deciso dall\'utente: ' + totalBudget + ' €');
  }

  replaceRowsForDates_('Daily_Report', [date], rows, 1);
}

function ga4Run_(dimensions, metrics, startDate, endDate, dimensionFilter, cfg) {
  const request = {
    dateRanges: [{startDate, endDate}],
    dimensions: (dimensions || []).map(name => ({name})),
    metrics: (metrics || []).map(name => ({name}))
  };
  if (dimensionFilter) request.dimensionFilter = dimensionFilter;
  const data = AnalyticsData.Properties.runReport(request, 'properties/' + cfg.GA4_PROPERTY_ID);
  assertGa4Complete_(data, 'Report GA4');
  const meta=data.metadata || {};
  if (meta.subjectToThresholding || meta.dataLossFromOtherRow || (meta.samplingMetadatas || []).length) reportWarnings_.push('GA4: soglie, campionamento o aggregazioni.');
  if (meta.timeZone) reportWarnings_.push(...(meta.timeZone !== (cfg.TIMEZONE || 'Europe/Rome') ? ['Fuso GA4: '+meta.timeZone+'; diverso dal fuso del report.'] : []));
  return data;
}

function detectSearchConsoleSite_(cfg) {
  if (cfg.SEARCH_CONSOLE_SITE && cfg.SEARCH_CONSOLE_SITE !== 'AUTO') return cfg.SEARCH_CONSOLE_SITE;
  const data = gscFetch_('https://www.googleapis.com/webmasters/v3/sites', 'get');
  const entries = data.siteEntry || [];
  const domainProp = 'sc-domain:' + cfg.SITE_DOMAIN;
  const urlProp = 'https://' + cfg.SITE_DOMAIN + '/';
  const wwwProp = 'https://www.' + cfg.SITE_DOMAIN + '/';
  const match = entries.find(x => x.siteUrl === domainProp) || entries.find(x => x.siteUrl === urlProp) || entries.find(x => x.siteUrl === wwwProp);
  if (!match) throw new Error('Nessuna proprietà Search Console trovata per ' + cfg.SITE_DOMAIN + '. Verifica che il sito sia presente e verificato in Search Console.');
  return match.siteUrl;
}

function gscQuery_(site, payload) {
  const url = 'https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(site) + '/searchAnalytics/query';
  const data = gscFetch_(url, 'post', payload);
  if ((data.rows || []).length >= payload.rowLimit) throw new Error('Search Console: limite righe raggiunto; dati precedenti conservati.');
  return data;
}

function gscFetch_(url, method, payload) {
  const options = {
    method: method,
    muteHttpExceptions: true,
    headers: {Authorization: 'Bearer ' + ScriptApp.getOAuthToken()}
  };
  if (payload) {
    options.contentType = 'application/json';
    options.payload = JSON.stringify(payload);
  }
  const response = UrlFetchApp.fetch(url, options);
  const code = response.getResponseCode();
  const text = response.getContentText();
  if (code < 200 || code >= 300) throw new Error('Search Console API HTTP ' + code + ': ' + text);
  return JSON.parse(text || '{}');
}

function getConfig_() {
  const sh = getSheet_('Config');
  const values = sh.getDataRange().getValues();
  const cfg = {};
  for (let i = 1; i < values.length; i++) {
    const key = String(values[i][0] || '').trim();
    if (key) cfg[key] = values[i][1];
  }
  return cfg;
}

function getSheet_(name) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error('Foglio mancante: ' + name);
  return sh;
}

function replaceRowsForDates_(sheetName, dates, newRows, dateColumnIndex) {
  const dateCol = typeof dateColumnIndex === 'number' ? dateColumnIndex : 0;
  const sh = getSheet_(sheetName);
  const data = sh.getDataRange().getValues();
  const header = data.length ? data[0] : [];
  const dateSet = new Set((dates || []).map(String));
  const keep = data.slice(1).filter(r => !dateSet.has(String(r[dateCol] || '')));
  const merged = keep.concat(newRows || []);

  const rowsToClear = Math.max(sh.getLastRow() - 1, 1);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, rowsToClear, sh.getLastColumn()).clearContent();
  if (merged.length) {
    const width = Math.max(header.length, sh.getLastColumn());
    const padded = merged.map(r => {
      const row = r.slice();
      while (row.length < width) row.push('');
      return row.slice(0, width);
    });
    sh.getRange(2, 1, padded.length, width).setValues(padded);
  }
}

function rowsForDate_(sheetName, date) {
  const data = getSheet_(sheetName).getDataRange().getValues();
  return data.slice(1).filter(r => String(r[0] || '') === String(date));
}

function addReportRow_(rows, generatedAt, reportDate, section, metric, value, note) {
  rows.push([generatedAt, reportDate, section, metric, value, note || '']);
}

function dateOffset_(days, tz) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return Utilities.formatDate(d, tz, 'yyyy-MM-dd');
}

function setDashboardStatus_(component, status, note) {
  const sh = getSheet_('Dashboard');
  const values = sh.getDataRange().getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0] || '') === component) {
      sh.getRange(i + 1, 2, 1, 2).setValues([[status, note || '']]);
      return;
    }
  }
}
