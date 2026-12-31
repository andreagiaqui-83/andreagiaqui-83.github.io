'use strict';
const fs=require('node:fs');
const test=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const origin='https://andreagiaquinto.it';
const read=p=>fs.readFileSync(p,'utf8');
const formPage=read('contatti/index.html'),quotePage=read('preventivo/index.html');
const js=read('assets/direct-quote.js'),contact=read('assets/contact.js');
function open(html,path){
  const w=new JSDOM(html,{url:origin+path,runScripts:'outside-only'}).window;
  w.AbortSignal=AbortSignal;
  return w;
}
test('Public quote links show the relevant example and keep the topic across channels',()=>{
  const keys=new Set(['scan-cad','scan3d','scanbim','mech2d','mech3d','computo_est','virtual','interior','commercial2d','video','autocad3d']);
  for(const row of JSON.parse(read('scripts/sitemap-content.json'))){
    for(const m of read(row.file).matchAll(/\/preventivo\/\?servizio=([\w-]+)/g))keys.add(m[1]);
  }
  const w=open(quotePage,'/preventivo/'),q=s=>w.document.querySelector(s);
  for(const opt of w.document.querySelectorAll('#topic option'))if(opt.value)keys.add(opt.value);
  const generic=()=>q('#quote-example').textContent;
  w.eval(js);
  const initial=generic();
  w.close();
  for(const key of keys){
    const c=open(quotePage,'/preventivo/?servizio='+key);
    c.eval(js);
    const el=s=>c.document.querySelector(s);
    const title=el('.direct-topic strong').textContent;
    const example=el('#quote-example').textContent;
    assert.ok(title&&example&&example!==initial,key);
    if(['pdf-revit','revit','revit-bim','scan-bim'].includes(key))assert.match(example,/Revit/);
    if(['pdf-dwg','dwg','scan-cad'].includes(key))assert.match(example,/DWG/);
    assert.ok(decodeURIComponent(el('[data-cta=quote_email]').href).includes(title),key);
    assert.ok(decodeURIComponent(el('[data-cta=quote_whatsapp]').href).includes(title),key);
    const url=new URL(el('.ag-write').href);
    assert.equal(url.pathname,'/contatti/');
    assert.equal(url.hash,'#contact-form');
    assert.ok(url.searchParams.get('servizio'),key);
    assert.equal(url.searchParams.get('argomento'),({lezioni:'lezioni',plugin:'ag-cad-tools',studio:'collaborazione'})[key]||'servizi');
    c.close();
  }
});
test('Unknown values are never reflected, switching topics updates the route',()=>{
  const w=open(quotePage,'/preventivo/?servizio=__proto__');
  w.eval(js);
  const el=s=>w.document.querySelector(s);
  assert.equal(el('#topic').value,'');
  assert.ok(!el('.ag-write').href.includes('__proto__'));
  el('#topic').value='revit';
  el('#topic').dispatchEvent(new w.Event('change'));
  assert.match(el('.ag-write').href,/servizio=revit-bim/);
  assert.match(el('#quote-example').textContent,/Revit/);
  w.close();
});
test('Contact measurement requires consent, a service topic and matching confirmation. Retries do not create duplicate leads', async()=>{
  for(const [kind,key,consent,category] of [
    ['servizi','pdf-revit',true,'revit'],['servizi','pdf-dwg',true,'dwg'],
    ['servizi','scan-cad',true,'scan_cad'],['servizi','scan-bim',true,'scan_bim'],['collaborazione','studio',true,'studio'],
    ['servizi','pdf-revit',false,null],['ag-cad-tools','plugin',true,null],
    ['lezioni','lezioni',true,'lezioni'],['lezioni','lezioni',false,null],['informazioni','pdf-dwg',true,null]
  ]){
    const w=open(formPage,'/contatti/?argomento='+kind+'&servizio='+key);
    const calls=[],events=[];
    w.AGTracking={getConsent:()=>({analytics:consent}),track:(n,p)=>events.push([n,p.form_id,Object.keys(p).join()])};
    w.fetch=async(_,opts)=>{
      const data=JSON.parse(opts.body);
      calls.push(data);
      return {ok:true,json:async()=>({ok:true,requestId:calls.length===1?'mismatch':data.requestId})};
    };
    w.eval(contact);
    const f=w.document.querySelector('#contact-form');
    const fields=f.elements;
    assert.equal(fields.topic.value,kind);
    const submitText=()=>f.querySelector('[type=submit]').textContent;
    const label=kind==='servizi'?'Invia la richiesta di preventivo':'Invia il messaggio';
    assert.equal(submitText(),label);
    if(kind==='servizi')assert.equal(fields.topic.selectedOptions[0].dataset.service,key);
    fields.name.value='Test Utente';fields.email.value='test@example.org';
    fields.message.value='Richiesta di prova per il progetto';fields.privacy.checked=true;
    fields.name.dispatchEvent(new w.Event('input',{bubbles:true}));
    const submit=async()=>{
      f.dispatchEvent(new w.Event('submit',{cancelable:true}));
      await new Promise(resolve=>setImmediate(resolve));
    };
    await submit();
    assert.equal(calls.length,1);
    assert.ok(!events.some(([n])=>n==='form_complete'||n==='generate_lead'));
    assert.equal(fields.message.value,'Richiesta di prova per il progetto');
    if(kind==='servizi'&&key==='pdf-revit')assert.match(calls[0].message,/Revit/);
    await submit();await submit();
    assert.equal(calls.length,2);
    assert.equal(calls[0].requestId,calls[1].requestId);
    assert.equal(calls[0].topic,kind);
    const expected=category?['form_start','form_submit_attempt','form_error','form_submit_attempt','form_complete'].map(n=>[n,'contatto_'+category,'form_id']):[];
    if(category==='lezioni'){
      assert.equal(calls[0].message,'Richiesta di prova per il progetto');
      expected.push(['generate_lead','contatto_lezioni','form_id,lead_id']);
    }
    assert.deepEqual(events,expected);
    if(key==='scan-cad'||key==='scan-bim'){
      assert.ok(calls[0].message.startsWith(key==='scan-cad'?'Scan to CAD 2D':'Scan to BIM'));
    }
    assert.match(submitText(),/inviato/);
    w.document.querySelector('#contact-new').click();
    assert.equal(submitText(),label);
    w.close();
  }
});
test('Direct contact visitors can choose a CAD or BIM service and correct it before sending',()=>{
  const w=open(formPage,'/contatti/');
  w.eval(contact);
  const f=w.document.querySelector('#contact-form'),hint=w.document.querySelector('#service-hint');
  const select=f.elements.topic;
  assert.equal(select.value,'informazioni');
  assert.equal(hint.hidden,true);
  for(const [key,pattern] of [['dwg',/DWG/],['revit-bim',/Revit/],['scan-cad',/Scan to CAD/],['scan-bim',/Scan to BIM/]]){
    select.querySelector('[data-service="'+key+'"]').selected=true;
    select.dispatchEvent(new w.Event('change'));
    assert.equal(select.value,'servizi');
    assert.match(hint.textContent,pattern);
    assert.match(f.querySelector('[type=submit]').textContent,/preventivo/);
  }
  select.value='informazioni';
  select.dispatchEvent(new w.Event('change'));
  assert.equal(hint.hidden,true);
  assert.equal(f.querySelector('[type=submit]').textContent,'Invia il messaggio');
  assert.equal(w.document.querySelector('#faq .answer a').getAttribute('href'),'#contact-form');
  w.close();
});

test('Project actions lead straight to the matching quote and carry fixed, consented reporting IDs',()=>{
  const tracking=read('assets/measurement.js');
  const sheets=read('docs/google-reporting-free/apps-script-analytics-search-console.gs');
  const codes=new Map([
    ['estimate_residenze_dwg','pdf-dwg'],['estimate_residenze_revit','pdf-revit'],['estimate_residenze_3d','3d'],
    ['estimate_campus_cad','scan-cad'],['estimate_campus_bim','scan-bim'],['estimate_campus','nuvole'],
    ['estimate_torre','nuvole'],['estimate_pantheon','nuvole'],['estimate_dwg_hero','pdf-dwg'],
    ['estimate_revit_hero','pdf-revit'],['estimate_nuvole_hero','nuvole'],['estimate_scan_cad','scan-cad'],
    ['estimate_scan_bim','scan-bim'],['estimate_dwg_case','pdf-dwg'],['estimate_revit_case','pdf-revit'],
    ['estimate_texas_cad','scan-cad'],['estimate_texas_bim','scan-bim'],['estimate_render_gallery','render']
  ]);
  const ids=new Set();
  for(const path of ['/','/pdf-in-dwg/','/pdf-in-revit-bim/','/nuvole-di-punti-cad-bim/','/portfolio/','/portfolio/living-bim-texas/','/render-planimetrie-commerciali/']){
    const w=open(read(path.slice(1)+'index.html'),path);
    w.AG_MEASUREMENT={ga4Id:'G-TESTFIXTURE',conversionMode:'ga4_import',consentVersion:2};
    w.localStorage.setItem('ag_cookie_preferences',JSON.stringify({analytics:true,marketing:false,version:2,expires:Date.now()+100000}));
    w.eval(tracking);
    w.document.addEventListener('click',e=>e.preventDefault());
    for(const a of w.document.querySelectorAll('a[data-cta]')){
      const id=a.dataset.cta;
      const start=w.dataLayer.length;
      a.click();
      const items=w.dataLayer.slice(start).filter(x=>x[0]==='event'&&x[1]==='cta_click');
      assert.equal(items.length,1,id);
      const content=items[0][2].content_id;
      if(!content)continue;
      assert.equal(content,id);
      assert.ok(!ids.has(id),id);
      assert.ok(sheets.includes(id+':'),id);
      ids.add(id);
      if(codes.has(id)){
        const direct=['/pdf-in-dwg/','/pdf-in-revit-bim/','/portfolio/living-bim-texas/','/render-planimetrie-commerciali/'].includes(path)||
          (path==='/nuvole-di-punti-cad-bim/'&&['estimate_scan_cad','estimate_scan_bim'].includes(id));
        assert.equal(a.getAttribute('href'),direct?'/contatti/?argomento=servizi&servizio='+codes.get(id)+'#contact-form':'/preventivo/?servizio='+codes.get(id)+'#richiesta');
      }
      if(id.startsWith('case_texas'))assert.equal(a.getAttribute('href'),'/portfolio/living-bim-texas/');
    }
    w.close();
  }
  assert.deepEqual(ids,new Set([...codes.keys(),'home_dwg','home_revit','home_nuvole','case_campus','case_texas','case_texas_tile','case_texas_archive','case_dwg_preview','case_revit_preview']));
  for(const params of ['','?ag_test=1']){
    const w=open(formPage,'/contatti/'+params);
    w.AG_MEASUREMENT={ga4Id:'G-TESTFIXTURE',conversionMode:'ga4_import',consentVersion:2};
    w.localStorage.setItem('ag_cookie_preferences',JSON.stringify({analytics:true,marketing:false,version:2,expires:Date.now()+100000}));
    w.eval(tracking);
    for(const form_id of ['contatto_dwg','contatto_revit','contatto_lezioni','example_free_text'])w.AGTracking.track('form_complete',{form_id});
    const events=w.dataLayer.filter(x=>x[0]==='event'&&x[1]==='form_complete');
    assert.deepEqual(Array.from(events,e=>e[2].content_id),params?[]:['contatto_dwg','contatto_revit','contatto_lezioni',undefined]);
    w.close();
  }
});

test('Contatti · AddPlus usa un collegamento statico e registra un solo clic con consenso',()=>{
  const tracking=read('assets/measurement.js');
  const reports=read('docs/google-reporting-free/apps-script-analytics-search-console.gs');
  for(const [analytics,query,expected] of [[false,'',0],[true,'?ag_test=1',0],[true,'?argomento=lezioni',1]]){
    const w=open(formPage,'/contatti/'+query);
    const card=w.document.querySelector('a#biglietto-digitale');
    assert.equal(card.href,'https://qrcode.addplus.it/user/view/LTE2MzZiNzcwOjFhMWQwMzU0Yjk4Oi03ZmVi');
    assert.equal(card.dataset.cta,'contact_addplus');
    assert.ok(card.relList.contains('noopener')&&card.relList.contains('noreferrer'));
    assert.equal(card.querySelector('img').getAttribute('src'),'/assets/contatti/qr-biglietto-andrea.png');
    assert.equal(w.document.querySelectorAll('iframe[src*="addplus"],script[src*="addplus"],img[src*="addplus.it"]').length,0);
    assert.ok(reports.includes("'/contatti/': {contact_addplus:"));
    w.AG_MEASUREMENT={ga4Id:'G-TESTFIXTURE',conversionMode:'ga4_import',consentVersion:2};
    w.localStorage.setItem('ag_cookie_preferences',JSON.stringify({analytics,marketing:false,version:2,expires:Date.now()+100000}));
    w.eval(tracking);
    w.document.addEventListener('click',e=>e.preventDefault());
    const start=(w.dataLayer||[]).length;
    card.querySelector('img').click();
    const events=(w.dataLayer||[]).slice(start).filter(x=>x[0]==='event');
    assert.equal(events.length,expected);
    if(expected){
      assert.equal(events[0][1],'cta_click');
      assert.equal(events[0][2].content_id,'contact_addplus');
      assert.doesNotMatch(JSON.stringify(events[0][2]),/addplus\.it|argomento=|@/);
    }
    w.close();
  }
});
