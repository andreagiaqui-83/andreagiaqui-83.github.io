// Dates describe actual content changes, never the build or deployment time.
'use strict';
const fs=require('node:fs');
const {updateMetadata}=require('./seo-metadata.cjs');
const file='scripts/sitemap-content.json',state=JSON.parse(fs.readFileSync(file,'utf8'));
const check=process.argv.includes('--check'),date=process.argv.find(a=>a.startsWith('--date='))?.slice(7);
const result=updateMetadata(state,new Map(state.map(r=>[r.file,fs.readFileSync(r.file,'utf8')])),{check,date});
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+result.state.map(r=>`  <url><loc>${r.url}</loc><lastmod>${r.lastmod}</lastmod></url>`).join('\n')+'\n</urlset>\n';
if(check){if(fs.readFileSync('sitemap.xml','utf8')!==xml)throw Error('Sitemap out of sync');}
else{
 for(const [path,html] of result.pages)if(html!==fs.readFileSync(path,'utf8'))fs.writeFileSync(path,html);
 fs.writeFileSync(file,JSON.stringify(result.state,null,2)+'\n');fs.writeFileSync('sitemap.xml',xml);
}
console.log(`Sitemap and page dates: ${state.length} canonical pages; no build-time dates.`);
