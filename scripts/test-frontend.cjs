const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const {JSDOM}=require('jsdom');
const root=require('node:path').resolve(__dirname,'..')+'/';
function fixture(config={},stored=null,{qa=false}={}){const dom=new JSDOM(fs.readFileSync(root+'lezioni-autocad/index.html','utf8'),{url:'https://andreagiaquinto.it/lezioni-autocad/?email=PRIVATE@example.invalid&utm_campaign=autocad_online',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;w.matchMedia=()=>({matches:false,addEventListener(){}});w.ResizeObserver=class{observe(){}};w.IntersectionObserver=class{observe(){}disconnect(){}};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};w.fetch=async()=>({ok:true,json:async()=>({ok:true,reviews:[]})});w.AG_MEASUREMENT={ga4Id:'',adsId:'',consentVersion:1,consentMaxAgeDays:180,conversionMode:'ga4_import',...config};if(stored)w.localStorage.setItem('ag_cookie_preferences',JSON.stringify(stored));if(qa)w.sessionStorage.setItem('ag_measurement_test','1');w.eval(fs.readFileSync(root+'assets/measurement.js','utf8'));return w;}
const events=w=>w.dataLayer.filter(x=>x[0]==='event').map(x=>({name:x[1],data:x[2]}));
test('Lesson page cannot emit a services conversion and keeps its original lead event',()=>{const w=fixture({ga4Id:'G-TESTFIXTURE'});w.document.querySelector('[data-choice=all]').click();const id=w.crypto.randomUUID();w.AGTracking.track('service_quote_success',{lead_id:id,form_id:'service_quote'});w.AGTracking.track('generate_lead',{lead_id:id,form_id:'lesson_request'});assert.equal(events(w).filter(x=>x.name==='service_quote_success').length,0);assert.equal(events(w).filter(x=>x.name==='generate_lead').length,1);w.close();});
test('Unconfigured production sends no Google requests or events',()=>{const w=fixture();w.AGTracking.track('cta_click',{cta_id:'hero'});assert.equal(w.document.querySelector('[data-ag-measurement]'),null);assert.equal(events(w).length,0);assert.equal(w.localStorage.length,0);w.close();});
test('Consent gates loading; one pageview; event allowlist excludes PII',()=>{const w=fixture({ga4Id:'G-TESTFIXTURE'});assert.equal(w.document.querySelector('[data-ag-measurement]'),null);w.AGTracking.track('form_start',{form_id:'lesson_request'});assert.equal(events(w).length,0);w.document.querySelector('[data-choice="all"]').click();assert.equal(w.document.querySelectorAll('[data-ag-measurement]').length,1);assert.equal(events(w).filter(x=>x.name==='page_view').length,1);w.AGTracking.track('contact_click',{contact_method:'email',email:'PRIVATE@example.invalid',name:'Sensitive'});assert.ok(!JSON.stringify(events(w)).includes('PRIVATE'));assert.ok(!JSON.stringify(events(w)).includes('Sensitive'));w.document.querySelector('[data-choice="all"]').click();assert.equal(events(w).filter(x=>x.name==='page_view').length,1);w.close();});
test('Rejected consent stays denied and loads no Google runtime',()=>{const w=fixture({ga4Id:'G-TESTFIXTURE'});w.document.querySelector('[data-choice="reject"]').click();assert.equal(w.AGTracking.getConsent().analytics,false);assert.equal(w.document.querySelector('[data-ag-measurement]'),null);w.close();});
test('Lead is deduplicated and clicks never become leads',()=>{const w=fixture({ga4Id:'G-TESTFIXTURE'});w.document.querySelector('[data-choice="all"]').click();const id=w.crypto.randomUUID();w.AGTracking.track('generate_lead',{lead_id:id,form_id:'lesson_request'});w.AGTracking.track('generate_lead',{lead_id:id,form_id:'lesson_request'});w.AGTracking.track('contact_click',{contact_method:'whatsapp'});assert.equal(events(w).filter(x=>x.name==='generate_lead').length,1);assert.equal(events(w).filter(x=>x.name==='conversion').length,0);w.close();});
test('Form only counts confirmed success, preserves failed fields, retries same ID',async()=>{const w=fixture();const recorded=[];w.AGTracking={track:(e,v)=>recorded.push({e,v})};let attempts=0;const ids=[];w.fetch=async(url,opts)=>{if(!opts)return{ok:true,json:async()=>({ok:true,reviews:[]})};const p=JSON.parse(opts.body);ids.push(p.requestId);if(attempts++===0)return{ok:false,status:503,json:async()=>({ok:false})};return{ok:true,json:async()=>({ok:true,requestId:p.requestId})};};w.eval(fs.readFileSync(root+'lezioni-autocad/assets/landing.js','utf8'));const f=w.document.querySelector('#lessonForm');f.elements.name.value='Test';f.elements.email.value='test@example.invalid';f.elements.privacy.checked=true;f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,10));assert.equal(recorded.filter(x=>x.e==='generate_lead').length,0);assert.equal(f.elements.name.value,'Test');assert.ok(w.document.querySelector('#formStatus').classList.contains('error'));f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,10));assert.equal(ids[0],ids[1]);assert.equal(recorded.filter(x=>x.e==='generate_lead').length,1);assert.equal(w.document.querySelector('#lessonSubmit').disabled,true);f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(ids.length,2);w.close();});

test('Lessons keep prior consent behavior even after a services-page advertising opt-in',()=>{for(const stored of [null,{version:1,expires:Date.now()+100000,analytics:true,marketing:true}]){const w=fixture({ga4Id:'G-TESTFIXTURE'},stored);assert.equal(w.document.querySelector('#ag-marketing').disabled,true);w.document.querySelector('[data-choice=all]').click();assert.equal(w.AGTracking.getConsent().analytics,true);assert.equal(w.AGTracking.getConsent().marketing,false);const consent=w.dataLayer.filter(x=>x[0]==='consent'&&x[1]==='update').at(-1)[2];assert.equal(consent.ad_storage,'denied');assert.equal(consent.ad_user_data,'denied');assert.equal(w.dataLayer.filter(x=>x[1]==='conversion').length,0);w.close();}});

test('Lessons measure current visibility after consent, never replay prior input or hidden views',()=>{
 for(const leave of [false,true]){
  const w=fixture({ga4Id:'G-TESTFIXTURE'}),observers=[];
  w.IntersectionObserver=class{constructor(cb){this.cb=cb}observe(target){observers.push({target,cb:this.cb})}};
  w.eval(fs.readFileSync(root+'lezioni-autocad/assets/landing.js','utf8'));
  const form=w.document.querySelector('#lessonForm'),obs=observers.find(x=>x.target===form);
  const visible=(yes)=>obs.cb([{target:form,isIntersecting:yes,intersectionRatio:yes?.5:0}]);
  const input=()=>form.elements.name.dispatchEvent(new w.Event('input',{bubbles:true}));
  visible(true);form.elements.name.value='PRIVATE';form.elements.email.value='private@example.invalid';form.elements.privacy.checked=true;input();
  assert.equal(events(w).length,0);
  if(leave)visible(false);
  w.document.querySelector('[data-choice=all]').click();
  assert.equal(events(w).filter(x=>x.name==='form_view').length,leave?0:1);
  assert.equal(events(w).filter(x=>x.name==='form_start'||x.name==='form_complete').length,0);
  visible(true);visible(true);input();input();
  for(const name of ['form_view','form_start','form_complete'])assert.equal(events(w).filter(x=>x.name===name).length,1,name);
  assert.equal(events(w).filter(x=>x.name==='generate_lead').length,0);assert.ok(!JSON.stringify(events(w)).includes('PRIVATE'));w.close();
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
