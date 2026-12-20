'use strict';
const mockEdgeTelemetry=require('./qa-edge-telemetry.cjs');
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert/strict');
const live=process.argv.includes('live'),base=live?'https://andreagiaquinto.it':'http://127.0.0.1:8891';let server,browser;const proof=path.join(process.env.RUNNER_TEMP||'/tmp','plugins-proof');fs.mkdirSync(proof,{recursive:true});
(async()=>{try{if(!live){server=http.createServer((q,r)=>{let f=new URL(q.url,base).pathname;if(f.endsWith('/'))f+='index.html';try{const data=fs.readFileSync(path.join(process.cwd(),f));r.writeHead(200,{'Content-Type':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':'text/html'});r.end(data);}catch{r.writeHead(404);r.end();}});await new Promise(r=>server.listen(8891,'127.0.0.1',r));}browser=await chromium.launch(process.env.QA_BROWSER_OPTIONS?JSON.parse(process.env.QA_BROWSER_OPTIONS):{});for(const width of [320,390,768,1440]){const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),p=await ctx.newPage(),posts=[],google=[];let attempt=0;
await ctx.route('**/*',async route=>{if(await mockEdgeTelemetry(route))return;const req=route.request(),url=req.url();if(/google-analytics|googletagmanager|googleadservices/.test(url)){google.push(url);return route.fulfill({body:''});}if(url.includes('cad-bim-preventivi.andrea-giaqui.workers.dev')){if(req.method()==='POST'){const body=req.postDataJSON();posts.push(body);if(url.endsWith('/api/contact'))return route.fulfill({status:++attempt===1?503:200,json:attempt===1?{ok:false,error:'Prova simulata'}:{ok:true,requestId:body.requestId}});return route.fulfill({json:{ok:true}});}return route.fulfill({json:{ok:true,reviews:[],comments:[],nextCursor:null}});}assert.ok(['GET','HEAD','OPTIONS'].includes(req.method()),'No real writes');return route.continue();});
await p.goto(base+'/contatti/?argomento=ag-cad-tools#scrivimi',{waitUntil:'networkidle'});const reject=p.getByRole('button',{name:'Rifiuta facoltativi'});if(await reject.isVisible())await reject.click();if(width<=1100){await p.locator('.sg-toggle').click();assert.equal(await p.locator('.sg-nav > a:visible,.sg-header .topquote:visible').count(),6);assert.equal(await p.locator('.sg-nav a[href="/ag-cad-tools/"]').innerText(),'AG CAD Tools');await p.screenshot({path:path.join(proof,'plugin-menu-'+width+'.png')});await p.keyboard.press('Escape');assert.equal(await p.locator('.sg-toggle').getAttribute('aria-expanded'),'false');}else{assert.equal(await p.locator('.sg-nav > a:visible,.sg-header .topquote:visible').count(),6);await p.locator('.sg-nav a[href="/ag-cad-tools/"]').focus();assert.equal(await p.locator('.sg-nav a[href="/ag-cad-tools/"]').evaluate(e=>e===document.activeElement),true);}assert.equal(await p.locator('[name=topic]').inputValue(),'ag-cad-tools');await p.locator('[name=name]').fill('Prova Simulata');await p.locator('[name=email]').fill('test@example.invalid');await p.locator('[name=message]').fill('Messaggio intercettato dal test, nessun invio reale.');await p.locator('[name=privacy]').check();await p.locator('#contact-form [type=submit]').click();await p.waitForFunction(()=>document.querySelector('#contact-status').textContent.includes('restano'));assert.ok((await p.locator('[name=message]').inputValue()).includes('intercettato'));await p.locator('#contact-form [type=submit]').click();await p.waitForFunction(()=>document.querySelector('#contact-status').textContent.includes('ricevuto'));assert.equal(posts[0].requestId,posts[1].requestId);assert.equal(await p.locator('[name=message]').inputValue(),'');assert.equal(google.length,0);assert.equal(await p.evaluate(()=>(window.dataLayer||[]).filter(x=>['generate_lead','service_quote_success'].includes(x[1])).length),0);
// Support copies stay local; the contact form remains the sole contact write.
await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__copied=value;}}}));
await p.locator('#sostieni').evaluate(el=>el.closest('details').open=true);
for(const value of ['andrea.giaqui@gmail.com','3337240544']){await p.locator('#sostieni [data-copy="'+value+'"]').click();assert.equal(await p.evaluate(()=>window.__copied),value);}
assert.equal(posts.length,2);assert.match(await p.locator('main h1').textContent(),/Parla con me/);
if([390,1440].includes(width))await p.locator('#sostieni').screenshot({path:path.join(proof,'contact-support-'+width+'.png')});
await p.goto(base+'/disegnatore-online/',{waitUntil:'networkidle'});
await p.locator('main details.more').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
await p.locator('#ambiti details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
assert.ok(await p.locator('#ambiti .sector-list').isVisible());
assert.ok(await p.locator('#software-e-formati').isVisible());
assert.ok(await p.locator('.cta a[href="/preventivo/"]').isVisible());
if([390,1440].includes(width))await p.locator('.cta').screenshot({path:path.join(proof,'collaboration-actions-'+width+'.png')});
await p.locator('#compenso-a-progetto').scrollIntoViewIfNeeded();
await p.waitForFunction(()=>{const image=document.querySelector('.project-visual img');return image.complete&&image.naturalWidth>0;});
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
if([390,1440].includes(width))for(const [selector,name] of [['.project-intro','project-intro'],['.project-compare','project-compare'],['.project-example','project-example'],['.project-scope','project-scope']])await p.locator(selector).screenshot({path:path.join(proof,name+'-'+width+'.png')});
await p.goto(base+'/preventivo/',{waitUntil:'networkidle'});
assert.equal(await p.locator('main input[type=file],#estimateForm').count(),0);
assert.equal(await p.locator('.direct-links a:visible').count(),3);
await p.locator('#tariffe summary').click();assert.ok(await p.locator('#tariffe[open]').isVisible());
if([390,1440].includes(width))await p.locator('.direct-links').screenshot({path:path.join(proof,'quote-contacts-'+width+'.png')});
assert.equal(posts.length,2);
await p.goto(base+'/',{waitUntil:'networkidle'});assert.equal(await p.locator('#tariffe .price-card').count(),4);assert.equal(await p.locator('#tariffe a[href="/preventivo/"]').count(),1);assert.equal(await p.locator('#tariffe a[href="/disegnatore-online/#compenso-a-progetto"]').count(),1);
await p.locator('#tariffe').evaluate(e=>e.closest('details').open=true);
if([390,1440].includes(width)){await p.locator('#tariffe').screenshot({path:path.join(proof,'home-prices-'+width+'.png')});if(width===1440){await p.evaluate(()=>scrollTo(0,0));await p.locator('.sg-header').screenshot({path:path.join(proof,'uniform-menu-'+width+'.png')});}}
await p.locator('#tariffe a[href="/disegnatore-online/#compenso-a-progetto"]').click();await p.waitForURL('**/disegnatore-online/#compenso-a-progetto');assert.ok(await p.locator('#projectPriceTitle').isVisible());
for(const route of ['/','/disegnatore-online/']){
 await p.goto(base+route+'?utm_source=qa#recensioni',{waitUntil:'networkidle'});
 assert.equal(await p.locator('#reviewsCarousel .review-card').count(),6);
 assert.equal(await p.locator('.review-by b').first().textContent(),'Stefano');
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
