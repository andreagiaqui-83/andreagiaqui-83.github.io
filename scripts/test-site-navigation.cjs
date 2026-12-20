// Publishing contract for current and future public HTML pages.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),{JSDOM}=require('jsdom');
const entries=JSON.parse(fs.readFileSync('scripts/site-pages.json','utf8'));
const docs=new Map(entries.map(e=>[e.file,new JSDOM(fs.readFileSync(e.file,'utf8')).window.document]));
function scan(dir='.') {return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const p=path.join(dir,e.name);if(e.isDirectory())return ['node_modules','.git','.github','docs','partials'].includes(e.name)?[]:scan(p);return e.name.endsWith('.html')&&!/^google[a-f0-9]+\.html$/.test(e.name)?[p.replace(/^\.\//,'')]:[];});}
test('Every HTML page is registered and uses one complete static navigation without redundant return buttons',()=>{
 assert.deepEqual([...entries.map(e=>e.file)].sort(),scan().sort());assert.equal(new Set(entries.map(e=>e.file)).size,entries.length);
 const expected=['Panoramica dei servizi','Da PDF e immagini a DWG','Da PDF e immagini a Revit/BIM','Nuvole di punti in CAD e BIM','Render e planimetrie commerciali','Preventivo online','Disegnatore online','Lezioni AutoCAD','Plugin AG CAD Tools','Portfolio','Contatti'];
 for(const e of entries){if(e.kind==='artifact')continue;const d=docs.get(e.file);assert.equal(d.querySelectorAll('h1').length,1,e.file);const ids=[...d.querySelectorAll('[id]')].map(n=>n.id);assert.equal(ids.length,new Set(ids).size,e.file+' duplicate IDs');
 assert.equal(d.querySelectorAll('.sg-header').length,1,e.file);if(e.studio){
 const links=[...d.querySelectorAll('.sg-nav a,.sg-header .topquote')];
 assert.deepEqual(links.map(a=>a.getAttribute('href')),['/pdf-in-dwg/','/pdf-in-revit-bim/','/nuvole-di-punti-cad-bim/','/render-planimetrie-commerciali/','/servizi/','/portfolio/','/disegnatore-online/','/lezioni-autocad/',e.studio==='en'?'/en/ag-cad-tools/':'/ag-cad-tools/','/contatti/','/preventivo/'],e.file);
 assert.ok(links.every(a=>a.textContent.trim()));
 }else assert.deepEqual([...d.querySelectorAll('.sg-nav a')].map(a=>a.textContent.trim()),expected,e.file);
 assert.equal(d.querySelectorAll('.page-return,.page-back-button,.breadcrumb,[data-home-link],.guide-back').length,0,e.file);
 for(const a of d.querySelectorAll('.sg-nav a')){let dest=a.getAttribute('href').slice(1);if(!dest||dest.endsWith('/'))dest+='index.html';assert.ok(fs.existsSync(dest),e.file+' navigation destination');}
 }
});
test('Shared footer, clean captions and working cookie controls remain synchronized',()=>{
 const canonical=new JSDOM(fs.readFileSync('partials/site-footer.html','utf8')).window.document.querySelector('footer').outerHTML;
 for(const [file,d] of docs){if(entries.find(e=>e.file===file).kind==='artifact')continue;assert.equal(d.querySelectorAll('footer').length,1,file);const studio=entries.find(e=>e.file===file).studio;
 if(studio){
  const expected=fs.readFileSync('partials/studio-footer'+(studio==='en'?'-en':'')+'.html','utf8');
  assert.equal(d.querySelector('footer').outerHTML,new JSDOM(expected).window.document.querySelector('footer').outerHTML,file);
  assert.ok(d.querySelector('footer [data-consent-open]'));assert.ok(d.querySelector('footer a[href*="linkedin"]'));
 }else{assert.equal(d.querySelector('footer').outerHTML,canonical,file);
 assert.equal(d.querySelector('footer a[href*="linkedin"]'),null);assert.equal(d.querySelectorAll('footer .sf-nav a').length,7);}
 assert.ok(d.querySelector('script[src*="assets/measurement.js"]'),file+' cookie controls');
 for(const el of d.querySelectorAll('figcaption,.visual-note')){
  // Andrea explicitly requests illustrative-render labels for this published case.
  const energyCase=file.startsWith('portfolio/')||file==='render-planimetrie-commerciali/index.html'||file==='portfolio/index.html'&&el.closest('#riqualificazione-energetica,#sezioni-storiche,#scala-ventaglio-render');
  assert.doesNotMatch(el.textContent,energyCase?/intelligenza artificiale|creat[aoe].*\bIA\b/i:/illustrativ|intelligenza artificiale|creat[aoe].*\bIA\b/i,file);
 }
 }
 cp.execFileSync(process.execPath,['scripts/sync-site-header.cjs','--check']);cp.execFileSync(process.execPath,['scripts/sync-page-navigation.cjs','--check']);cp.execFileSync(process.execPath,['scripts/sync-site-footer.cjs','--check']);
});
test('Plugin installer remains byte-identical to the selected release source',()=>{
 const expected={'downloads/ag-cad-tools/AG_CAD_Tools_2.5_Setup.exe':'93df6f7d89108cf7703f11d760c519e960f127e065cc5bfd8cb52f6ce93d1448','downloads/ag-cad-tools/AG_CAD_Tools_2.5_Windows_x64.zip':'c91d30837a0378eb041d35406c3346ef72d5b776cebc2a3c764f771dba1b9109'};
 for(const [file,hash] of Object.entries(expected))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,file);
 const packages=fs.readdirSync('downloads',{recursive:true}).filter(name=>/\.(exe|zip)$/i.test(name)).map(name=>'downloads/'+name).sort();
 assert.deepEqual(packages,Object.keys(expected).sort(),'Only the selected release installer may be present');
});
test('Home directs readers to focused services without duplicating rates or FAQs',()=>{
 const d=docs.get('index.html');
 assert.equal(d.querySelector('main details.more,main #tariffe,main #faq,main input[type=file],#quoteForm'),null);
 assert.ok(d.querySelector('#servizi a[href="/servizi/"]'));assert.ok(d.querySelector('#servizi a[href="/nuvole-di-punti-cad-bim/"]'));
 assert.ok(d.querySelector('link[href*="assets/studio/studio.css"]'));assert.ok(d.querySelector('script[src*="site-header.js"]'));
 const graph=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
 assert.equal(graph.some(x=>x['@type']==='FAQPage'),false);
 const services=docs.get('servizi/index.html');
 assert.ok(services.querySelector('#docfa[href*="servizio=docfa"]'));
 assert.match(services.getElementById('software-e-formati').textContent,/DWG.*DXF.*IFC.*PDF/);
 const render=docs.get('render-planimetrie-commerciali/index.html');
 assert.match(render.getElementById('interior-design').textContent,/virtual staging/i);
 assert.ok(render.querySelector('a[href*="servizio=immobili"]'));
 for(const slug of ['nuvole-di-punti-cad-bim','pdf-in-dwg'])assert.equal(docs.get(slug+'/index.html').querySelector('main .more'),null);
 assert.match(docs.get('nuvole-di-punti-cad-bim/index.html').getElementById('materiale-utile').textContent,/foto interne ed esterne.*planimetrie/);
 const quote=docs.get('preventivo/index.html');
 assert.equal(quote.querySelectorAll('details.quote-panel').length,2);
 assert.equal(quote.querySelectorAll('.quote-price-card .quote-price-link').length,4);
 assert.match(quote.querySelector('.price-example').textContent,/40 €.*60 €/);
 assert.equal(quote.querySelectorAll('#faq h3').length,2);
});

test('Homepage usa un solo header globale e separa gli strumenti AutoCAD dal portfolio',()=>{
 const d=docs.get('index.html');
 assert.equal(d.querySelectorAll('.sg-header').length,1);
 assert.equal(d.querySelector('.topbar'),null,'legacy topbar homepage');
 assert.equal(d.querySelector('.site-header'),null,'legacy site-header homepage');
 for(const slug of ['lezioni-autocad','ag-cad-tools','en/ag-cad-tools'])assert.ok(d.querySelector('#servizi a[href="/'+slug+'/"]'));
});
test('Mobile menu opens and closes using Escape, links and outside interaction',()=>{
 const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'outside-only'}),w=dom.window,d=w.document;w.matchMedia=()=>({matches:false,addEventListener(){}});w.eval(fs.readFileSync('assets/site-header.js','utf8'));
 const toggle=d.querySelector('.sg-toggle'),nav=d.querySelector('.sg-nav');
 for(const action of [()=>d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true})),()=>nav.querySelector('a').dispatchEvent(new w.MouseEvent('click',{bubbles:true})),()=>d.querySelector('main').click()]){toggle.click();assert.equal(toggle.getAttribute('aria-expanded'),'true');assert.ok(d.documentElement.classList.contains('sg-menu-open'));action();assert.equal(toggle.getAttribute('aria-expanded'),'false');assert.ok(!d.documentElement.classList.contains('sg-menu-open'));}
 assert.match(fs.readFileSync('assets/site-header.css','utf8'),/overflow-y:auto/);dom.window.close();
});
test('Only Locate Varesino is linked on studio pages, including structured data',()=>{
 for(const [file,d] of docs){
  if(!entries.find(e=>e.file===file).studio)continue;
  const maps=[...d.querySelectorAll('a[href*="share.google"]')];
  assert.ok(maps.length&&maps.every(a=>a.href==='https://share.google/w1R3HKoVL3Cqr5KmB'),file);
  assert.doesNotMatch(d.documentElement.outerHTML,/jGcqtu9IW1WccgA6V/);
 }
});
test('Home and Come lavoro share the six read-only first-name reviews',()=>{
 const first=docs.get('index.html').getElementById('recensioni');
 for(const file of ['index.html','disegnatore-online/index.html']){
  const d=docs.get(file),section=d.getElementById('recensioni');
  assert.equal(section.outerHTML,first.outerHTML);
  assert.equal(section.querySelectorAll('.review-by b').length,6);
  for(const name of section.querySelectorAll('.review-by b'))assert.match(name.textContent,/^[A-Za-zÀ-ÿ]+$/);
  assert.equal(d.querySelector('#reviewForm,[data-review-copy],#lascia-recensione'),null);
 }
});
test('English product page points to the same current release and both alternate languages',()=>{
 for(const file of ['ag-cad-tools/index.html','en/ag-cad-tools/index.html']){
  const d=docs.get(file);
  for(const lang of ['it','en','x-default'])assert.ok(d.querySelector('link[rel=alternate][hreflang="'+lang+'"]'));
  const installers=[...d.querySelectorAll('a[download][href$=".exe"]')];assert.equal(installers.length,2);
  assert.ok(installers.every(a=>a.getAttribute('href')===JSON.parse(fs.readFileSync('downloads/releases.json'))[0].file));
 }
});
