const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
test('Portfolio is online only and publishes presentation images, never source CAD or retired PDFs',()=>{
 const html=fs.readFileSync('portfolio/index.html','utf8');
 const d=new JSDOM(html).window.document;
 assert.equal(d.querySelectorAll('a[href$=".pdf"],a[href$=".dxf"],a[href$=".dwg"],a[href$=".ifc"],a[href$=".zip"]').length,0);
 assert.doesNotMatch(html,/downloads\/portfolio|application\/pdf|Scarica il portfolio/i);
 for(const obsolete of ['casa-prospetti.webp','casa-sezioni.webp'])assert.equal(fs.existsSync('assets/portfolio/'+obsolete),false);
 for(const file of ['Andrea_Giaquinto_Portfolio.pdf','Portfolio_Riqualificazione_Energetica.pdf'])assert.equal(fs.existsSync('downloads/portfolio/'+file),false);
 const drawings=[...d.querySelectorAll('#cad-2d img')];
 assert.equal(drawings.length,9);
 assert.equal(new Set(drawings.map(e=>e.src)).size,9);
 for(const el of [...drawings,...d.querySelectorAll('#sezioni-storiche img')]){
  assert.ok(fs.existsSync(new URL(el.getAttribute('src'),'https://andreagiaquinto.it').pathname.slice(1)),el.src);
  assert.ok(Number(el.getAttribute('width'))>=1500,el.src);
  assert.ok(el.closest('[data-zoom]'),el.src);
 }
 assert.equal(d.querySelectorAll('#sezioni-storiche').length,1);
 assert.equal(d.querySelectorAll('#sezioni-storiche img').length,6);
 assert.equal(d.querySelectorAll('#sezioni-storiche .ag-history-pair').length,2);
 assert.match(d.querySelector('#sezioni-storiche').textContent,/Visualizzazione illustrativa/);
 assert.equal([...d.querySelectorAll('.archive .ag-section')].at(-1).id,'esercitazioni-studenti');
});

test('Portfolio reorganisation preserves the four archive dividers and every existing case image',()=>{
 const d=new JSDOM(fs.readFileSync('portfolio/index.html','utf8')).window.document;
 const hash=require('node:crypto').createHash;
 assert.equal(d.querySelectorAll('.archive .ag-section>.ag-divider').length,4);assert.equal(d.querySelectorAll('.showcase .tile').length,13);
 assert.ok(d.querySelector('.showcase .tile[data-group="nuvole"][href="/portfolio/living-bim-texas/"]'));
 const existing=["base-cad","casa-copertura","casa-piano-primo","casa-piano-terra","casa-prospetto-est","casa-prospetto-nord","casa-prospetto-ovest","casa-prospetto-sud","casa-sezione-a","casa-sezione-b","commerciale-ampio-2d","commerciale-ampio-3d","commerciale-compatto-2d","commerciale-compatto-3d","dwg-editor","dwg-scansione","energia-abaco-serramenti","energia-documento-planimetrico","energia-modello-stato-fatto","energia-modello-stato-progetto","energia-piano-terra-confronto","energia-piano-tipo-confronto","energia-piante-catastali","energia-prospetti-principali","energia-render-stato-fatto","energia-render-stato-progetto","energia-render-stato-progetto","modello-ifc-revit","nuvola-planimetria","nuvola-sezione","render-alternativo","render-esterno","render-sezioni","scansione-annotata","scansione-base","scansione-piante","scansione-prospetti","scansione-sezioni","schizzo-primo","schizzo-terra","stato-comparativo","stato-fatto","stato-progetto","storico-sezione-ab-cad","storico-sezione-ab-fonte","storico-sezione-ab-render","storico-sezione-cd-cad","storico-sezione-cd-fonte","storico-sezione-cd-render","studio-ara-proiezioni","studio-ara-sezione-orizzontale","studio-ara-sezione-verticale","studio-base-pianta","studio-base-profilo","studio-obelisco","studio-pianta","studio-sezione-aperture","studio-solidi-parallelepipedo","studio-solidi-piramide-esagonale","studio-solidi-piramide-obliqua"];
 const current=[...d.querySelectorAll('.ag-case [data-zoom],.ag-exercise [data-zoom]')].map(e=>e.dataset.zoom);
 for(const id of new Set(existing)) assert.equal(current.filter(x=>x===id).length,existing.filter(x=>x===id).length,id);
 for(const c of d.querySelectorAll('.ag-case,.ag-exercise')) assert.ok(c.querySelector('.ag-case-process,.ag-energy-process'),c.id);
});
test('A direct link opens its drawing group without opening unrelated galleries',()=>{
 const dom=new JSDOM(fs.readFileSync('portfolio/index.html','utf8'),{url:'https://andreagiaquinto.it/portfolio/#prospetti-laterali',runScripts:'outside-only',pretendToBeVisual:true});
 dom.window.HTMLElement.prototype.scrollIntoView=function(){};
 dom.window.eval(fs.readFileSync('assets/portfolio/portfolio.js','utf8'));
 const d=dom.window.document;
 assert.equal(d.querySelector('#prospetti-laterali').open,true);
 assert.equal(d.querySelectorAll('details[open]').length,2);assert.ok(d.querySelector('#prospetti-laterali').parentElement.closest('details').open);
 assert.equal(d.querySelector('#prospetti-laterali').querySelectorAll('img').length,2);
 dom.window.close();
});

test('Commercial floor plans show three pairs, with full-size drawings and separate mobile renditions',()=>{
 const d=new JSDOM(fs.readFileSync('portfolio/commerciali/index.html','utf8')).window.document;
 assert.equal(d.querySelectorAll('main .plan-pair').length,3);
 assert.equal(d.querySelectorAll('main a[href$=".pdf"],main object,main iframe').length,0);
 const sources=new Set();
 for(const pair of d.querySelectorAll('main .plan-pair')){
  assert.deepEqual([...pair.querySelectorAll('figcaption')].map(e=>e.textContent),['Stato attuale','Proposta']);
  const views=pair.querySelectorAll('[data-img]');
  assert.equal(views.length,2);
  assert.equal(views[0].dataset.img,views[1].dataset.img);
  for(const view of views){
   const image=view.querySelector('img');
   assert.ok(image.alt.startsWith(view.closest('figure').querySelector('figcaption').textContent));
   for(const path of [image.getAttribute('src'),view.querySelector('source').getAttribute('srcset')]){
    assert.ok(path.startsWith('/assets/portfolio/confronti/'));
    const bytes=fs.readFileSync('.'+path);
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.equal(bytes.toString('ascii',12,16),'VP8 ');
    sources.add(path);
   }
  }
 }
 assert.equal(sources.size,12);
});

test('Every case leads straight to its own quote topic, including 3D floor plans in both drafts',()=>{
 const js=fs.readFileSync('assets/direct-quote.js','utf8');
 const quote=fs.readFileSync('preventivo/index.html','utf8');
 const expected={
  scansioni:['dwg','DWG'], schizzi:['dwg','DWG'], ifc:['revit','Revit'],
  'restituzione-nuvola':['nuvole','nuvola di punti'], 'sezioni-storiche':['sezioni','sezioni architettoniche'],
  riqualificazione:['energia','riqualificazione energetica'], commerciali:['plan3d','planimetria 3D arredata']
 };
 const base='https://andreagiaquinto.it';
 for(const [slug,[key,label]] of Object.entries(expected)){
  const page=new JSDOM(fs.readFileSync('portfolio/'+slug+'/index.html','utf8')).window;
  const d=page.document,main=d.querySelector('.study');
  const links=[...main.querySelectorAll('a[href^="/preventivo/"]')];
  assert.equal(links.length,2,slug);
  assert.ok(main.querySelector('.gallery').compareDocumentPosition(main.querySelector('.story')) & page.Node.DOCUMENT_POSITION_FOLLOWING);
  for(const a of links)assert.equal(a.getAttribute('href'),'/preventivo/?servizio='+key+'#richiesta',slug);
  const win=new JSDOM(quote,{url:base+links[0].getAttribute('href'),runScripts:'outside-only'}).window;
  win.eval(js);
  const panel=win.document.getElementById('richiesta');
  assert.equal(panel.querySelector('#topic').value,key);
  const email=new URL(panel.querySelector('[data-cta=quote_email]').href);
  const wa=new URL(panel.querySelector('[data-cta=quote_whatsapp]').href);
  for(const s of [panel.querySelector('.direct-topic strong').textContent,email.searchParams.get('subject'),email.searchParams.get('body'),wa.searchParams.get('text')]){
    assert.ok(s.includes(label),slug+' '+s);
    if(key==='plan3d')assert.doesNotMatch(s,/2D/);
  }
  win.close();page.close();
 }
});
test('The site uses the AG signature, the mobile wordmark and both localized product logos',()=>{
 for(const page of JSON.parse(fs.readFileSync('scripts/site-pages.json','utf8')).filter(e=>e.kind!=='artifact')){
  const win=new JSDOM(fs.readFileSync(page.file,'utf8')).window,d=win.document;
  for(const selector of ['.sg-brand[href="/"] img','footer a[href="/"] img']){
   const mark=d.querySelector(selector);
   assert.equal(mark?.alt,'Andrea Giaquinto',page.file);
   assert.match(mark.src,/^\/assets\/brand\/andrea-.*\.svg$/);
  }
  assert.equal(d.querySelectorAll('link[rel=apple-touch-icon]').length,1);
  if(page.studio==='it')assert.ok(d.querySelector('.sg-brand source[media][srcset$="andrea-compatto.svg"]'));
  if(page.studio&&page.file.endsWith('ag-cad-tools/index.html')){
   assert.ok(d.querySelector('h1 img[src="/assets/brand/ag-cad-tools.svg"]'));
   const invite=d.querySelector('#download + .product-invite');
   assert.ok(invite,page.file);
   const action=invite.querySelector('a[data-cta="plugin_studio"]');
   assert.equal(action?.getAttribute('href'),page.studio==='it'?'/servizi/':'/disegnatore-online/',page.file);
   if(page.studio==='it'){
    assert.match(action.textContent,/^Scopri i servizi professionali/);
    for(const href of ['/pdf-in-dwg/','/pdf-in-revit-bim/']){
     assert.ok(invite.querySelector('a[href="'+href+'"]'),href);
    }
   }
  }
  win.close();
 }
});
test('DOCFA opens from the CAD filter and services, with two responsive drawings and the correct quote drafts',()=>{
 const win=new JSDOM(fs.readFileSync('portfolio/index.html','utf8'),{url:'https://andreagiaquinto.it/portfolio/#planimetrie-docfa',pretendToBeVisual:true,runScripts:'outside-only'}).window;
 const d=win.document,caseEl=d.querySelector('#planimetrie-docfa');
 win.HTMLElement.prototype.scrollIntoView=function(){};
 win.eval(fs.readFileSync('assets/portfolio/portfolio.js','utf8'));
 assert.equal(caseEl.closest('details').open,true);
 assert.equal(d.querySelectorAll('.archive details.more[open]').length,1);
 assert.ok(d.querySelector('.showcase .tile[data-group="dwg"][href="#planimetrie-docfa"]'));
 const service=new JSDOM(fs.readFileSync('servizi/index.html','utf8')).window;
 assert.ok(service.document.querySelector('a[href="/portfolio/#planimetrie-docfa"]'));
 const files=new Set();
 const drawings=caseEl.querySelectorAll('button[data-img="docfa"]');
 assert.equal(drawings.length,2);
 for(const view of drawings){
  const img=view.querySelector('img');
  assert.ok(img.alt.length>25);
  for(const src of [img.getAttribute('src'),view.querySelector('source').getAttribute('srcset')]){
   assert.match(src,/^\/assets\/portfolio\/docfa\/[a-z0-9-]+\.webp$/);
   const payload=fs.readFileSync('.'+src);
   assert.equal(payload.toString('ascii',8,12),'WEBP');
   assert.equal(payload.toString('ascii',12,16),'VP8L');
   assert.equal(payload.readUInt32LE(16)+20+(payload.readUInt32LE(16)%2),payload.length);
   files.add(src);
  }
 }
 assert.equal(files.size,4);
 assert.equal(fs.readdirSync('assets/portfolio/docfa').filter(f=>!f.endsWith('.webp')).length,0);
 const dest='/preventivo/?servizio=docfa#richiesta';
 assert.equal(caseEl.querySelector('[data-cta=quote_request]').getAttribute('href'),dest);
 assert.equal(service.document.querySelector('#docfa').getAttribute('href'),dest);
 const quote=new JSDOM(fs.readFileSync('preventivo/index.html','utf8'),{url:'https://andreagiaquinto.it'+dest,runScripts:'outside-only'}).window;
 quote.eval(fs.readFileSync('assets/direct-quote.js','utf8'));
 assert.equal(quote.document.querySelector('#topic').value,'docfa');
 for(const [cta,field] of [['quote_email','subject'],['quote_email','body'],['quote_whatsapp','text']]){
  const href=quote.document.querySelector('[data-cta='+cta+']').href;
  assert.match(new URL(href).searchParams.get(field),/planimetria DOCFA/);
 }
 quote.close();service.close();win.close();
});

test('Residential case keeps five public sheets per building, with full-size dimensioned plans',()=>{
 const dom=new JSDOM(fs.readFileSync('portfolio/index.html','utf8'),{url:'https://andreagiaquinto.it/portfolio/',runScripts:'outside-only'});
 const d=dom.window.document;
 const root=d.querySelector('#tre-edifici-residenziali');
 assert.ok(d.querySelector('.showcase .tile[data-group="revit"][href="#tre-edifici-residenziali"]'));
 assert.doesNotMatch(root.innerHTML,/abachi|dettagli|\.dxf|\.pdf|\.zip|\.ifc/i);
 const sheets=[...root.querySelectorAll('.res-open')];
 assert.equal(sheets.length,16);
 const paths=new Set();
 for(const a of sheets){
  const img=a.querySelector('img');
  assert.equal(img.src,a.href);
  if(a.href.endsWith('-piante.webp'))assert.ok(img.width>=4500);
  for(const src of [img.src,a.querySelector('source').srcset]){
   const file=new URL(src,d.URL).pathname.slice(1);
   assert.match(file,/^assets\/portfolio\/residenze\/[a-z0-9-]+\.webp$/);
   const bytes=fs.readFileSync(file);
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
   paths.add(file);
  }
 }
 assert.equal(paths.size,32);
 dom.window.eval(fs.readFileSync('assets/portfolio/residenze.js','utf8'));
 const buildings=[...root.querySelectorAll('[data-building]')];
 const views=[...root.querySelectorAll('[data-view]')];
 assert.deepEqual(views.map(el=>el.textContent),['Modello 3D','Piante','Prospetti','Sezioni','Spaccato 3D']);
 assert.equal(buildings.length,3);
 for(const [index,b] of buildings.entries()){
  b.click();
  for(const v of views){
   v.click();
   const selected=root.querySelectorAll('.res-building:not([hidden]) .res-sheet:not([hidden])');
   assert.equal(selected.length,1);
   assert.equal(selected[0].querySelector('strong').textContent,v.textContent);
   assert.ok(selected[0].querySelector('img').src.includes('/residenze/'+'abc'[index]+'-'));
  }
 }
 dom.window.close();
});

test('Torre di Pisa opens via point clouds and exposes only two aggregated IFC schedules',()=>{
 const dom=new JSDOM(fs.readFileSync('portfolio/index.html','utf8'),{
  url:'https://andreagiaquinto.it/portfolio/#torre-di-pisa',runScripts:'outside-only',pretendToBeVisual:true
 });
 const d=dom.window.document;
 dom.window.HTMLElement.prototype.scrollIntoView=function(){};
 dom.window.eval(fs.readFileSync('assets/portfolio/portfolio.js','utf8'));
 dom.window.eval(fs.readFileSync('assets/portfolio/torre.js','utf8'));
 const item=d.getElementById('torre-di-pisa');
 assert.ok(item.closest('details').open);
 assert.ok(d.querySelector('.showcase .tile[data-group="nuvole"][href="#torre-di-pisa"]'));
 assert.match(fs.readFileSync('nuvole-di-punti-cad-bim/index.html','utf8'),/href="\/portfolio\/#torre-di-pisa"/);
 assert.ok(item.querySelector('a[href="/preventivo/?servizio=nuvole#richiesta"]'));
 assert.equal(item.querySelectorAll('[data-p]').length,9);
 assert.equal(item.querySelectorAll('.tp-four [data-open]').length,4);
 assert.equal(item.querySelectorAll('.tp-drawings [data-open]').length,3);
 for(const img of item.querySelectorAll('img[src]')){
  const src=img.getAttribute('src');
  assert.match(src,/^\/assets\/portfolio\/torre\/[a-z0-9]+-sm\.webp$/);
  for(const path of [src,src.replace('-sm.','.')])assert.ok(fs.existsSync('.'+path),path);
 }
 const schedule=item.querySelector('#tp-schedule'),next=item.querySelector('#tp-nextrow');
 assert.deepEqual([...schedule.options].map(o=>o.text),['A01 · Tipologie','A03 · Abbinamenti materiali']);
 for(const [index,count] of [[0,22],[1,12]]){
  schedule.selectedIndex=index;
  schedule.dispatchEvent(new dom.window.Event('change'));
  const totals=[];
  for(let page=0;page<5;page++){
   totals.push(...Array.from(item.querySelectorAll('#tp-alist tr'),tr=>Number(tr.lastElementChild.textContent)));
   if(next.disabled)break;
   next.click();
  }
  assert.equal(totals.length,count);
  assert.equal(totals.reduce((a,b)=>a+b,0),501);
 }
 dom.window.close();
});

test('Pantheon opens from the point cloud service, compares four planes and paginates six schedules',()=>{
 const dom=new JSDOM(fs.readFileSync('portfolio/index.html','utf8'),{
  url:'https://andreagiaquinto.it/portfolio/#pantheon',runScripts:'outside-only',pretendToBeVisual:true
 });
 try{
  const w=dom.window,d=w.document,item=d.getElementById('pantheon');
  w.HTMLElement.prototype.scrollIntoView=function(){};
  w.eval(fs.readFileSync('assets/portfolio/portfolio.js','utf8'));
  w.eval(fs.readFileSync('assets/portfolio/pantheon.js','utf8'));
  assert.ok(item.closest('details').open);
  assert.ok(d.querySelector('.showcase .tile[data-group="nuvole"][href="#pantheon"]'));
  assert.match(fs.readFileSync('nuvole-di-punti-cad-bim/index.html','utf8'),/href="\/portfolio\/#pantheon"/);
  assert.ok(item.querySelector('a[href="/preventivo/?servizio=nuvole#richiesta"]'));
  const el=id=>d.getElementById('pn-'+id);
  for(const i of [2,3,7,8]){
   item.querySelector('[data-side="'+i+'"]').click();
   for(const [id,key] of [['cloud','n'+i],['line','d'+i]]){
    assert.equal(el(id).dataset.key,key);
    assert.ok(el(id).src.endsWith('/'+key+'-sm.webp'));
   }
  }
  for(const image of item.querySelectorAll('img[src]'))assert.equal(image.getAttribute('loading'),'lazy');
  for(const button of item.querySelectorAll('[data-set]')){
   button.click();
   assert.ok(!item.querySelector('[data-series="'+button.dataset.set+'"]').hidden);
  }
  for(let i=0;i<24;i++){
   assert.ok(el('spin').src.endsWith('/g'+i+'.webp'));
   assert.ok(fs.existsSync('./assets/portfolio/pantheon/g'+i+'.webp'));
   el('gnext').click();
  }
  const images=Array.from(item.querySelectorAll('noscript a'),a=>a.getAttribute('href'));
  assert.equal(new Set(images).size,34);
  for(const src of images){
   assert.match(src,/^\/assets\/portfolio\/pantheon\/[a-z0-9]+\.webp$/);
   assert.ok(fs.existsSync('.'+src)&&fs.existsSync('.'+src.replace('.webp','-sm.webp')));
  }
  const schedule=el('schedule');
  assert.deepEqual([...schedule.options].map(o=>o.text),['Colonne per zona','Ambienti e superfici','Elementi per categoria','Materiali associati','Moduli del pavimento','Parti per materiale']);
  assert.doesNotMatch(fs.readFileSync('assets/portfolio/pantheon.js','utf8'),/["']Varianti["']|Un tipo può includere più varianti/i);
  assert.doesNotMatch(item.innerHTML,/pn-notes|Come leggere le misure|Che cosa cambia tra le sezioni|Quali dati derivano dal rilievo|Tipi e varianti/i);
  assert.equal(item.querySelector('.pn-steps p').textContent,'Una nuvola E57 del Pantheon. Nessun disegno di partenza. Effettuate ricerche online per verificare le dimensioni, le geometrie e i materiali');
  for(const [i,count] of [6,11,12,20,5,20].entries()){
   schedule.selectedIndex=i;
   schedule.dispatchEvent(new w.Event('change'));
   const rows=[];
   for(let page=0;page<5;page++){
    rows.push(...Array.from(el('alist').rows,tr=>tr.lastElementChild.textContent));
    if(el('nextrow').disabled)break;
    el('nextrow').click();
   }
   assert.equal(rows.length,count);
   const expected=[46,null,1428,null,99,2195][i];
   if(expected)assert.equal(rows.reduce((a,n)=>a+Number(n),0),expected);
  }
 }finally{dom.window.close()}
});

test('A direct Pantheon drawing link waits for the first cookie choice before opening the viewer',()=>{
 const dom=new JSDOM(fs.readFileSync('portfolio/index.html','utf8'),{
  url:'https://andreagiaquinto.it/portfolio/#pn-vista-d7',runScripts:'outside-only'
 });
 try{
  const w=dom.window,d=w.document,viewer=d.getElementById('pn-viewer');
  w.HTMLElement.prototype.scrollIntoView=function(){};
  viewer.showModal=function(){this.setAttribute('open','')};
  const consent=d.createElement('dialog');
  consent.setAttribute('open','');
  consent.className='ag-consent';
  d.body.append(consent);
  w.eval(fs.readFileSync('assets/portfolio/pantheon.js','utf8'));
  assert.ok(!viewer.hasAttribute('open'));
  consent.removeAttribute('open');
  d.dispatchEvent(new w.Event('ag:consentclose'));
  assert.ok(viewer.hasAttribute('open'));
  assert.equal(d.getElementById('pn-big').getAttribute('src'),'/assets/portfolio/pantheon/d7.webp');
 }finally{dom.window.close()}
});

// Point counts, including counts for a section, must stay out of both cases.
test('Pantheon and Torre di Pisa omit point counts in the public copy and image labels',()=>{
 const dom=new JSDOM(fs.readFileSync('portfolio/index.html','utf8'));
 try{
  for(const [id,script] of [['pantheon','pantheon'],['torre-di-pisa','torre']]){
   const item=dom.window.document.getElementById(id);
   const fields=[item.textContent, ...Array.from(item.querySelectorAll('[alt],[aria-label],[title]'),el=>
    [el.getAttribute('alt'),el.getAttribute('aria-label'),el.getAttribute('title')].join(' ')),
    fs.readFileSync('assets/portfolio/'+script+'.js','utf8')];
   for(const value of fields){
    assert.doesNotMatch(value,/\d[\d.,\s]*\s+(?:(?:milioni|migliaia)\s+di\s+)?punti\b|(?:numero\s+(?:di|dei)\s+punti|punti\s+(?:confrontati|rilevati|totali))\s*[:=]?\s*\d/iu);
   }
  }
 }finally{dom.window.close()}
});

// Pre-publication review includes every size and composite. Block the old
// annotated copies even if one of them is reintroduced as a mobile image.
test('Reviewed portfolio drawings do not revert to copies with working notes',()=>{
 const {createHash}=require('node:crypto');
 const annotated=new Set([
  '23ec406e0c1ebaacb842756fc80475f3db7875b2fb73e7146375e73924106de1',
  '3607a1072a7288ea255db22d11a8bddd76cdd7288b94dd195dea7221142f80d1',
  '4f29257d72d69a54c333a59df5fb642d034073236af2acd33b55d4a4dae21d6f',
  '3374bff4a39a03c64bf9ddf42c8c3dfea0de243caf8ae3f723394b44c1c911c4',
  'fedea01ae019cdc19507de531e54b99fa9e5c1a1650f6a5c7b0009a067c2a809',
  'ba45a3a06121e2c468fffd9bb15b2787dd6e0ff84a8cb65791955f805aac3908',
  'c6f59aea713c2d95897010a412738599f86810b6b66d6c0e068446dd3d720aee',
  '5344866868fe54b630626df67d3cd1cff5591364fb94dff6e60411c123b28cf6',
  '692c7b6bdab2db48a7a7aa1f5470d0467530bc3d69c00933e8e352aa4131495c',
  '32af8cc252d21a4703fd6fdfa380c7b8f17e38c04b3270afb54ed22310f63264',
  'e6a544c46b01ea9e4d655462ab347c9e170ca562251ea711f26ec28ee870f5ea',
  '9630f739e1e8cbb1e6b885956a622aa386fdff978329f640bf1261a2512e08ce',
  '1ad2aa8144c71fcb59c98016b564a4b6fd61bd850fe84193c17b2d6bbe09b163',
  '35abbd69a5f7f1e7ddbdcbd668f9bc6dffd60554cf4f9472ddb4679b84e99832',
  'a050cb20045e65e53ac24d01a7e27bf69dd77feb262b82fe7cfea1134ccf51c1',
  '94bb829665037a61db63292a8cc7cd74f2ae5d840ca3a59213e0d4318826f6b7',
  '279e6f19515efeef967911022fb7a24882726f19aa514812d2e4219978419ff5',
  '26b178393e4a0944325caf0954e837abc5db00b332959027b9a7bbe2212efb50',
  'c558f32e143d378bebd5597da95956f10e93fbe12e536dd447990269bcf53eab',
  'cf6ceb3ef034112ce462c4f642fcec980021eeb5fa1ad4ad0c90f9e11f1a0383',
  '06ea9faac6a91d3292e38570768e3da81c16025c71480e763a5a0ffc0df3325b',
  '14064843c4e0367fe21ca3979bbb07326bb85dd62c8fd130a747a8e204557c9c',
  '6344aafb3d0d129489566f351bbc69aef4017525488643901d9e762d8d7872b4',
  '3a9dda4c20f3bcf67b90f317d53eeb1438a3c33d79ea78f0273b19d130059ab4',
  'd6f02d9f30471d0c0d7b827b297e1994a95dfbebef7c83d7a0b8e3bcde72ed38',
  'cf41c2f3a0abbd34b453b4b1d8c1618283a6cdb199708716799d884069f5c7f5',
  '08b6a4e18d3b98369869cf4432c024927071b98967f75a730b6b4e08294d9a5d',
  '7b8a73911afbad8fe3c3870f933a3755a641850ea378c1ad0c040d3faefe704d',
  '6a616e47714cb58a6bc1bf04ee4a0c532df55e588750e5f5a639f58bb6327177',
  '34ed67203230d6e11cdbd48f44d1bdfef06ac207e3ee04e30823bd94dd087964',
  'f3a0eea40106594cce215c88e5876e367dbc349463af099ae78b06e3d1a3940c',
  'd851a1ebf0412f6f9dcc2ddaec8f3a9e126202e70806e83ad564e653e77737e0',
  'b97828d8f37e25b21c0d90977559d99570004e3f6cb6526297d9152bb2bb9a68',
  '5cd404a5d8ffce734d0f0335ce0834d34afd3f6e32db08b953542dd129bbfba6',
  '7e6f1b49c4e9fbf609bd806637aa8124e4e70bec4f4c2c9d612349032aa4e695',
  'cae01962aa671ee743ad4f5d0e4db7e0e2e1b4b56c61b9e2c95d712aceaa8daf',
  'f0dea7511d62fc016fa664436c8a9f0562a1d0fd4825a9ae906a618cb5c3ab00',
  'd4716ebf39dcf1a1f2ca54625ac3fdaaad525314b8ebc56ebffb84a12ce2a4ce',
  '59a54222bae20e529d21169fd538d57be56b27827de8f03af9633c72cbce5e28',
  '0076b4e3e3614d023ad9fe42a510379c8b37907680680c707dafd36dee450556',
  'e90451a05e675f8423bb1d79b227cf5210f25428d59bd752b43b18bdbc8b6c73',
  '65f1fd71e0ecbd98c3de1cd9c3b47ae47b7d320c12b8a531d8f8c2f0a3863900',
  'a4796c0118a458b082cf5e08646524f9bd0104701e76ccaec47bd305c1a40712',
  'a510d9a33dea190142673a9235e1c15242bfb270d0d82d94e86f2a5ac7da9352',
  'cef9992546491a278d114a0a8124478b7dffb70c30210c4330ba4f9b1f2ee095',
  '3a840ba20286b5e794cca4f248afa22442724080a5552a983a5fe0fbad128be5',
  'f4bf63636e32d7e707180ca025d5c2a1ea394e43fff01af907bef297833c4a77',
  'fc6197ee737c104f8216f3cffbf0728f24e24ff85fbac90607c85950e26e1aa5',
  '4f4dfeb305596b555857d8f2c81091717e4bb29e253cf66c132de57501574a25',
  '8ef3da7f1a1560375c261e1d1c7880b3c05451654cbdc99d67fdc1e8473d86bd',
  'cbba135cb9c1426036ef6cbe2e005d72b7267cbe78ddd8810ebe0ce6932a0555',
  'f590b50cc6683b5f66d9c9445924f2d6b7afc305bfd7b2224da923974f4132a6',
  '9447f40e4a993be5bf4becccbec4d5f9259b0669ddcb803c3f9d75db91b2d847',
  '4b47e67f198d4a5e64da0f6dcd62567e907a4baeac2629a4f4867f0cbb763e9e',
  'a1b6c3049e47772cec4f8d1d14d3dc389931d9b7f3d2a889fee8ffc8c79aa0f0',
  'd5cbb829580df9aeae56f35eb0ef07da699b1e2b206e3675cb9cc80f539d131f',
  'd045c1a87e48877b5b4426ea652865dd08109b99ee80b87b5778fda41c14e854',
  '597e4c024187f689714aa6822ab32517511cdf703f2541b22933c9c2d78f6616',
  'fe0575a005697e4fddbdc74c006d09a90d2193762fa87a4f30f9788caaa0b8f6',
  'c9f835642bbdab13797674c46960c9596de308b0e37326b46c60e81c80f35c0a',
  '681d5eb5c5f6e52291d439f115ec2e0c1e997097db8eaaa293ba95065b7c669d',
  '8c8f4ff8a1aa4d444ee89ec8bf272d87729d5eee9d32f87e6e9407d75004d823',
  'aef8cf05a1dc3cd545309034523fe23cb7f436e5b71bef76e308b9407d3f9376',
  '916a5d4e266ec44afcdefb1852823ce2e779f4db96b8cce869c9d40304245c65',
  '2b454e275444ef5661c395e76b21d05dc08f6cea730aa682d8c1b66f455951f2',
  'e73da06c627d95aa6fa911fadb84ac37c95cece69bbaad8fa250e34f38bf353e',
  '7e9a5971a014de21331e4c6c79e2cfae9f5ccb45b3d97a0f5f9227ffca84e9b8',
  'ccb420dabfdcd3c69a2a37e02bbc3673087b00c78220e849df4d3059fcf00669',
  '2c5bc4a21275881512b39486093dc841c5318cbe6d298615a66908bb5e3650d3',
  'fa3d3909913ce9afc3ce6f01391ef4dad4d8c72333d8fa07432239dd7b311d0c',
  '3389cae5bbc3d18234f078f0d82cf1fc01e43fae39772f9e780c2bf9f8f9aa34',
  '689865b8f1614838bebaf47e188fd8d1f1dc24324d8ba99ad0cc4b4c55dd6192',
  '2eb634b8b9c484526542b6d9b124c2ef2ba3eab2a1c0a15ccb959381120e55b2',
  'f3adb83d2476d135f062b98ce22fbb4a2a44e1e941d6e87afe0295c6e95eaabf',
  '9ed0e62f2b48706c1c58667270e302510db6620921ad6e8056e9b5164e1e3128',
  '83cd0208a46262d77cf1f9a6493ccc1abcadf259afb7f9f4720bd8c4a37bebba',
  'dd5d7852cd39e70d0b9eab754c8eed078b52bb694ec2e77368952302a7122bd3',
  '07d26bd158b6d13298285c2f752ced341801b8c20edf3f9216f98505176643f4',
 ]);
 // Former sheets carry the point count in the title block, including thumbnails.
 const withCounts=new Set([
  'f8c831a68b5911a56979da9625e603eec22cc6d8eb2745868fd5d367674995ff',
  'e0bc857a878b3023cfea86f38cb2f37b4dcb13bbebc48f7bd5d11e5a38fe7378',
  '6455b0b25c0cabe08a26ac74342d99a817b68954c2f7245aefd2ce1ccd055e09',
  'bd3538864f4e2b47c1e4ff3c6b4fcb55494ac5aa54c0b60b82d7d3d06076aa8a',
  '950b1bd7ca8674442ac408a9a74e3efb9cab484eb2719fb556dc664325baa8da',
  '8384f984738f3265c4882332b24a3558dcfd4ae8b8ae8235baf7512357def533',
  'f7130ceb6f9700ed5e81763185678f754691c7ca7ab09a6440a71f13c12bbbb7',
  '4eac4c4a6be0eef731e2a56fb232b3073df14ddeb7ff5b2d17d2b606559c85a2',
  'f81cbe85228cf00447068e6e298ff6dac6db2bb42687e504b2929a90750cc655',
  'c995232e05ad834dce56775647fe0c70f2f331f5cd8ff29ccf5afc066000914e',
  'f40c08eafec7405bde63c1b3c20a37c03e60ce81f4f3ccf670ac67dc2c61ff0c',
  'cf808df69fda52744f44d3a1b3d93682a5935c16388e71a71df8346d21f7d973',
  '0e23336841fa9e3633bfebe6146ce922a5d4ea2486f03ccfd782a2acfe50626e',
  'c8318ea941a37966e443c78660fe019e2f4cd2ef426674d25b14bec0d3b50360',
  '5cb9e278b6d3d23dc6139d11d0325bb01a084c69103173f7a09e1a60b7fd6aa3',
  '4bcc1fc335f8a4573e5e2c9efb5262f1fa25931c1022bb7917d4f61b6afdd503',
  'bb6978ce5c8b8ec9fc0e866a94d8c0fc64a3812d0c6ad1264558b6304654ac88',
  'e0894ba12d8a629631714e3d242e4bd21bacc73cf76a286ba657fe00bb2f5d80',
  '738a464e32b99d1d404acccd77742f937202e40ebcdff71d8ec61db585ba3a81',
  'e67b981b3c55fa93217f42288b34eef5b64ce94b16a90fdf0223f8d14eb9ca0e',
  'f3b85d85dad6a24182ba4c33e000242488ee1953f4ba88291cba25d53a157eee',
  '9056f4282ae58efb39df279e77d880b106d83409a02d599f40cd5cf5530f651b',
  'cde60dd928cd9c18ebd0f169e60959cdaebc0851bb23af19a18f5a3e7ed35300',
  '94795520ce0f6b06868998f72bf008d2e6be58dc223da9f8772acef230642e90',
 ]);
 for(const root of ['assets/portfolio','assets/studio/mobile']){
  for(const name of fs.readdirSync(root,{recursive:true})){
   if(!/\.(?:webp|png|jpe?g|avif|svg)$/i.test(name))continue;
   const file=root+'/'+name;
   const digest=createHash('sha256').update(fs.readFileSync(file)).digest('hex');
   assert.ok(!withCounts.has(digest),'Ripristinata una copia con il conteggio dei punti in '+file);
   assert.ok(!annotated.has(digest),'Ripristinata una copia con note al disegno in '+file);
  }
 }
});

test('Ottobrunn publishes exterior views only and locates each opening on its schedule',()=>{
 const dom=new JSDOM(fs.readFileSync('portfolio/index.html','utf8'),{url:'https://andreagiaquinto.it/portfolio/#campus-germania',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document,root=d.querySelector('#campus-germania'),get=k=>d.getElementById('otn-'+k);
 w.HTMLElement.prototype.scrollIntoView=function(){};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.onclose()};
 for(const name of ['portfolio','campus'])w.eval(fs.readFileSync('assets/portfolio/'+name+'.js','utf8'));
 assert.ok(root.closest('details').open);
 assert.match(root.textContent,/solo l’esterno/);
 const kept=['d7','d8','d10','d11','d6','iso','retro','tetto','corte','b7','b8','b10','b11','b6','b13','b14','b15','b16','b17'];
 assert.deepEqual([...root.querySelectorAll('.otn-card')].map(e=>e.dataset.open),kept);
 const views=[...kept,'render','m1','m2','m3','m4','m5','m6','n7','n10','n6','n8','c7','c10','c6','c8'];
 const paths=[...views.flatMap(k=>[k,k+'-sm']),...Array.from({length:24},(_,i)=>'g'+i),'copertina','copertina-sm'];
 assert.deepEqual(fs.readdirSync('assets/portfolio/campus').sort(),paths.map(k=>k+'.webp').sort());
 for(const e of root.querySelectorAll('[data-sel],[data-side],[data-set]'))e.click();
 for(let i=0;i<get('schedule').options.length;i++){
  get('schedule').selectedIndex=i;get('schedule').onchange();
  assert.doesNotMatch(root.textContent,/\b(piano|piani|sezion[ei]|spaccato|intern[io])\b/i);
  assert.ok(get('alist').rows.length>0);
 }
 assert.equal(get('ap').options.length,205);
 for(let i=1;i<=205;i++){
  const code='AP'+String(i).padStart(3,'0');
  get('ap').value=code;get('ap').onchange();get('locate').click();
  assert.equal(get('big').dataset.key,i<=105?'b16':'b17');
  assert.ok(get('vtitle').textContent.startsWith(code));
  get('closebtn').click();
 }
 w.close()
});
