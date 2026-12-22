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
 assert.equal(d.querySelectorAll('.archive .ag-section>.ag-divider').length,4);assert.equal(d.querySelectorAll('.showcase .tile').length,11);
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
   assert.ok(d.querySelector('#download + .product-invite a[href="/disegnatore-online/"]'));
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

test('Pantheon opens from the point cloud service, compares four planes and paginates seven schedules',()=>{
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
  assert.equal(schedule.options.length,7);
  for(const [i,count] of [6,11,12,20,5,12,20].entries()){
   schedule.selectedIndex=i;
   schedule.dispatchEvent(new w.Event('change'));
   const rows=[];
   for(let page=0;page<5;page++){
    rows.push(...Array.from(el('alist').rows,tr=>tr.lastElementChild.textContent));
    if(el('nextrow').disabled)break;
    el('nextrow').click();
   }
   assert.equal(rows.length,count);
   const expected=[46,null,1428,null,99,null,2195][i];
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
