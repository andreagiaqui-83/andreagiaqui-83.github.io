const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('docs/google-reporting-free/apps-script-analytics-search-console.gs','utf8');
function setup(response){const writes=[],calls=[],ctx={console:{warn(){}},AnalyticsData:{Properties:{runReport:(request,property)=>{calls.push({request,property});if(response instanceof Error)throw response;return response;}}}};vm.createContext(ctx);vm.runInContext(source,ctx);ctx.replaceRowsForDates_=(sheet,dates,rows)=>writes.push({sheet,dates,rows:JSON.parse(JSON.stringify(rows))});return {ctx,writes,calls};}
const cfg={SITE_DOMAIN:'andreagiaquinto.it',GA4_PROPERTY_ID:'554694086',LANDING_PATH:'/lezioni-autocad/'};
const row=(page,event,count,key)=>({dimensionValues:[{value:page},{value:event}],metricValues:[{value:String(count)},{value:String(key)}]});
test('Site report reads both lead events and the funnel independently from lesson campaign scope',()=>{
 const {ctx,writes,calls}=setup({rowCount:2,rows:[row('/preventivo/','service_quote_success',3,3),row('/lezioni-autocad/','generate_lead',2,2)]});ctx.collectSiteMeasurement_('2026-10-21',cfg);
 const request=JSON.parse(JSON.stringify(calls[0].request));assert.deepEqual(request.dimensions,[{name:'pagePath'},{name:'eventName'}]);assert.ok(!JSON.stringify(request).includes('landingPage'));assert.ok(!JSON.stringify(request).includes('QueryString'));assert.match(JSON.stringify(request),/service_quote_success/);assert.match(JSON.stringify(request),/generate_lead/);assert.equal(calls[0].property,'properties/554694086');
 assert.deepEqual(writes[0].rows,[['2026-10-21','/preventivo/','service_quote_success',3,3],['2026-10-21','/lezioni-autocad/','generate_lead',2,2]]);assert.equal(writes[1].rows[0][1],'OK');
});
test('Failed site reads retain prior event data and record an error, not a zero',()=>{
 const {ctx,writes}=setup(new Error('API unavailable'));ctx.ensureSiteSheet_=()=>{};ctx.dateOffset_=()=> '2026-10-21';ctx.collectSiteMeasurementRolling_(1,cfg);
 assert.equal(writes.length,1);assert.equal(writes[0].sheet,'GA4_Site_Status');assert.equal(writes[0].rows[0][1],'ERRORE');
 ctx.rowsForDate_=(name)=>name==='GA4_Site_Status'?writes[0].rows:[];const summary=[];ctx.addSiteMeasurementSummary_(summary,'now','2026-10-21');assert.equal(summary.length,1);assert.equal(summary[0][4],'Non disponibili');
});
test('Empty successful read, partial response and thresholded data remain distinguishable',()=>{
 const empty=setup({rows:[]});empty.ctx.collectSiteMeasurement_('2026-10-21',cfg);assert.deepEqual(empty.writes[0].rows,[]);assert.equal(empty.writes[1].rows[0][1],'OK');
 const partial=setup({rowCount:2,rows:[row('/','form_start',1,0)]});assert.throws(()=>partial.ctx.collectSiteMeasurement_('2026-10-21',cfg),/incompleta/);assert.equal(partial.writes.length,0);
 const limited=setup({metadata:{subjectToThresholding:true},rows:[]});limited.ctx.collectSiteMeasurement_('2026-10-21',cfg);assert.equal(limited.writes[1].rows[0][1],'LIMITATO');
});
test('Daily summary separates service leads, lesson leads, and quote interactions',()=>{
 const {ctx}=setup({});ctx.rowsForDate_=(name)=>name==='GA4_Site_Status'?[['2026-10-21','OK','Verified']]:[['2026-10-21','/preventivo/index.html','service_quote_success',2,2],['2026-10-21','/','service_quote_success',1,1],['2026-10-21','/lezioni-autocad/','generate_lead',4,4],['2026-10-21','/preventivo/','form_start',9,0]];const rows=[];ctx.addSiteMeasurementSummary_(rows,'now','2026-10-21');assert.equal(rows[0][4],3);assert.equal(rows[1][4],4);assert.equal(rows.find(r=>r[3]==='form_start')[4],9);
});

test('Native Sheet dates are normalized without duplicate rows on repeated collection',()=>{
 const {ctx}=setup({rows:[]});
 const header=['Date','Status','Note'];
 let data=[header,[new Date('2026-10-21T22:00:00Z'),'OK','Existing']];
 let textDates=false;
 const sh={getLastRow:()=>data.length,getLastColumn:()=>3,getMaxRows:()=>1000,setFrozenRows(){},
  getDataRange:()=>({getValues:()=>data.map(r=>r.slice())}),
  getRange(row,col,height,width){return {
   getValues:()=>data.slice(row-1,row-1+height).map(r=>r.slice(col-1,col-1+width)),
   setNumberFormat(format){assert.equal(format,'@');textDates=true;},
   clearContent(){data=data.slice(0,row-1);},
   setValues(rows){rows.forEach((r,i)=>{data[row-1+i]??=[];r.forEach((v,j)=>{if(col+j===1)assert.ok(textDates);data[row-1+i][col-1+j]=v;});});}
  };}};
 ctx.SpreadsheetApp={openById:()=>({getSheetByName:()=>sh,getSpreadsheetTimeZone:()=> 'Europe/Rome'})};
 ctx.Utilities={formatDate:(value,tz,fmt)=>{assert.equal(tz,'Europe/Rome');assert.equal(fmt,'yyyy-MM-dd');return '2026-10-22';}};
 ctx.ensureSiteSheet_('GA4_Site_Status',header);
 assert.equal(data[1][0],'2026-10-22');
 // Use the actual storage helpers rather than the API-call test spy.
 const storage={...ctx};vm.createContext(storage);vm.runInContext(source,storage);
 for(let i=0;i<2;i++)storage.replaceRowsForDates_('GA4_Site_Status',['2026-10-22'],[['2026-10-22','OK','Updated']]);
 assert.equal(data.length,2);
 assert.equal(storage.rowsForDate_('GA4_Site_Status','2026-10-22').length,1);
});

test('Installer reporting uses a dedicated event and writes one zero-safe row per date',()=>{
 const response={rowCount:1,rows:[{dimensionValues:[{value:'20261021'}],metricValues:[{value:'2'}]}]};
 const {ctx,writes,calls}=setup(response);ctx.collectGa4DownloadsRange_('2026-10-21','2026-10-22',['2026-10-21','2026-10-22'],cfg);
 const request=JSON.parse(JSON.stringify(calls[0].request));assert.match(JSON.stringify(request),/plugin_installer_download/);assert.ok(!JSON.stringify(request).includes('landingPage'));
 assert.deepEqual(writes[0].rows,[['2026-10-21','AG CAD Tools',2],['2026-10-22','AG CAD Tools',0]]);
});

test('Installer detail uses native fileName and preserves unattributed clicks without exporting unsafe filenames',()=>{
 const fileRow=(name,count)=>({dimensionValues:[{value:'20261202'},{value:name}],metricValues:[{value:String(count)}]});
 const {ctx,writes,calls}=setup({rowCount:6,rows:[
  fileRow('AG_CAD_Tools_2.3_Setup.exe',2),fileRow('/downloads/ag-cad-tools/AG_CAD_Tools_2.3_Setup.exe',3),
  fileRow('AG_CAD_Tools_2.4.1_Setup.exe',1),fileRow('(not set)',4),
  fileRow('https://unrelated.example/private.exe?email=private@example.test',2),fileRow('=IMPORTXML("https://unrelated.example")',1)
 ]});
 ctx.collectGa4DownloadsByFileRange_('2026-12-01','2026-12-02',['2026-12-01','2026-12-02'],cfg);
 const request=JSON.parse(JSON.stringify(calls[0].request));
 assert.deepEqual(request.dimensions,[{name:'date'},{name:'fileName'}]);assert.match(JSON.stringify(request),/plugin_installer_download/);assert.match(JSON.stringify(request),/hostName/);assert.doesNotMatch(JSON.stringify(request),/customEvent:/);
 assert.deepEqual(writes[0].rows,[['2026-12-02','AG_CAD_Tools_2.3_Setup.exe','2.3',5],['2026-12-02','AG_CAD_Tools_2.4.1_Setup.exe','2.4.1',1],['2026-12-02','Non disponibile','Non disponibile',7]]);
 assert.equal(writes[0].rows.reduce((n,r)=>n+r[3],0),13);assert.doesNotMatch(JSON.stringify(writes),/private@|IMPORTXML|unrelated/);
});

test('A failed or truncated file breakdown cannot replace history or invalidate separately collected totals',()=>{
 const {ctx,writes}=setup({rows:[{dimensionValues:[{value:'20261202'}],metricValues:[{value:'5'}]}]});
 ctx.ensureSiteSheet_=()=>{};ctx.collectGa4DownloadsRange_('2026-12-02','2026-12-02',['2026-12-02'],cfg);
 ctx.AnalyticsData.Properties.runReport=()=>{throw new Error('fileName unavailable');};
 assert.equal(ctx.runReportingJob_('GA4_Downloads_ByFile','2026-12-02','2026-12-02',()=>ctx.collectGa4DownloadsByFileRange_('2026-12-02','2026-12-02',['2026-12-02'],cfg)),'ERRORE');
 assert.equal(writes.filter(w=>w.sheet==='GA4_Downloads').length,1);assert.equal(writes.filter(w=>w.sheet==='GA4_Downloads_ByFile').length,0);
 const partial=setup({rowCount:2,rows:[]});assert.throws(()=>partial.ctx.collectGa4DownloadsByFileRange_('2026-12-02','2026-12-02',['2026-12-02'],cfg),/incompleta/);assert.equal(partial.writes.length,0);
});

test('Summary labels version rows as parts of the total and never guesses missing historic versions',()=>{
 const {ctx}=setup({});ctx.reportState_=()=>['checked'];
 ctx.rowsForDate_=(sheet)=>sheet==='GA4_Downloads'?[['2026-12-02','AG CAD Tools',8]]:sheet==='GA4_Downloads_ByFile'?[['2026-12-02','AG_CAD_Tools_2.3_Setup.exe','2.3',3],['2026-12-02','Non disponibile','Non disponibile',5]]:[];
 const rows=[];ctx.addSiteWideSummary_(rows,'now','2026-12-02');
 assert.equal(rows.find(r=>r[2]==='AG CAD Tools')[4],8);
 const details=rows.filter(r=>r[2]==='AG CAD Tools · dettaglio');assert.equal(details.length,2);assert.equal(details[1][4],5);assert.match(details[1][5],/nessuna versione dedotta/);assert.ok(details.every(r=>r[5].includes('da non sommare nuovamente')));
});

test('Collector failure persists an error and does not overwrite historic metrics',()=>{
 const {ctx,writes}=setup({});ctx.ensureSiteSheet_=()=>{};
 assert.equal(ctx.runReportingJob_('GA4_Downloads','2026-12-01','2026-12-02',()=>{throw new Error('quota');}),'ERRORE');
 assert.equal(writes.length,1);assert.equal(writes[0].sheet,'Reporting_Status');assert.equal(writes[0].rows[0][4],'ERRORE');
 ctx.rowsForDate_=(sheet)=>sheet==='Reporting_Status'?writes[0].rows:[['2026-12-02','AG CAD Tools',8]];
 const rows=[];ctx.addSiteWideSummary_(rows,'now','2026-12-02');
 assert.equal(rows.find(r=>r[2]==='AG CAD Tools')[4],'Non disponibili');
});
test('A failed lead subquery cannot turn a real unknown count into zero',()=>{
 const {ctx,writes}=setup({rows:[]});let calls=0;
 ctx.AnalyticsData.Properties.runReport=()=>{if(calls++)throw new Error('quota');return {rows:[]};};
 assert.throws(()=>ctx.collectGa4Daily_('2026-12-02',cfg),/generate_lead fallita/);assert.equal(writes.length,0);
});
test('GSC daily totals include queries omitted from the query breakdown and request finalized data',()=>{
 const {ctx,writes}=setup({}),calls=[];ctx.ensureSiteWideSheets_=()=>{};ctx.ensureSiteSheet_=()=>{};ctx.dateOffset_=i=>i===-1?'2026-12-02':'2026-12-01';ctx.detectSearchConsoleSite_=()=> 'https://andreagiaquinto.it/';
 ctx.gscQuery_=(site,request)=>{calls.push(request);return {rows:[{keys:request.dimensions.length===1?['2026-12-01']:['2026-12-01','example'],clicks:request.dimensions.length===1?5:1,impressions:10,ctr:.5,position:2}]};};
 ctx.collectSearchConsoleSiteWideRolling_(2,cfg);assert.ok(calls.every(r=>r.dataState==='final'));assert.equal(writes.find(w=>w.sheet==='GSC_Site_Daily').rows[0][1],5);
});
test('Thresholding remains visible in collector status; truncated data is rejected',()=>{
 const {ctx,writes}=setup({metadata:{subjectToThresholding:true},rows:[]});ctx.ensureSiteSheet_=()=>{};
 assert.equal(ctx.runReportingJob_('GA4_Downloads','2026-12-02','2026-12-02',()=>ctx.collectGa4DownloadsRange_('2026-12-02','2026-12-02',['2026-12-02'],cfg)),'LIMITATO');
 assert.equal(writes.at(-1).rows[0][4],'LIMITATO');
 ctx.gscFetch_=()=>({rows:[{},{}]});assert.throws(()=>ctx.gscQuery_('site',{rowLimit:2}),/limite righe/);
});

test('Index inspection keeps the stored verdict and canonical, and never submits URLs for indexing',()=>{
 const {ctx,writes}=setup({}),calls=[];ctx.ensureSiteSheet_=()=>{};ctx.dateOffset_=()=> '2026-12-03';ctx.detectSearchConsoleSite_=()=> 'https://andreagiaquinto.it/';
 ctx.gscFetch_=(url,method,body)=>{calls.push({url,method,body});return {inspectionResult:{indexStatusResult:{verdict:'NEUTRAL',coverageState:'Discovered - currently not indexed',googleCanonical:'https://andreagiaquinto.it/pdf-in-dwg/'}}};};
 ctx.collectServiceIndexing_(cfg);assert.equal(calls.length,26);assert.ok(calls.every(c=>c.url.endsWith('/urlInspection/index:inspect')));assert.equal(writes[0].rows.length,26);assert.deepEqual(writes[0].rows.map(r=>r[1]).join(' ').split(' ').sort(),JSON.parse(fs.readFileSync('scripts/sitemap-content.json')).map(r=>r.url).sort());assert.equal(writes[0].rows[0][3],'NEUTRAL');assert.equal(writes[0].rows[0][5],'');
 ctx.gscFetch_=()=>({});assert.throws(()=>ctx.collectServiceIndexing_(cfg),/senza stato/);assert.equal(writes.length,1);
});

test('Review report collects both click events and keeps counts distinct from leads and pre-launch dates',()=>{
 const {ctx,calls,writes}=setup({rows:[row('/lezioni-autocad/','review_read_click',3,0),row('/lezioni-autocad/','review_write_click',1,0)]});
 ctx.collectSiteMeasurement_('2026-12-05',cfg);
 const requested=calls[0].request.dimensionFilter.andGroup.expressions[0].filter.inListFilter.values;
 assert.ok(requested.includes('review_read_click'));assert.ok(requested.includes('review_write_click'));
 ctx.rowsForDate_=(sheet)=>writes.find(w=>w.sheet===sheet)?.rows||[];
 const rows=[];ctx.addSiteMeasurementSummary_(rows,'now','2026-12-05');
 const reviews=rows.filter(r=>r[2]==='Lezioni · LeTueLezioni.it');assert.equal(reviews.length,2);
 assert.equal(reviews[0][4],3);assert.equal(reviews[1][4],1);assert.ok(reviews.every(r=>r[5].includes('non recensioni inviate')));
 assert.equal(rows.find(r=>r[3].includes('Richieste lezioni'))[4],0);
 const earlier=[];ctx.addSiteMeasurementSummary_(earlier,'now','2026-12-04');assert.equal(earlier.filter(r=>r[2]==='Lezioni · LeTueLezioni.it').length,0);
});

test('Direct channels and plugin clicks never count as leads and unknown entry pages are grouped',()=>{
 const {ctx,calls,writes}=setup({rows:[row('/preventivo/','quote_phone_click',2,0),row('/ag-cad-tools/','plugin_zip_click',1,0)]});
 ctx.collectSiteMeasurement_('2026-12-13',cfg);
 ctx.rowsForDate_=(sheet)=>writes.find(w=>w.sheet===sheet)?.rows||[];
 const rows=[];ctx.addSiteMeasurementSummary_(rows,'now','2026-12-13');
 assert.equal(rows.find(r=>r[3]==='Telefono')[4],2);
 assert.equal(rows.find(r=>r[3]==='Pacchetto ZIP')[4],1);
 assert.equal(rows.find(r=>r[3].includes('service_quote_success'))[4],0);
 const start='2026-12-13',output=[];
 ctx.ensureSiteSheet_=()=>{};ctx.replaceRowsForDates_=(_,__,r)=>output.push(...r);
 ctx.ga4Run_=()=>({rows:[row('20261213','/contatti/?email=private',2,1),row('20261213','/unknown-private/',1,1),row('20261213','/contatti',2,1),row('20261213','(not set)',3,1),row('20261213','https://andreagiaquinto.it/ag-cad-tools/index.html',1,1)]});
 ctx.collectEntrances_(start,start,[start],cfg);
 assert.equal(output[0][1],'/contatti/');assert.equal(output[0][2],4);assert.equal(output[1][1],'Altra pagina');assert.equal(output[2][1],'Non attribuita');assert.equal(output[3][1],'/ag-cad-tools/');assert.doesNotMatch(JSON.stringify(output),/private/);
});

test('Manual entrance refresh keeps history when Analytics returns no rows',()=>{
 const {ctx}=setup({rows:[]});
 ctx.ensureSiteSheet_=()=>{};
 ctx.ga4Run_=()=>({rows:[]});
 let changed=false;
 ctx.replaceRowsForDates_=()=>{changed=true;};
 assert.throws(()=>ctx.collectEntrances_('2026-09-14','2026-12-12',[],cfg,true),/Storico conservato/);
 assert.equal(changed,false);
});

test('Lesson confirmations on Contacts count once in the site total. Campaign breakdowns use the actual landing page',()=>{
 const {ctx,calls}=setup({rowCount:0,rows:[]});
 const day='2026-12-23';
 ctx.rowsForDate_=(name)=>name==='GA4_Site_Status'?[[day,'OK','OK']]:[
  [day,'/lezioni-autocad/','generate_lead',2,2],[day,'/contatti/','generate_lead',1,1],
  [day,'/contatti/index.html','generate_lead',2,2],[day,'/contatti/','form_complete',7,0],
  [day,'/contatti/','cta_click',10,0],[day,'/altro/','generate_lead',1,1]];
 const rows=[];
 ctx.addSiteMeasurementSummary_(rows,'now',day);
 assert.equal(rows.find(r=>r[3].includes('generate_lead'))[4],5);
 ctx.collectGa4Daily_(day,cfg);
 ctx.collectGa4Sources_(day,cfg);
 assert.equal(calls.length,4);
 for(const i of [1,3]){
  const terms=calls[i].request.dimensionFilter.andGroup.expressions;
  assert.equal(terms[0].filter.stringFilter.value,'generate_lead');
  assert.equal(terms[1].filter.fieldName,'landingPagePlusQueryString');
  assert.equal(terms[1].filter.stringFilter.value,cfg.LANDING_PATH);
  assert.deepEqual(terms[1],calls[i-1].request.dimensionFilter);
 }
});

const detailRow=(page,event,id,count=1)=>({
 dimensionValues:[page,event,id].map(value=>({value})),metricValues:[{value:String(count)}]
});
function cadSummary(events,response,{date='2026-12-27',status='OK'}={}){
 const {ctx,calls,writes}=setup(response),rows=[];
 ctx.getConfig_=()=>cfg;
 ctx.rowsForDate_=(sheet)=>sheet==='GA4_Site_Status'?[[date,status,'status']]:events.map(event=>[date,...event,0]);
 ctx.addSiteMeasurementSummary_(rows,'now',date);
 assert.equal(writes.length,0);
 return {rows,calls,metric:m=>rows.find(r=>r[3]===m)?.[4]};
}
test('CAD report reconciles actual contact groups and leaves historic quote and lesson goals separate',()=>{
 const events=[['/contatti/','form_complete',7],['/contatti/index.html','form_complete',1],
  ['/contatti/','generate_lead',2],['/lezioni-autocad/','generate_lead',4],
  ['/preventivo/','service_quote_success',3],['/preventivo/','quote_phone_click',2],
  ['/preventivo/','contact_click',2],['/preventivo/','cta_click',2],['/portfolio/','cta_click',3]];
 const {rows,calls,metric}=cadSummary(events,{rows:[
  detailRow('/contatti/','form_complete','contatto_dwg',2),
  detailRow('/contatti/index.html','form_complete','contatto_revit',1),
  detailRow('/contatti/','form_complete','contatto_scan_bim',1),
  detailRow('/contatti/','form_complete','contatto_studio',2),
  detailRow('/contatti/','form_complete','contatto_lezioni',2),
  detailRow('/portfolio/','cta_click','estimate_campus_bim',1),
  detailRow('/portfolio/index.html','cta_click','estimate_campus_bim',2),
  detailRow('/preventivo/','cta_click','quote_phone',2),
  detailRow('/preventivo/','contact_click','preventivo_phone',2)
 ]});
 assert.equal(calls.length,1);
 const req=JSON.parse(JSON.stringify(calls[0].request));
 assert.deepEqual(req.dimensions.map(d=>d.name),['pagePath','eventName','contentId']);
 assert.deepEqual(req.metrics,[{name:'eventCount'}]);
 assert.deepEqual(req.dateRanges,[{startDate:'2026-12-27',endDate:'2026-12-27'}]);
 const lists=Object.fromEntries(req.dimensionFilter.andGroup.expressions.map(({filter})=>[filter.fieldName,filter.inListFilter.values]));
 assert.deepEqual(lists.hostName,[cfg.SITE_DOMAIN,'www.'+cfg.SITE_DOMAIN]);
 assert.deepEqual(lists.eventName,['cta_click','form_complete']);
 assert.ok(lists.pagePath.includes('/contatti/index.html')&&lists.contentId.includes('estimate_campus_bim'));
 assert.equal(metric('Servizi'),4);assert.equal(metric('Collaborazioni con studi'),2);
 assert.equal(metric('DWG'),2);assert.equal(metric('Revit'),1);assert.equal(metric('Scan to BIM'),1);
 assert.equal(metric('Richieste lezioni · generate_lead'),6);
 assert.equal(metric('Preventivi confermati · service_quote_success'),3);
 assert.equal(metric('Telefono'),2);assert.equal(metric('Campus · BIM'),3);
 assert.equal(rows.filter(r=>r[2]==='CAD e BIM · pulsanti').length,1);
 assert.equal(rows.filter(r=>r[2]==='Contatti · dettaglio servizi').reduce((a,r)=>a+r[4],0),4);
});
test('CAD breakdown needs a complete, consistent read and never exposes arbitrary Analytics IDs',()=>{
 const events=[['/contatti/','form_complete',2],['/contatti/','generate_lead',1],['/portfolio/','cta_click',1]];
 const valid=[detailRow('/contatti/','form_complete','contatto_dwg'),detailRow('/contatti/','form_complete','contatto_lezioni')];
 for(const response of [
  {rows:[]},new Error('contentId unavailable private@example.org'),{rowCount:3,rows:valid},
  {metadata:{subjectToThresholding:true},rows:valid},{rows:[valid[0]]},
  {rows:[valid[0],valid[0]]},{rows:[valid[0],detailRow('/contatti/','form_complete','(not set)')]},
  {rows:[valid[0],detailRow('/contatti/','form_complete','contatto_lezioni','')]},
  {rows:[valid[0],detailRow('/contatti/','form_complete','=IMPORTXML("private@example.org")'),
   detailRow('/portfolio/','cta_click','toString'),detailRow('/portfolio/','cta_click','estimate_dwg_hero'),
   detailRow('/portfolio/','cta_click','estimate_residenze_dwg',2)]}
 ]){
  const {rows,metric}=cadSummary(events,response);
  assert.equal(metric('Servizi e collaborazioni'),'n.d.');
  assert.equal(metric('Clic per pulsante'),'n.d.');
  assert.equal(metric('Richieste lezioni · generate_lead'),1);
  assert.doesNotMatch(JSON.stringify(rows),/private@|IMPORTXML|toString|estimate_dwg_hero/);
 }
 const conflict=cadSummary([['/contatti/','form_complete',1],['/contatti/','generate_lead',2]],{rows:[valid[1]]});
 assert.equal(conflict.metric('Servizi e collaborazioni'),'n.d.');
 const limited=cadSummary(events,{rows:valid},{status:'LIMITATO'});
 assert.equal(limited.calls.length,0);assert.equal(limited.metric('Servizi e collaborazioni'),'n.d.');
 const empty=cadSummary([],{rows:[]});
 assert.equal(empty.calls.length,0);assert.equal(empty.metric('Servizi e collaborazioni'),'n.d.');
 const prior=cadSummary(events,{rows:valid},{date:'2026-12-26'});
 assert.equal(prior.calls.length,0);assert.equal(prior.metric('Servizi'),undefined);
});
test('A measured zero requires reconciliation. Clicks do not imply a form submission',()=>{
 const service=cadSummary([['/contatti/','form_complete',1]],{rows:[detailRow('/contatti/','form_complete','contatto_scan_cad')]});
 assert.equal(service.metric('Servizi'),1);assert.equal(service.metric('Collaborazioni con studi'),0);
 const lessons=cadSummary([['/contatti/','form_complete',1],['/contatti/','generate_lead',1]],{rows:[detailRow('/contatti/','form_complete','contatto_lezioni')]});
 assert.equal(lessons.metric('Servizi'),0);assert.equal(lessons.metric('Collaborazioni con studi'),0);
 const pages={
  '/':['home_dwg','home_revit','home_nuvole'],
  '/portfolio/':['estimate_residenze_dwg','estimate_residenze_revit','estimate_residenze_3d','estimate_campus','estimate_campus_cad','estimate_campus_bim','estimate_torre','estimate_pantheon','case_texas_tile','case_texas_archive'],
  '/pdf-in-dwg/':['estimate_dwg_hero','estimate_dwg_case','case_dwg_preview'],
  '/pdf-in-revit-bim/':['estimate_revit_hero','estimate_revit_case','case_revit_preview'],
  '/nuvole-di-punti-cad-bim/':['estimate_nuvole_hero','estimate_scan_cad','estimate_scan_bim','case_campus','case_texas'],
  '/portfolio/living-bim-texas/':['estimate_texas_cad','estimate_texas_bim'],
  '/render-planimetrie-commerciali/':['estimate_render_gallery']
 };
 const events=Object.entries(pages).map(([p,ids])=>[p,'cta_click',ids.length]);
 const details=Object.entries(pages).flatMap(([p,ids])=>ids.map(id=>detailRow(p,'cta_click',id)));
 const cta=cadSummary(events,{rows:details});
 assert.equal(cta.metric('Servizi e collaborazioni'),'n.d.');
 const buttons=cta.rows.filter(r=>r[2]==='CAD e BIM · pulsanti');
 assert.equal(new Set(buttons.map(r=>r[3])).size,27);
 assert.ok(buttons.every(r=>r[4]===1));
});
