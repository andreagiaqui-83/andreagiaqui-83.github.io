'use strict';
// Release-specific visitor checks; no executable runs, real submissions or analytics.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,firefox,webkit}=require('playwright');
const mockEdgeTelemetry=require('./qa-edge-telemetry.cjs');
const live=process.argv.includes('live'),base=live?'https://andreagiaquinto.it':'http://127.0.0.1:8795';
const out=path.join(process.env.RUNNER_TEMP||'/tmp','plugins-proof');fs.mkdirSync(out,{recursive:true});
const {pathToFileURL}=require('node:url');
const guideQueries=[['AG_ABACO_PLANIMETRIA','AG_LOCALI_SUPERFICI'],['margini interni','AG_LOCALI_SUPERFICI'],['mensola orizzontale','AG_CONTROLLA_DISEGNO'],['AG_CONTORNI_VANI','AG_AREA_VANO'],['Sheets and areas','AG_BARRE'],['angolo inferiore sinistro del riquadro','AG_DOCFA'],['DWG disordinato','AG_APPIATTISCI']];
async function checkGuide(page,url){
 for(const [fragment,canonical]of [['AG_MURO_STRATIGRAFICO','AG_MURO_STRATIGRAFICO'],['AG_CONFRONTA_STATI','AG_CONFRONTA_STATI'],['AG_DOCFA','AG_DOCFA'],['AG_LOCALI_SUPERFICI','AG_LOCALI_SUPERFICI'],['AG_ABACO_PLANIMETRIA','AG_LOCALI_SUPERFICI'],['AG_CONTROLLA_DISEGNO','AG_CONTROLLA_DISEGNO'],['AG_AREA_VANO','AG_AREA_VANO'],['AG_BARRE','AG_BARRE'],['AG_TOOLBARS','AG_BARRE']]){
  await page.goto(url,{waitUntil:'load'});
  await page.locator('details').evaluateAll(ds=>ds.forEach(d=>d.open=false));
  await page.evaluate(fragment=>{location.hash=fragment;},fragment);
  await page.waitForFunction(id=>{const e=document.getElementById(id);return e&&e.getClientRects().length&&[...function*(n){for(;n;n=n.parentElement)yield n;}(e)].every(n=>n.tagName!=='DETAILS'||n.open);},canonical);
 }
 for(const [query,command]of guideQueries){
  await page.locator('details').evaluateAll(ds=>ds.forEach(d=>d.open=false));
  await page.locator('#ag-find').fill(query);
  const result=page.locator('#ag-results a').filter({hasText:command}).first();
  assert.ok(await result.isVisible(),query);await result.click();
  assert.ok(await page.locator('#'+command).isVisible(),query);
 }
 assert.equal(await page.locator('article.ag-entry').count(),133);
 assert.equal(await page.locator('#supporto .grid>.card').count(),4);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
let server;const browsers=[];
if(!live)server=http.createServer((req,res)=>{try{let p=decodeURIComponent(new URL(req.url,base).pathname);if(p.endsWith('/'))p+='index.html';const file=path.join(process.cwd(),p);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));}catch{res.writeHead(404);res.end();}}).listen(8795,'127.0.0.1');
(async()=>{try{
 const records=[];
 for(const [engine,type]of Object.entries({chromium,firefox,webkit}).filter(([e])=>(process.env.QA_ENGINES||'chromium,firefox,webkit').split(',').includes(e))){
  const browser=await type.launch(engine==='chromium'&&process.env.QA_BROWSER_OPTIONS?JSON.parse(process.env.QA_BROWSER_OPTIONS):{});browsers.push(browser);
  for(const width of [320,390,1440]){
   const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
   await context.route('**/*',async r=>{if(await mockEdgeTelemetry(r))return;if(/google-analytics\.com|googletagmanager\.com|googleadservices\.com/.test(r.request().url()))return r.fulfill({status:200,body:''});if(r.request().url().includes('cad-bim-preventivi.andrea-giaqui.workers.dev'))return r.fulfill({json:{ok:true,comments:[],reviews:[]}});assert.ok(['GET','HEAD','OPTIONS'].includes(r.request().method()));await r.continue();});
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/ag-cad-tools/?ag_test=1',{waitUntil:'networkidle'});
   const reject=page.getByRole('button',{name:'Rifiuta facoltativi'});if(await reject.isVisible())await reject.click();
   assert.match(await page.locator('h1').innerText(),/AG CAD Tools/);
   assert.match(await page.locator('.brandhero').innerText(),/2\.5/);
   assert.equal(await page.locator('#comandi-personali,.ag2517-comparison,#comment-form,details.more').count(),0);
   assert.equal(await page.locator('.examples [data-example]').count(),5);
   const a=page.locator('.brandhero a[download]');assert.equal(await a.getAttribute('href'),'/downloads/ag-cad-tools/AG_CAD_Tools_2.5_Setup.exe');
   assert.equal(await page.locator('#download a[download="Guida_AG_CAD_Tools_2.5.html"]').getAttribute('href'),'/downloads/ag-cad-tools/Guida_AG_CAD_Tools_2.5.html.download');
   await page.screenshot({path:path.join(out,`${live?'live':'candidate'}-ag25-${engine}-${width}.png`)});
   for(let index=0;index<5;index++){
    const selector=page.locator('.examples [data-example]').nth(index);
    await selector.click();
    assert.equal(await selector.getAttribute('aria-pressed'),'true');
    const panel=page.locator('#'+await selector.getAttribute('aria-controls'));
    assert.ok(await panel.isVisible());
    assert.equal(await page.locator('.examples figure:visible').count(),1);
    const link=panel.locator('[data-img]');
    await link.click();
    assert.ok(await page.locator('#zoom').isVisible());
    await page.waitForFunction(()=>{const img=document.querySelector('#big');return img.complete&&img.naturalWidth>0;});
    assert.equal(await page.locator('#big').getAttribute('alt'),await link.locator('img').getAttribute('alt'));
    await page.locator('#plus').click();
    assert.equal(await page.locator('#reset').innerText(),'150%');
    await page.keyboard.press('Escape');
    await page.locator('#zoom').waitFor({state:'hidden',timeout:5000});
    assert.equal(await page.locator('#zoom').getAttribute('open'),null);
    if(index>=3)await panel.screenshot({path:path.join(out,`${live?'live':'candidate'}-ag25-example-${index}-${engine}-${width}.png`)});
   }
   for(const id of ['compatibilita','installazione','assistenza','suggerimenti']){
    const faq=page.locator('#'+id);await faq.locator('summary').click();assert.ok(await faq.locator('p').isVisible());
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(width===1440){
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download a[download="Guida_AG_CAD_Tools_2.5.html"]').click()]);
    assert.equal(download.suggestedFilename(),'Guida_AG_CAD_Tools_2.5.html');
    const downloaded=path.join(out,`downloaded-guide-${engine}.html`);await download.saveAs(downloaded);
    assert.deepEqual(fs.readFileSync(downloaded),fs.readFileSync('downloads/ag-cad-tools/AG_CAD_Tools_Help.html'));
    // WebKit's offline emulation rejects file:// itself. Block all HTTP(S)
    // instead, so the downloaded original still has no network access.
    const offline=await browser.newContext({offline:engine!=='webkit',viewport:{width,height:900}});
    await offline.route(/^https?:\/\//,r=>r.abort('internetdisconnected'));
    const offlinePage=await offline.newPage();
    await checkGuide(offlinePage,pathToFileURL(downloaded).href);await offline.close();
   }
   await checkGuide(page,base+'/downloads/ag-cad-tools/AG_CAD_Tools_Help.html?ag_test=1');
   for(const anchor of ['AG_MURO_STRATIGRAFICO','AG_CONFRONTA_STATI','AG_DOCFA']){
    await page.goto(base+'/downloads/ag-cad-tools/AG_CAD_Tools_Help.html?ag_test=1#'+anchor,{waitUntil:'networkidle'});
    assert.ok(await page.locator('#'+anchor).isVisible());
    assert.ok(await page.locator('#'+anchor).evaluate(e=>{for(let p=e;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open)return false;return true;}));
   }
   await page.locator('#ag-find').fill('angolo inferiore sinistro del riquadro');assert.match(await page.locator('#ag-results').innerText(),/Planimetria DOCFA/);
   await page.locator('#ag-find').fill('DWG disordinato');
   const result=page.locator('#ag-results').getByRole('link',{name:'Appiattisci Z=0 · AG_APPIATTISCI',exact:true});assert.equal(await result.count(),1);await result.click();
   assert.ok(await page.locator('#AG_APPIATTISCI').isVisible());
   assert.equal(await page.locator('#supporto .grid>.card').count(),4);
   assert.equal(await page.locator('article.ag-entry').count(),133);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.locator('#supporto').screenshot({path:path.join(out,`${live?'live':'candidate'}-ag25-support-${engine}-${width}.png`)});
   await page.goto(base+'/downloads/ag-cad-tools/AG_CAD_Tools_Help.html?ag_test=1',{waitUntil:'networkidle'});
   await page.screenshot({path:path.join(out,`${live?'live':'candidate'}-ag25-guide-${engine}-${width}.png`)});
   await page.goto(base+'/?ag_test=1',{waitUntil:'networkidle'});
   assert.match(await page.locator('.choose a[href="/ag-cad-tools/"]').innerText(),/AG CAD Tools/);
   assert.equal(await page.locator('.choose a[href="/en/ag-cad-tools/"]').count(),1);
   assert.deepEqual(errors,[]);records.push({engine,width,anchors:true,search:true,supportCards:4,home:true});await context.close();
  }
 }
 fs.writeFileSync(path.join(out,`${live?'live':'candidate'}-ag25.json`),JSON.stringify(records,null,2));console.log('AG 2.5 VISITOR CHECKS PASSED',records.length);
}finally{for(const b of browsers)await b.close();server?.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
