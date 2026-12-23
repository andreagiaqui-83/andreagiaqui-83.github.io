const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const {JSDOM}=require('jsdom');
const root=require('node:path').resolve(__dirname,'..')+'/';
function fixture(config={},stored=null,{qa=false}={}){const dom=new JSDOM(fs.readFileSync(root+'lezioni-autocad/index.html','utf8'),{url:'https://andreagiaquinto.it/lezioni-autocad/?email=PRIVATE@example.invalid&utm_campaign=autocad_online',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;w.matchMedia=()=>({matches:false,addEventListener(){}});w.ResizeObserver=class{observe(){}};w.IntersectionObserver=class{observe(){}disconnect(){}};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};w.fetch=async()=>({ok:true,json:async()=>({ok:true,reviews:[]})});w.AG_MEASUREMENT={ga4Id:'',adsId:'',consentVersion:1,consentMaxAgeDays:180,conversionMode:'ga4_import',...config};if(stored)w.localStorage.setItem('ag_cookie_preferences',JSON.stringify(stored));if(qa)w.sessionStorage.setItem('ag_measurement_test','1');w.eval(fs.readFileSync(root+'assets/measurement.js','utf8'));return w;}
const events=w=>w.dataLayer.filter(x=>x[0]==='event').map(x=>({name:x[1],data:x[2]}));
test('Lesson page cannot emit a services conversion and keeps its original lead event',()=>{const w=fixture({ga4Id:'G-TESTFIXTURE'});w.document.querySelector('[data-choice=all]').click();const id=w.crypto.randomUUID();w.AGTracking.track('service_quote_success',{lead_id:id,form_id:'service_quote'});w.AGTracking.track('generate_lead',{lead_id:id,form_id:'lesson_request'});assert.equal(events(w).filter(x=>x.name==='service_quote_success').length,0);assert.equal(events(w).filter(x=>x.name==='generate_lead').length,1);w.close();});
test('Unconfigured production sends no Google requests or events',()=>{const w=fixture();w.AGTracking.track('cta_click',{cta_id:'hero'});assert.equal(w.document.querySelector('[data-ag-measurement]'),null);assert.equal(events(w).length,0);assert.equal(w.localStorage.length,0);w.close();});
test('Consent gates loading; one pageview; event allowlist excludes PII',()=>{const w=fixture({ga4Id:'G-TESTFIXTURE'});assert.equal(w.document.querySelector('[data-ag-measurement]'),null);w.AGTracking.track('form_start',{form_id:'lesson_request'});assert.equal(events(w).length,0);w.document.querySelector('[data-choice="all"]').click();assert.equal(w.document.querySelectorAll('[data-ag-measurement]').length,1);assert.equal(events(w).filter(x=>x.name==='page_view').length,1);w.AGTracking.track('contact_click',{contact_method:'email',email:'PRIVATE@example.invalid',name:'Sensitive'});assert.ok(!JSON.stringify(events(w)).includes('PRIVATE'));assert.ok(!JSON.stringify(events(w)).includes('Sensitive'));w.document.querySelector('[data-choice="all"]').click();assert.equal(events(w).filter(x=>x.name==='page_view').length,1);w.close();});
test('Rejected consent stays denied and loads no Google runtime',()=>{const w=fixture({ga4Id:'G-TESTFIXTURE'});w.document.querySelector('[data-choice="reject"]').click();assert.equal(w.AGTracking.getConsent().analytics,false);assert.equal(w.document.querySelector('[data-ag-measurement]'),null);w.close();});
test('Lead is deduplicated and clicks never become leads',()=>{const w=fixture({ga4Id:'G-TESTFIXTURE'});w.document.querySelector('[data-choice="all"]').click();const id=w.crypto.randomUUID();w.AGTracking.track('generate_lead',{lead_id:id,form_id:'lesson_request'});w.AGTracking.track('generate_lead',{lead_id:id,form_id:'lesson_request'});w.AGTracking.track('contact_click',{contact_method:'whatsapp'});assert.equal(events(w).filter(x=>x.name==='generate_lead').length,1);assert.equal(events(w).filter(x=>x.name==='conversion').length,0);w.close();});
test('Lessons open the shared contact form with the lesson topic and no duplicate submission path',()=>{
 const w=fixture(),d=w.document;
 assert.equal(d.querySelector('#lessonForm,script[src*="lezioni-autocad/assets/landing.js"],.ask'),null);
 const actions=d.querySelectorAll('main a[href="/contatti/?argomento=lezioni#contact-form"]');
 assert.equal(actions.length,3);
 assert.ok([...actions].every(a=>a.dataset.cta==='lesson_request'));
 const contact=new JSDOM(fs.readFileSync(root+'contatti/index.html','utf8'),{url:actions[0].href,runScripts:'outside-only'});
 contact.window.eval(fs.readFileSync(root+'assets/contact.js','utf8'));
 assert.equal(contact.window.document.querySelector('#contact-form [name=topic]').value,'lezioni');
 const form=contact.window.document.querySelector(new URL(actions[0].href).hash);
 assert.match(form.querySelector('#service-hint').textContent,/livello/);
 assert.doesNotMatch(form.elements.message.placeholder,/AutoLISP/);
 assert.equal(form.elements.message.getAttribute('aria-describedby'),'service-hint');
 form.elements.topic.value='ag-cad-tools';
 form.elements.topic.dispatchEvent(new contact.window.Event('change'));
 assert.match(form.elements.message.placeholder,/AutoLISP/);
 assert.ok(form.querySelector('#service-hint').hidden);
 contact.window.close();w.close();
});

test('Lessons keep prior consent behavior even after a services-page advertising opt-in',()=>{for(const stored of [null,{version:1,expires:Date.now()+100000,analytics:true,marketing:true}]){const w=fixture({ga4Id:'G-TESTFIXTURE'},stored);assert.equal(w.document.querySelector('#ag-marketing').disabled,true);w.document.querySelector('[data-choice=all]').click();assert.equal(w.AGTracking.getConsent().analytics,true);assert.equal(w.AGTracking.getConsent().marketing,false);const consent=w.dataLayer.filter(x=>x[0]==='consent'&&x[1]==='update').at(-1)[2];assert.equal(consent.ad_storage,'denied');assert.equal(consent.ad_user_data,'denied');assert.equal(w.dataLayer.filter(x=>x[1]==='conversion').length,0);w.close();}});

test('Lesson CTA clicks cannot generate a submission or conversion',()=>{
 for(const consent of ['all','reject']){
  const w=fixture({ga4Id:'G-TESTFIXTURE'});
  w.document.querySelector('[data-choice="'+consent+'"]').click();
  for(const a of w.document.querySelectorAll('main [data-cta=lesson_request]')){
   a.addEventListener('click',e=>e.preventDefault());a.click();
  }
  assert.equal(events(w).filter(x=>/form_|generate_lead|service_quote_success/.test(x.name)).length,0);
  w.close();
 }
});

function reviewClick(w,action,{icon=false,type='click',button=0}={}) {
 const anchor=w.document.querySelector('[data-review-action="'+action+'"]');
 const target=icon?anchor.querySelector('svg path'):anchor;
 const event=new w.MouseEvent(type,{bubbles:true,cancelable:true,button});
 // Prevent external navigation in tests; the analytics handler must not change the link.
 anchor.addEventListener(type,e=>e.preventDefault(),{once:true});target.dispatchEvent(event);
}
test('Review read and write clicks stay distinct, consent-gated, and never replay earlier clicks',()=>{
 const w=fixture({ga4Id:'G-TESTFIXTURE'});
 for(const action of ['read','write'])reviewClick(w,action);
 assert.equal(events(w).length,0);assert.equal(w.document.querySelector('[data-ag-measurement]'),null);
 w.document.querySelector('[data-choice=all]').click();
 assert.equal(events(w).filter(x=>x.name.startsWith('review_')).length,0);
 reviewClick(w,'read',{icon:true});reviewClick(w,'write');reviewClick(w,'read');
 const clicks=events(w).filter(x=>x.name.startsWith('review_'));
 assert.deepEqual(Array.from(clicks,x=>x.name),['review_read_click','review_write_click','review_read_click']);
 assert.ok(clicks.every(x=>x.data.page_type==='autocad_lessons'));
 assert.ok(!JSON.stringify(clicks).match(/PRIVATE|letuelezioni|lead_id|link_url/));
 assert.equal(events(w).filter(x=>['generate_lead','service_quote_success','conversion'].includes(x.name)).length,0);w.close();
});
test('Review tracking includes middle-button activation once, ignores right clicks and duplicate script loading',()=>{
 const w=fixture({ga4Id:'G-TESTFIXTURE'});w.document.querySelector('[data-choice=all]').click();
 w.eval(fs.readFileSync(root+'assets/measurement.js','utf8'));
 reviewClick(w,'write',{type:'auxclick',button:1});reviewClick(w,'read',{type:'auxclick',button:2});
 assert.deepEqual(Array.from(events(w).filter(x=>x.name.startsWith('review_')),x=>x.name),['review_write_click']);
 const a=w.document.querySelector('[data-review-action=read]');a.href='https://unrelated.example/private';reviewClick(w,'read');
 w.document.body.dataset.pageType='services';reviewClick(w,'write');
 assert.equal(events(w).filter(x=>x.name.startsWith('review_')).length,1);w.close();
});
test('Review links remain usable without analytics; rejected consent and QA visits do not count',()=>{
 for(const mode of ['unconfigured','rejected','qa']){
  const w=fixture(mode==='unconfigured'?{}:{ga4Id:'G-TESTFIXTURE'},null,{qa:mode==='qa'});
  w.document.querySelector('[data-choice='+ (mode==='rejected'?'reject':'all')+']').click();
  for(const action of ['read','write']){
   reviewClick(w,action);const a=w.document.querySelector('[data-review-action="'+action+'"]');
   assert.equal(a.target,'_blank');assert.match(a.href,/^https:\/\/www\.letuelezioni\.it\//);
  }
  assert.equal(events(w).length,0);assert.equal(w.document.querySelector('[data-ag-measurement]'),null);w.close();
 }
});
