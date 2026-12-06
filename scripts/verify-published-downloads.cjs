'use strict';
// Verify the same-origin downloads as served to the website's normal browser client.
// No real form submissions, analytics, security-setting changes or executable runs.
const {chromium}=require('playwright');
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const base='https://andreagiaquinto.it';
const releases=JSON.parse(fs.readFileSync('downloads/releases.json','utf8'));
const retiredPortfolioFiles=['/downloads/portfolio/Andrea_Giaquinto_Portfolio.pdf','/downloads/portfolio/Portfolio_Riqualificazione_Energetica.pdf'];
const manifests=releases.map(r=>`/downloads/${r.project}/SHA256_AG_CAD_Tools_${r.version}.txt`);
const manifestFiles=manifests.flatMap(manifest=>{
 const directory=manifest.slice(0,manifest.lastIndexOf('/')+1);
 return fs.readFileSync(manifest.slice(1),'utf8').split(/\r?\n/).filter(line=>line.trim()&&!line.startsWith('#')).map(line=>{
  const entry=/^([a-f0-9]{64})\s+([A-Za-z0-9][A-Za-z0-9._-]*)$/.exec(line);
  assert.ok(entry,manifest+' invalid checksum entry');
  const file=directory+entry[2];
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file.slice(1))).digest('hex'),entry[1],file+' manifest SHA-256');
  return file;
 });
});
const files=[...new Set(['/downloads/releases.json',...releases.map(r=>r.file),...releases.flatMap(r=>(r.assets||[]).map(a=>a.file)),...manifests,...manifestFiles])];
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext();
  await context.route('**/*',route=>{
   const request=route.request();
   if(!['GET','HEAD','OPTIONS'].includes(request.method()))return route.abort();
   if(/google-analytics\.com|googletagmanager\.com|googleadservices\.com/.test(request.url()))return route.fulfill({status:200,body:''});
   return route.continue();
  });
  const page=await context.newPage();
  await page.goto(base+'/ag-cad-tools/?ag_test=1',{waitUntil:'networkidle'});
  for(const file of files)for(const mode of ['default','reload']){
   const actual=await page.evaluate(async ({file,mode})=>{
    const response=await fetch(file+(mode==='reload'?'?verify='+Date.now():''),{cache:mode});
    if(!response.ok)throw new Error(file+': HTTP '+response.status);
    const data=await response.arrayBuffer();
    const hash=await crypto.subtle.digest('SHA-256',data);
    return{bytes:data.byteLength,sha256:Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')};
   },{file,mode});
   const expected=fs.readFileSync(file.slice(1));
   assert.equal(actual.bytes,expected.length,file+' size');
   assert.equal(actual.sha256,crypto.createHash('sha256').update(expected).digest('hex'),file+' SHA-256');
   console.log('PUBLIC FILE VERIFIED',mode,file,actual.bytes,actual.sha256);
  }
  for(const file of retiredPortfolioFiles){
   assert.equal(fs.existsSync(file.slice(1)),false,file+' must not remain in the published source');
   const status=await page.evaluate(async file=>(await fetch(file,{cache:'reload'})).status,file);
   assert.ok([404,410].includes(status),file+' must be unavailable; HTTP '+status);
   console.log('RETIRED PORTFOLIO FILE VERIFIED',file,status);
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
