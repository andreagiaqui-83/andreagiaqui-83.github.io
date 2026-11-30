'use strict';
const crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function walk(value,visit){if(Array.isArray(value))value.forEach(v=>walk(v,visit));else if(value&&typeof value==='object'){visit(value);Object.values(value).forEach(v=>walk(v,visit));}}
function isPage(n,url){const types=[].concat(n['@type']||[]);return types.some(t=>['WebPage','CollectionPage','ContactPage','AboutPage'].includes(t))&&(n.url===url||n['@id']===url+'#webpage');}
function analyze(html,url){
 const dom=new JSDOM(html),d=dom.window.document;
 if(!d.querySelector('main')||d.querySelector('link[rel=canonical]')?.href!==url)throw Error('Invalid canonical page: '+url);
 const base=d.querySelector('main').innerHTML+['title','meta[name=description]','link[rel=canonical]'].map(sel=>d.querySelector(sel)?.outerHTML||'').join('');
 const scripts=[...d.querySelectorAll('script[type="application/ld+json"]')];
 const legacyHash=digest(base+scripts.map(n=>n.outerHTML).join(''));
 const normalized=scripts.map(n=>{const data=JSON.parse(n.textContent);walk(data,x=>{if(isPage(x,url))delete x.dateModified;});return JSON.stringify(data);}).join('');
 dom.window.close();return {legacyHash,hash:digest(base+normalized)};
}
function alignDates(html,url,date,check){
 return html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,(all,open,json,close)=>{
  const data=JSON.parse(json);let changed=false;
  walk(data,n=>{if(isPage(n,url)&&Object.hasOwn(n,'dateModified')&&n.dateModified!==date){if(check)throw Error('dateModified differs from sitemap: '+url);n.dateModified=date;changed=true;}});
  return changed?open+JSON.stringify(data)+close:all;
 });
}
function updateMetadata(input,pages,{check=false,date}={}){
 if(date&&!validDate(date))throw Error('Use an actual content-change date: YYYY-MM-DD');
 const state=structuredClone(input),output=new Map();
 for(const row of state){
  if(!validDate(row.lastmod))throw Error('Invalid stored date: '+row.file);
  const html=pages.get(row.file),{legacyHash,hash}=analyze(html,row.url);
  if(row.contentHashVersion!==2){
   // A hash-format migration must not silently accept unrelated content edits.
   if(check||legacyHash!==row.contentHash)throw Error('Migrate unchanged metadata first: '+row.file);
   row.contentHashVersion=2;row.contentHash=hash;
  }else if(row.contentHash!==hash){
   if(check||!date)throw Error('Content changed: '+row.file+'; update with --date=YYYY-MM-DD');
   if(date<row.lastmod)throw Error('Content date cannot move backwards: '+row.file);
   row.contentHash=hash;row.lastmod=date;
  }
  output.set(row.file,alignDates(html,row.url,row.lastmod,check));
 }
 return {state,pages:output};
}
module.exports={analyze,updateMetadata,validDate};
