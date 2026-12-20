'use strict';
const mockEdgeTelemetry=require('./qa-edge-telemetry.cjs');
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert/strict');
const live=process.argv.includes('live'),base=live?'https://andreagiaquinto.it':'http://127.0.0.1:8891';let server,browser;const proof=path.join(process.env.RUNNER_TEMP||'/tmp','plugins-proof');fs.mkdirSync(proof,{recursive:true});
(async()=>{try{if(!live){server=http.createServer((q,r)=>{let f=new URL(q.url,base).pathname;if(f.endsWith('/'))f+='index.html';try{const data=fs.readFileSync(path.join(process.cwd(),f));r.writeHead(200,{'Content-Type':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':'text/html'});r.end(data);}catch{r.writeHead(404);r.end();}});await new Promise(r=>server.listen(8891,'127.0.0.1',r));}browser=await chromium.launch(process.env.QA_BROWSER_OPTIONS?JSON.parse(process.env.QA_BROWSER_OPTIONS):{});for(const width of [320,390,768,1440]){const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),p=await ctx.newPage(),posts=[],google=[];let attempt=0;
await ctx.route('**/*',async route=>{if(await mockEdgeTelemetry(route))return;const req=route.request(),url=req.url();if(/google-analytics|googletagmanager|googleadservices/.test(url)){google.push(url);return route.fulfill({body:''});}if(url.includes('cad-bim-preventivi.andrea-giaqui.workers.dev')){if(req.method()==='POST'){const body=req.postDataJSON();posts.push(body);if(url.endsWith('/api/contact'))return route.fulfill({status:++attempt===1?503:200,json:attempt===1?{ok:false,error:'Prova simulata'}:{ok:true,requestId:body.requestId}});return route.fulfill({json:{ok:true}});}return route.fulfill({json:{ok:true,reviews:[],comments:[],nextCursor:null}});}assert.ok(['GET','HEAD','OPTIONS'].includes(req.method()),'No real writes');return route.continue();});
await p.goto(base+'/contatti/?argomento=ag-cad-tools#scrivimi',{waitUntil:'networkidle'});const reject=p.getByRole('button',{name:'Rifiuta facoltativi'});if(await reject.isVisible())await reject.click();if(width<=1100){await p.locator('.sg-toggle').click();assert.equal(await p.locator('.sg-nav > a:visible,.sg-header .topquote:visible').count(),6);assert.equal(await p.locator('.sg-nav a[href="/ag-cad-tools/"]').innerText(),'AG CAD Tools');await p.screenshot({path:path.join(proof,'plugin-menu-'+width+'.png')});await p.keyboard.press('Escape');assert.equal(await p.locator('.sg-toggle').getAttribute('aria-expanded'),'false');}else{assert.equal(await p.locator('.sg-nav > a:visible,.sg-header .topquote:visible').count(),6);await p.locator('.sg-nav a[href="/ag-cad-tools/"]').focus();assert.equal(await p.locator('.sg-nav a[href="/ag-cad-tools/"]').evaluate(e=>e===document.activeElement),true);}assert.equal(await p.locator('[name=topic]').inputValue(),'ag-cad-tools');await p.locator('[name=name]').fill('Prova Simulata');await p.locator('[name=email]').fill('test@example.invalid');await p.locator('[name=message]').fill('Messaggio intercettato dal test, nessun invio reale.');await p.locator('[name=privacy]').check();await p.locator('#contact-form [type=submit]').click();await p.waitForFunction(()=>document.querySelector('#contact-status').textContent.includes('restano'));assert.ok((await p.locator('[name=message]').inputValue()).includes('intercettato'));await p.locator('#contact-form [type=submit]').click();await p.waitForFunction(()=>document.querySelector('#contact-status').textContent.includes('ricevuto'));assert.equal(posts[0].requestId,posts[1].requestId);assert.equal(await p.locator('[name=message]').inputValue(),'');assert.equal(google.length,0);assert.equal(await p.evaluate(()=>(window.dataLayer||[]).filter(x=>['generate_lead','service_quote_success'].includes(x[1])).length),0);
// Support copies stay local; the contact form remains the sole contact write.
await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__copied=value;}}}));
assert.ok(await p.locator('#sostieni').isVisible());
assert.equal(await p.locator('#faq .answer:visible').count(),4);
for(const value of ['andrea.giaqui@gmail.com','3337240544']){await p.locator('#sostieni [data-copy="'+value+'"]').click();assert.equal(await p.evaluate(()=>window.__copied),value);}
assert.equal(posts.length,2);assert.match(await p.locator('main h1').textContent(),/Parla con me/);
if([390,1440].includes(width))await p.locator('#sostieni').screenshot({path:path.join(proof,'contact-support-'+width+'.png')});
await p.goto(base+'/disegnatore-online/',{waitUntil:'networkidle'});
assert.equal(await p.locator('main details.more').count(),0);
assert.ok(await p.locator('#metodo-di-lavoro').isVisible());
assert.ok(await p.locator('#collaborazione-da-remoto').isVisible());
assert.ok(await p.locator('.cta a[href="/preventivo/"]').isVisible());
if([390,1440].includes(width))await p.locator('.cta').screenshot({path:path.join(proof,'collaboration-actions-'+width+'.png')});
await p.locator('#compenso-a-progetto').scrollIntoViewIfNeeded();
await p.waitForFunction(()=>{const image=document.querySelector('#compenso-a-progetto img');return image.complete&&image.naturalWidth>0;});
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
if([390,1440].includes(width))for(const selector of ['#metodo-di-lavoro','#compenso-a-progetto'])await p.locator(selector).screenshot({path:path.join(proof,selector.slice(1)+'-'+width+'.png')});
await p.goto(base+'/preventivo/',{waitUntil:'networkidle'});
assert.equal(await p.locator('main input[type=file],#estimateForm').count(),0);
assert.equal(await p.locator('.direct-links a:visible').count(),3);
await p.locator('#tariffe summary').click();assert.ok(await p.locator('#tariffe[open]').isVisible());
if([390,1440].includes(width))await p.locator('.direct-links').screenshot({path:path.join(proof,'quote-contacts-'+width+'.png')});
assert.equal(posts.length,2);
for(const panel of await p.locator('details.quote-panel').all()){
 await panel.locator('summary').click();assert.ok(await panel.locator('.price-body').isVisible());
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
}
assert.equal(await p.locator('.quote-price-link:visible').count(),4);
assert.ok(await p.locator('#faq-metodo-preventivo a').isVisible());
await p.locator('a[href="/disegnatore-online/#compenso-a-progetto"]').click();
await p.waitForURL('**/disegnatore-online/#compenso-a-progetto');assert.ok(await p.locator('#compenso-a-progetto').isVisible());
await p.goto(base+'/',{waitUntil:'networkidle'});assert.equal(await p.locator('main details.more').count(),0);
await p.locator('#servizi a[href="/servizi/"]').click();
await p.waitForURL('**/servizi/');
assert.ok(await p.locator('#software-e-formati').isVisible());
assert.deepEqual(await p.locator('a.job, .docfa-service #docfa').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),
 ['3d','computo','mecc','docfa'].map(k=>'/preventivo/?servizio='+k+'#richiesta'));
await p.locator('.docfa-service a[href="/portfolio/#planimetrie-docfa"]').click();
await p.waitForURL('**/portfolio/#planimetrie-docfa');
const drawings=p.locator('#planimetrie-docfa [data-img="docfa"]');
await drawings.first().waitFor({state:'visible'});
assert.equal(await drawings.count(),2);
assert.equal(await p.locator('.archive details.more[open]').count(),1);
await drawings.first().click();
await p.waitForFunction(()=>document.querySelector('#big').naturalWidth===2160);
assert.ok((await p.locator('#big').getAttribute('src')).endsWith('/scala-e-servizi.webp'));
await p.keyboard.press('ArrowRight');
await p.locator('#big').evaluate(i=>i.decode());
assert.ok((await p.locator('#big').getAttribute('src')).endsWith('/piano-quarto.webp'));
await p.keyboard.press('Escape');
await p.locator('#planimetrie-docfa a[data-cta=quote_request]').click();
await p.waitForURL('**/preventivo/?servizio=docfa#richiesta');
assert.equal(await p.locator('#topic').inputValue(),'docfa');
assert.equal(posts.length,2);
for(const route of ['/','/disegnatore-online/']){
 await p.goto(base+route+'?utm_source=qa#recensioni',{waitUntil:'networkidle'});
 assert.equal(await p.locator('#reviewsCarousel .review-card').count(),6);
 assert.deepEqual((await p.locator('.review-by b').allTextContents()).slice(0,2),['Francesca','Carmela']);
await p.locator('#reviewsNext').click();await p.waitForFunction(()=>document.querySelector('#reviewsCarousel').scrollLeft>0);
await p.locator('#reviewsPrev').click();await p.waitForFunction(()=>document.querySelector('#reviewsCarousel').scrollLeft<2&&document.querySelector('#reviewsPrev').disabled);
 assert.equal(await p.locator('#reviewForm,[data-review-copy],#lascia-recensione').count(),0);
 assert.equal(posts.length,2);
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
if([390,1440].includes(width))await p.locator('#recensioni').screenshot({path:path.join(proof,(route==='/'?'services':'lessons')+'-review-share-'+width+'.png')});
}
await p.goto(base+'/ag-cad-tools/',{waitUntil:'networkidle'});
if(width<=800){
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.__copied=v;}}}));
 await p.locator('[data-copy-page]').click();
 assert.equal(await p.evaluate(()=>window.__copied),'https://andreagiaquinto.it/ag-cad-tools/#download');
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied');}}}));
 await p.locator('[data-copy-page]').click();
 assert.equal(await p.locator('[data-copy-result]').innerText(),'https://andreagiaquinto.it/ag-cad-tools/#download');
}
for(const [url,start,end] of [['/ag-cad-tools/','.brandhero a[download]','#download a[download]'],['/pdf-in-dwg/','main a[href^="/preventivo/"]','.cta a']]){
 await p.goto(base+url,{waitUntil:'networkidle'});
 for(const key of [start,end]){
  const el=p.locator(key).first();await el.scrollIntoViewIfNeeded();
  assert.ok(await el.isVisible());assert.ok(await el.evaluate(a=>a.getBoundingClientRect().width<=innerWidth));
 }
}
console.log('EXPANSION PASS',width);await ctx.close();}
const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:900}}),p=await nojs.newPage();await p.goto(base+'/portfolio/');await p.locator('.sg-services > summary').click();assert.equal(await p.locator('.sg-nav > a:visible,.sg-header .topquote:visible').count(),6);
// Portfolio is online-only, including individual case studies; image galleries remain accessible without JavaScript.
assert.equal(await p.locator('a[href$=".pdf"],a[href*="/downloads/portfolio/"],a[href$="/portfolio/#pdf"]').count(),0);
assert.ok(await p.locator('main .ag-art img[src^="/assets/portfolio/"]').count()>0);
await p.locator('main .archive .more').first().locator(':scope > summary').click();
assert.ok(await p.locator('main .ag-art img').first().isVisible());
await p.locator('main .ag-art img').first().evaluate(image=>image.complete&&image.naturalWidth>0||new Promise((resolve,reject)=>{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',reject,{once:true});}));
assert.ok(await p.locator('main a[href^="/preventivo/"]').count()>0);
await nojs.close();}finally{await browser?.close();server?.close();}})().catch(e=>{console.error(e);process.exitCode=1});
