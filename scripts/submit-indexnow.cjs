'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path');
const ORIGIN='https://andreagiaquinto.it',ENDPOINT='https://api.indexnow.org/indexnow';
function safeUrl(value){const u=new URL(value);if(u.origin!==ORIGIN||u.username||u.password||u.search||u.hash||!u.pathname.endsWith('/'))throw Error('Not a public canonical page: '+value);return u.href;}
function selectChanges(current,previous,{bootstrap=false}={}){
 const before=new Map(previous.map(r=>[safeUrl(r.url),r])),now=new Map(current.map(r=>[safeUrl(r.url),r]));
 if(before.size!==previous.length||now.size!==current.length)throw Error('Duplicate canonical URL');
 return [...now.values()].filter(r=>bootstrap||!before.has(r.url)||before.get(r.url).contentHash!==r.contentHash||before.get(r.url).lastmod!==r.lastmod).map(r=>({url:r.url,removed:false}))
  .concat([...before.keys()].filter(u=>!now.has(u)).map(url=>({url,removed:true})));
}
async function response(url,options={},request=fetch){return request(url,{redirect:'manual',signal:AbortSignal.timeout(25000),...options});}
async function submit(changes,config,{request=fetch}={}){
 if(!/^[a-f0-9]{32}$/.test(config.key)||config.keyLocation!==ORIGIN+'/'+config.key+'.txt')throw Error('Invalid public ownership key');
 changes.forEach(c=>safeUrl(c.url));
 if(changes.length===0)return {submitted:0,status:'nothing_changed'};
 const keyResponse=await response(config.keyLocation,{},request);
 if(keyResponse.status!==200||(await keyResponse.text()).trim()!==config.key)throw Error('Public ownership key is not deployed');
 for(const change of changes){
  const res=await response(change.url,{},request);
  if(change.removed){if(![301,308,404,410].includes(res.status))throw Error('Removed URL still serves a page: '+change.url);}
  else{
   if(res.status!==200)throw Error('Page unavailable; no submission: '+change.url+' '+res.status);
   const {JSDOM}=require('jsdom'),dom=new JSDOM(await res.text()),d=dom.window.document;
   const robots=(d.querySelector('meta[name="robots"]')?.content||'')+' '+(res.headers.get('x-robots-tag')||'');
   const canonical=d.querySelector('link[rel="canonical"]')?.href;
   dom.window.close();
   if(/\bnoindex\b/i.test(robots)||canonical!==change.url)throw Error('Page not canonical/indexable: '+change.url);
  }
 }
 const res=await response(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(ORIGIN).host,key:config.key,keyLocation:config.keyLocation,urlList:changes.map(c=>c.url)})},request);
 if(![200,202].includes(res.status))throw Error('IndexNow did not accept the notification: HTTP '+res.status);
 return {submitted:changes.length,httpStatus:res.status,status:res.status===200?'received_not_indexing_confirmation':'received_key_validation_pending'};
}
async function main(){
 const current=JSON.parse(fs.readFileSync('scripts/sitemap-content.json','utf8')),config=JSON.parse(fs.readFileSync('scripts/indexnow-config.json','utf8'));
 let previous=[],bootstrap=false;
 try{previous=JSON.parse(cp.execFileSync('git',['show','HEAD^:scripts/sitemap-content.json'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));}
 catch{throw Error('Previous deployment state unavailable; refusing an unbounded notification');}
 try{cp.execFileSync('git',['cat-file','-e','HEAD^:scripts/indexnow-config.json'],{stdio:'ignore'});}catch{bootstrap=true;}
 const changes=selectChanges(current,previous,{bootstrap});
 const result=process.argv.includes('--submit')?await submit(changes,config):{status:'dry_run',submitted:0};
 const report={...result,bootstrap,urls:changes,meaning:'Receipt is not confirmation of crawling, indexing, ranking or AI citations.'};
 const out=process.env.INDEXNOW_REPORT||'indexnow-report.json';fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report));
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={selectChanges,submit};
