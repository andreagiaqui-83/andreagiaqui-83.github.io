const mockEdgeTelemetry=require('../../scripts/qa-edge-telemetry.cjs');
// Published-page regression: all form submissions and analytics requests are intercepted.
const {chromium,webkit,firefox}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const live=process.argv[2]==='live',base=live?'https://andreagiaquinto.it':'http://127.0.0.1:8768',out=path.join(process.env.RUNNER_TEMP||'/tmp','plugins-proof');fs.mkdirSync(out,{recursive:true});
const pages=['/','/lezioni-autocad/','/yqarch-italiano/','/ag-cad-tools/','/privacy/','/404.html'];
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml'};
let server;if(!live)server=http.createServer((req,res)=>{let file=decodeURIComponent(new URL(req.url,base).pathname);if(file.endsWith('/'))file+='index.html';try{res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(path.join(process.cwd(),file)));}catch{res.writeHead(404);res.end();}}).listen(8768,'127.0.0.1');
const activeBrowsers=new Set();
(async()=>{const report=[];try{
for(const[engine,type]of Object.entries({chromium,webkit,firefox}).filter(([name])=>(process.env.QA_ENGINES||'chromium,webkit,firefox').split(',').includes(name))){
 const browser=await type.launch(engine==='chromium'&&process.env.QA_BROWSER_OPTIONS?JSON.parse(process.env.QA_BROWSER_OPTIONS):{});activeBrowsers.add(browser);
 for(const url of pages){const lesson=url==='/lezioni-autocad/';const widths=lesson&&engine==='chromium'?[320,360,375,390,412,430,600,768,800,1024,1366,1440,1920]:[320,1440];
 for(const width of widths){const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),page=await context.newPage(),errors=[],posts=[],google=[];let failReview=true;
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.__copied=value;}}}));
 await page.route('**/*',async route=>{if(await mockEdgeTelemetry(route))return;const req=route.request(),u=req.url();if(/google-analytics\.com|googletagmanager\.com|googleadservices\.com/.test(u)){google.push(u);return route.fulfill({status:200,body:''});}if(u.includes('cad-bim-preventivi.andrea-giaqui.workers.dev')){if(req.method()==='POST'){posts.push(req.postDataJSON());return route.fulfill({status:failReview?503:200,json:{ok:!failReview}});}return route.fulfill({json:{ok:true,reviews:[],comments:[],nextCursor:null}});}if(!['GET','HEAD','OPTIONS'].includes(req.method()))throw new Error('Unexpected real write');await route.continue();});
 page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto(base+url,{waitUntil:'networkidle'});assert.equal(response.status(),200);
 const reject=page.getByRole('button',{name:'Rifiuta facoltativi'});
 if(url==='/privacy/'){
  assert.equal(await reject.isVisible(),false,'Read the policy before making a choice');
  const index=page.locator('#privacy .notice-index');
  assert.ok(await index.isVisible());
  assert.equal(await index.locator('a').count(),7);
  assert.ok(await index.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.ok(await index.locator('a').evaluateAll(links=>links.every(a=>document.getElementById(a.hash.slice(1))&&a.scrollWidth<=a.clientWidth+1)));
  await page.locator('#privacy .notice-choice [data-consent-open]').click();
  assert.ok(await reject.isVisible());
  assert.equal(await page.locator('#ag-analytics').isChecked(),false);
  assert.equal(await page.locator('#ag-marketing').isDisabled(),true);
  await page.locator('#ag-analytics').check();
  assert.equal(await page.locator('#ag-marketing').isEnabled(),true);
  assert.equal(await page.locator('#ag-marketing').isChecked(),false);
 }
 if(await reject.isVisible())await reject.click();
 assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('.site-footer').count(),1);
 if(await page.locator('.sg-header .topquote').count()){
  assert.equal(await page.locator('.site-footer .networks a').count(),7);
  assert.equal(await page.locator('.site-footer a[href="/privacy/"]').count(),1);
 }else{assert.equal(await page.locator('.sf-nav a').count(),7); }
 for(const [label,href] of [['Instagram','https://www.instagram.com/andreagiaquinto.cad/'],['TikTok','https://www.tiktok.com/@agcadbim']]){
  const profile=page.locator('.site-footer a[href="'+href+'"]');
  assert.equal(await profile.count(),1,url+' '+label);
  assert.ok((await profile.innerText()).includes(label));
  assert.equal(await profile.getAttribute('target'),'_blank');
  assert.equal(await profile.getAttribute('rel'),'noopener noreferrer');
 }
 const identity=page.locator('.site-footer .ag-identity');
 assert.deepEqual(await identity.locator('p').allTextContents(),['Disegnatore CAD e BIM Autocad e Revit','Online in tutta Italia']);
 assert.deepEqual(await identity.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),['mailto:andrea.giaqui@gmail.com','tel:+393337240544']);
 if(url==='/')assert.equal(await page.locator('.startcopy .networks, .startcopy a[href*="instagram.com"], .startcopy a[href*="tiktok.com"]').count(),0);
 for(const link of await page.locator('.site-footer a,.site-footer button').all()){await link.scrollIntoViewIfNeeded();const b=await link.boundingBox();assert.ok(b&&b.height>=43&&b.x>=-1&&b.x+b.width<=width+1,engine+' '+url+' '+width+' footer control');}
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),engine+' '+width+' '+url+' overflow');
 if(width===320||width===1440){await page.addScriptTag({path:path.join(process.cwd(),'node_modules/axe-core/axe.min.js')});const violations=await page.evaluate(async lesson=>(await axe.run(lesson?document:document.querySelector('.site-footer'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)})),lesson);assert.deepEqual(violations,[],engine+' '+url+' '+width);}
 if(engine==='chromium'&&(width===320||width===1440)){const name=url==='/'?'home':url.split('/').filter(Boolean)[0];await page.locator('.site-footer').screenshot({style:'.site-header,.topbar,.skip{visibility:hidden!important}',path:path.join(out,`${live?'live':'candidate'}-shared-${name}-${width}.png`)});}
 if(lesson){await page.locator('.site-footer').scrollIntoViewIfNeeded();assert.equal(await page.locator('.mobile-cta:visible').count(),0);assert.equal(await page.locator('body').getAttribute('data-build'),fs.readFileSync('lezioni-autocad/index.html','utf8').match(/data-build="([^"]+)"/)[1]);const panel=page.locator('#recensioni');await panel.scrollIntoViewIfNeeded();
 assert.equal(await page.locator('#reviewForm,#reviewsCarousel,.featured-review,[data-review-copy]').count(),0);
 const links=panel.locator('.lesson-reviews-actions a');assert.equal(await links.count(),2);
 const destinations=['https://www.letuelezioni.it/insegnanti/andrea-7596204.htm','https://www.letuelezioni.it/opinion/andrea-7596204'];
 for(let i=0;i<2;i++){const link=links.nth(i);assert.equal(await link.getAttribute('href'),destinations[i]);assert.equal(await link.getAttribute('target'),'_blank');assert.ok((await link.getAttribute('rel')).includes('noopener'));const box=await link.boundingBox();assert.ok(box&&box.height>=44&&box.x>=0&&box.x+box.width<=width);}
 await links.first().focus();await page.keyboard.press('Tab');assert.ok(await links.nth(1).evaluate(e=>e===document.activeElement));
 assert.equal(await page.locator('#lessonForm').count(),0);assert.equal(await page.locator('main a[href="/contatti/?argomento=lezioni#contact-form"]').count(),3);assert.equal(posts.length,0);
 if(engine==='chromium'&&[320,768,1440].includes(width))await panel.screenshot({path:path.join(out,`${live?'live':'candidate'}-lesson-reviews-${width}.png`)});
 }
 if(url==='/yqarch-italiano/'||url==='/ag-cad-tools/'){assert.equal(await page.locator('body').getAttribute('data-build'),fs.readFileSync('ag-cad-tools/index.html','utf8').match(/data-build="([^"]+)"/)[1]);assert.ok(await page.locator('#sostieni').isVisible());for(const value of ['andrea.giaqui@gmail.com','3337240544']){await page.locator(`[data-copy="${value}"]`).click();assert.equal(await page.evaluate(()=>window.__copied),value);}}
 await page.locator('.site-footer [data-consent-open]').click();assert.ok(await page.getByRole('button',{name:'Rifiuta facoltativi'}).isVisible());await page.getByRole('button',{name:'Rifiuta facoltativi'}).click();assert.deepEqual(google,[]);assert.deepEqual(errors,[]);report.push({engine,width,url,status:'PASS'});await context.close();
 }}await browser.close();}
fs.writeFileSync(path.join(out,(live?'live':'candidate')+'-site-consistency.json'),JSON.stringify(report,null,2));console.log('SITE CONSISTENCY VERIFIED',report.length);
}catch(e){console.error(e);process.exitCode=1;}finally{for(const browser of activeBrowsers)await browser.close().catch(()=>{});server?.close();}})();
