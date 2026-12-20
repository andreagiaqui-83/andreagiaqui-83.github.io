'use strict';
const fs=require('node:fs');
module.exports=function sync(entry,part){
 const html=fs.readFileSync(entry.file,'utf8');
 const name='STUDIO-'+part.toUpperCase();
 const delimiter=new RegExp('<!-- '+name+':START -->[\\s\\S]*?<!-- '+name+':END -->','g');
 if((html.match(delimiter)||[]).length!==1)throw Error('Missing or duplicate '+name+': '+entry.file);
 let partial=fs.readFileSync('partials/studio-'+part+(entry.studio==='en'?'-en':'')+'.html','utf8').trim();
 if(part==='header'){
  const dest=entry.file.startsWith('portfolio/')?'/portfolio/':'/'+entry.file.replace(/index\.html$/,'');
  const current='href="'+dest+'"';
  partial=partial.replace(/<a\b[^>]*>/g,a=>a.includes(current)?a.replace('<a ','<a aria-current="page" '):a);
  if(partial.split('</details>')[0].split('<details')[1]?.includes('aria-current="page"'))partial=partial.replace('class="drop sg-services"','class="drop sg-services active"');
 }
 const updated=html.replace(delimiter,()=>'<'+ '!-- '+name+':START -->'+partial+'<!-- '+name+':END -->');
 if(html!==updated){
  if(process.argv.includes('--check'))throw Error('Out of sync '+name+': '+entry.file);
  fs.writeFileSync(entry.file,updated);
 }
};
