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
 assert.equal(d.querySelectorAll('.archive .ag-section>.ag-divider').length,4);assert.equal(d.querySelectorAll('.showcase .tile').length,7);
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
