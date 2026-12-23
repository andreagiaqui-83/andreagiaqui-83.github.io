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
    ['servizi','scan-bim',true,'scan_bim'],['collaborazione','studio',true,'studio'],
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
  }
  select.value='informazioni';
  select.dispatchEvent(new w.Event('change'));
  assert.equal(hint.hidden,true);
  w.close();
});
