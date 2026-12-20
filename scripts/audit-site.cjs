// Whole-site read-only audit. All remote writes and Google tracking are intercepted.
'use strict';
const mockEdgeTelemetry=require('./qa-edge-telemetry.cjs');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,firefox,webkit}=require('playwright');
const checkMobileMenu=require('./check-mobile-menu.cjs');
const checkContentLayout=require('./check-content-layout.cjs');
const live=process.argv.includes('live'),root=process.cwd();
const base=live?'https://andreagiaquinto.it':'http://127.0.0.1:8887';
const out=path.join(process.env.RUNNER_TEMP||'/tmp','site-audit');fs.mkdirSync(out,{recursive:true});
const entries=JSON.parse(fs.readFileSync('scripts/site-pages.json')).filter(p=>p.kind!=='artifact');
const widths=[320,360,375,390,393,412,430,600,768,800,820,1024,1280,1366,1440,1920];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.avif':'image/avif','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
let server;
const report={mode:live?'live':'local',at:new Date().toISOString(),pages:[],issues:[],blockedWrites:[]};
async function run(){
 if(!live){server=http.createServer((req,res)=>{try{let name=decodeURIComponent(new URL(req.url,base).pathname);if(name.endsWith('/'))name+='index.html';const file=path.resolve(root,'.'+name);if(!file.startsWith(root+path.sep))throw Error('Path');const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(8887,'127.0.0.1',r));}
 const requested=(process.env.QA_ENGINES||'chromium,firefox,webkit').split(',');
 for(const [engine,type] of Object.entries({chromium,firefox,webkit}).filter(([name])=>requested.includes(name))){
  const opts=engine==='chromium'&&process.env.QA_BROWSER_OPTIONS?JSON.parse(process.env.QA_BROWSER_OPTIONS):{};
  const browser=await type.launch(opts);
  try{for(const entry of entries){
   const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',serviceWorkers:'block'}),page=await ctx.newPage();
   report.current={file:entry.file,engine,stage:'navigation'};
   page.on('crash',()=>console.error('BROWSER PAGE CRASH',JSON.stringify(report.current)));
   const errors=[],google=[];
   await ctx.route('**/*',async route=>{if(await mockEdgeTelemetry(route))return;
    const req=route.request(),u=req.url();
    if(/google-analytics\.com|googletagmanager\.com|googleadservices\.com/.test(u)){google.push(u);return route.fulfill({status:200,body:''});}
    if(!['GET','HEAD','OPTIONS'].includes(req.method())){report.blockedWrites.push({url:u,method:req.method()});return route.abort();}
    if(u.includes('cad-bim-preventivi.andrea-giaqui.workers.dev'))return route.fulfill({json:{ok:true,reviews:[],comments:[],nextCursor:null}});
    return route.continue();
   });
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400&&new URL(r.url()).origin===new URL(base).origin&&!(entry.file==='404.html'&&r.status()===404))errors.push(r.status()+' '+r.url());});
   const url=entry.file==='index.html'?'/':'/'+entry.file.replace(/\/index\.html$/,'/');
   const response=await page.goto(base+url,{waitUntil:'networkidle'});
   if(entry.file==='express-tools-italiano/guida/index.html'){if(!page.url().includes('/downloads/ag-cad-tools/AG_CAD_Tools_Help.html')||await page.locator('article.ag-entry').count()!==133)throw Error('Legacy guide redirect failed');report.pages.push({file:entry.file,engine,status:response.status(),redirect:page.url()});await ctx.close();continue;}
   const row={file:entry.file,engine,status:response.status(),widths:[],axe:[],googleBeforeConsent:google.length};
   const reject=page.getByRole('button',{name:'Rifiuta facoltativi'});if(await reject.isVisible())await reject.click();
   row.structure=await page.evaluate(()=>({lang:document.documentElement.lang,title:document.title,h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content,ids:[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!==i)}));
   // Force pending lazy images only for decoding checks, not for performance measurements.
   row.images=await page.evaluate(async()=>{
    const bad=[];
    // Wait for the lazy-to-eager request before decoding. Starting every decode
    // immediately can reject pending image requests in Chromium's long galleries.
    for(const img of [...document.images].filter(img=>img.getAttribute('src')||img.currentSrc)){
     try{
      await new Promise((resolve,reject)=>{
       const finish=error=>{clearTimeout(timer);img.removeEventListener('load',loaded);img.removeEventListener('error',failed);error?reject(error):resolve()};
       const loaded=()=>finish(),failed=()=>finish(new Error('Image load failed'));
       const timer=setTimeout(()=>finish(new Error('Image load timed out')),15000);
       img.addEventListener('load',loaded,{once:true});img.addEventListener('error',failed,{once:true});
       img.loading='eager';if(img.complete)img.naturalWidth?loaded():failed();
      });
      await img.decode();if(!img.naturalWidth)throw new Error('Empty image');
     }catch{bad.push((img.getAttribute('src')||img.currentSrc).slice(0,160))}
    }
    return {total:document.images.length,broken:bad};
   });
   const pageWidths=entry.file==='ag-cad-tools/index.html'?[...widths,364,801]:widths;
   for(const width of pageWidths){report.current={file:entry.file,engine,stage:'layout',width};await page.setViewportSize({width,height:900});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const contentLayout=await checkContentLayout(page);
    if(entry.file==='portfolio/index.html'){
      const archive=page.locator('.archive details.more');
      await archive.evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
      const gutters=await page.locator('.ag-service-link').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect()).map(r=>[r.left,r.right,innerWidth]));
      if(!gutters.length||gutters.some(([l,r,w])=>l<16||r>w-16||r<=l))contentLayout.push({type:'expanded-portfolio-gutter',gutters});
      await archive.evaluateAll(nodes=>nodes.forEach(n=>n.open=false));
    }
    if(contentLayout.length)report.issues.push({file:entry.file,engine,width,type:'content-layout',nodes:contentLayout});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);row.widths.push({width,overflow});if(overflow)report.issues.push({file:entry.file,engine,width,type:'overflow',nodes:await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&getComputedStyle(e).position!=='fixed'}).slice(0,12).map(e=>({tag:e.tagName,id:e.id,class:e.className,rect:e.getBoundingClientRect().toJSON()})))});
    if(entry.file==='ag-cad-tools/index.html'&&width===364){
     // Double the actual label size, even if inherited body sizes are in pixels.
     const labels=page.locator('main .projectnote a,main .extra-downloads a');
     const original=await labels.evaluateAll(links=>links.map(a=>{
      const style=a.getAttribute('style');
      a.style.setProperty('font-size',2*parseFloat(getComputedStyle(a).fontSize)+'px','important');
      return style;
     }));
     try{
      const enlarged=await checkContentLayout(page);
      if(enlarged.length)report.issues.push({file:entry.file,engine,width,type:'double-size-labels',nodes:enlarged});
     }finally{
      await labels.evaluateAll((links,styles)=>links.forEach((a,i)=>styles[i]===null?a.removeAttribute('style'):a.setAttribute('style',styles[i])),original);
     }
    }
    if(engine==='chromium'&&[390,1440].includes(width)){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,`${live?'live':'local'}-${entry.file.replace(/[^a-z0-9]/gi,'-')}-${width}.png`)});if(entry.studio)await page.evaluate(()=>document.querySelectorAll('details.more').forEach(el=>el.open=true));const modifiedSection=entry.file==='index.html'?'#pdf-dwg-revit':entry.file==='preventivo/index.html'?'.direct-quote':entry.file==='ag-cad-tools/index.html'?'.ag-ribbon-showcase':entry.file==='nuvole-di-punti-cad-bim/index.html'?'#dal-rilievo-al-cad-bim':null;if(modifiedSection)await page.locator(modifiedSection).screenshot({path:path.join(out,`${live?'live':'local'}-updated-${entry.file==='index.html'?'pdf-cad':entry.file==='preventivo/index.html'?'preventivo':entry.file==='nuvole-di-punti-cad-bim/index.html'?'pointcloud-guide':'ag-ribbon'}-${width}.png`)});}
    if(engine==='chromium'&&[390,1440].includes(width)){
      if(entry.studio)await page.evaluate(()=>document.querySelectorAll('details.more').forEach(el=>el.open=true));
      const updated=entry.file==='pdf-in-dwg/index.html'?'.di-human':entry.file==='portfolio/index.html'?'.showcase':entry.file==='disegnatore-online/index.html'?'#intelligenza-artificiale':null;
      if(updated)await page.locator(updated).first().screenshot({path:path.join(out,`${live?'live':'local'}-nov30-${entry.file.replace(/[^a-z0-9]/gi,'-')}-${width}.png`)});
      if(await page.locator('.service-summary').count())await page.locator('.service-summary').screenshot({path:path.join(out,`${live?'live':'local'}-brief-${entry.file.replace(/[^a-z0-9]/gi,'-')}-${width}.png`)});
    }
    if(engine==='chromium'&&entry.file==='nuvole-di-punti-cad-bim/index.html'&&[390,1440].includes(width)){const toggle=page.locator('.pc-formats summary');await toggle.click();await page.locator('.pc-formats').screenshot({path:path.join(out,`${live?'live':'local'}-pointcloud-formats-${width}.png`)});await toggle.click();}
    if(engine==='chromium'&&entry.file==='ag-cad-tools/index.html'&&[390,1440].includes(width)){await page.locator('.brandhero').screenshot({path:path.join(out,`${live?'live':'local'}-ag-index-${width}.png`)});}
    if(engine==='chromium'&&entry.file==='ag-cad-tools/index.html'&&[390,1440].includes(width)){for(const [selector,name] of [['#comandi-personali','tool-examples'],['.ag2517-comparison','comparison'],['#docfa-nel-dwg','docfa']])await page.locator(selector).screenshot({path:path.join(out,`${live?'live':'local'}-ag25-${name}-${width}.png`)});}
    if(engine==='chromium'&&entry.file==='disegnatore-online/index.html'&&[390,1440].includes(width)){for(const [selector,name] of [['.project-intro','intro'],['.project-example','example'],['.project-compare','comparison'],['.project-scope','administration'],['#metodo-di-lavoro .wm-intro','method-intro'],['#metodo-di-lavoro .wm-process','method-process'],['#metodo-di-lavoro .wm-quality-grid','method-quality']])await page.locator(selector).screenshot({path:path.join(out,`${live?'live':'local'}-collaboration-${name}-${width}.png`)});}
    if(engine==='chromium'&&entry.studio&&[390,1440].includes(width))await page.evaluate(()=>document.querySelectorAll('details.more').forEach(el=>el.open=false));
   }
   if(engine==='chromium'&&entry.file==='ag-cad-tools/index.html'){
    for(const width of [390,1440]){await page.setViewportSize({width,height:900});await page.locator('.ag-ribbon-showcase').evaluate(e=>e.closest('details').open=true);await page.locator('.ag-ribbon-zoom summary').click();await page.locator('.ag-ribbon-showcase').screenshot({path:path.join(out,`${live?'live':'local'}-ag-ribbon-enlarged-${width}.png`)});await page.locator('.ag-ribbon-zoom summary').click();}
    const imagePage=await ctx.newPage();await imagePage.setViewportSize({width:1916,height:151});await imagePage.goto(base+'/assets/plugins/ag-cad-tools-ribbon-2.5.webp',{waitUntil:'networkidle'});await imagePage.screenshot({path:path.join(out,`${live?'live':'local'}-ag-ribbon-direct-image.png`)});await imagePage.close();
   }
   row.mobileMenu=await checkMobileMenu(page,{extended:['index.html','preventivo/index.html','lezioni-autocad/index.html','disegnatore-online/index.html'].includes(entry.file)});
   await page.setViewportSize({width:320,height:900});
   await page.addScriptTag({path:path.join(root,'node_modules/axe-core/axe.min.js')});
   row.axe=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,html:n.html.slice(0,500)}))})));
   row.keyboard=await page.evaluate(()=>{const e=document.querySelector('.page-return a,.skip,.skip-link,.doc-skip');if(!e)return {skipOrReturn:false};e.focus();return {skipOrReturn:true,focusable:document.activeElement===e}});
   if(await page.locator('[data-consent-open]').count()){await page.locator('[data-consent-open]').first().click();row.cookiePreferences=await reject.isVisible();row.cookieAxe=await page.evaluate(async()=>(await axe.run('.ag-consent',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})));if(row.cookieAxe.length)report.issues.push({file:entry.file,engine,type:'cookie-axe',violations:row.cookieAxe});await reject.click();}
   row.errors=errors;row.googleAfterReject=google.length;
   if(row.axe.length)report.issues.push({file:entry.file,engine,type:'axe',violations:row.axe});
   if(errors.length||row.images.broken.length||row.structure.h1!==1||row.structure.ids.length||google.length)report.issues.push({file:entry.file,engine,type:'structure-assets-consent',errors,images:row.images,structure:row.structure,google});
   report.pages.push(row);console.log('AUDIT',engine,entry.file,'issues',report.issues.filter(x=>x.file===entry.file&&x.engine===engine).length);
   delete report.current;
   await ctx.close();
  }
   if(engine!=='firefox'){
    const touchContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3,reducedMotion:'reduce',serviceWorkers:'block'});
    await touchContext.route('**/*',async route=>{
     if(await mockEdgeTelemetry(route))return;
    const req=route.request(),u=req.url();
     if(/google-analytics\.com|googletagmanager\.com|googleadservices\.com/.test(u))return route.fulfill({status:200,body:''});
     if(!['GET','HEAD','OPTIONS'].includes(req.method())){report.blockedWrites.push({url:u,method:req.method()});return route.abort();}
     if(u.includes('cad-bim-preventivi.andrea-giaqui.workers.dev'))return route.fulfill({json:{ok:true,reviews:[],comments:[],nextCursor:null}});
     return route.continue();
    });
    const touchPage=await touchContext.newPage();await touchPage.goto(base+'/?ag_test=1',{waitUntil:'networkidle'});
    const reject=touchPage.getByRole('button',{name:'Rifiuta facoltativi'});if(await reject.isVisible())await reject.click();
    await touchPage.evaluate(async()=>Promise.all([...document.images].map(async img=>{img.loading='eager';try{await img.decode()}catch{}})));
    const checks=await checkMobileMenu(touchPage,{extended:true,touch:true});
    (report.touchMenus??=[]).push({engine,checks});
    console.log('TOUCH MENU',engine,checks.length,'positions passed');await touchContext.close();
   }
  }finally{await browser.close();}
 }
}
run().catch(e=>{report.fatal=String(e.stack);console.error(e);process.exitCode=1}).finally(()=>{server?.close();fs.writeFileSync(path.join(out,(live?'live':'local')+'-audit.json'),JSON.stringify(report,null,2));console.log('AUDIT COMPLETE',report.pages.length,'pages',report.issues.length,'findings');if(report.issues.length||report.blockedWrites.length)process.exitCode=1;});
