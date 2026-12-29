'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process'),{JSDOM}=require('jsdom');
const slugs=['pdf-in-dwg','pdf-in-revit-bim','nuvole-di-punti-cad-bim','render-planimetrie-commerciali'];
const read=file=>new JSDOM(fs.readFileSync(file,'utf8')).window.document;
test('The landing page uses local responsive artwork, service links and real actions',()=>{
 const d=read('index.html'); assert.ok(d.querySelector('img[fetchpriority=high][srcset]'));
 assert.equal(d.querySelectorAll('.choose a.path').length,3);assert.ok(d.querySelector('.herodark a[href="/preventivo/"]'));
 assert.doesNotMatch(d.body.textContent,/Anteprima offline|simulano il contatto/);
});
test('Each service has distinct metadata, matching visible FAQs and valid contextual destinations',()=>{
 const titles=new Set();
 for(const slug of slugs){const d=read(slug+'/index.html');titles.add(d.title);assert.equal(d.querySelector('link[rel=canonical]').href,'https://andreagiaquinto.it/'+slug+'/');const g=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'];assert.equal(g.find(n=>n['@type']==='Service').provider['@id'],'https://andreagiaquinto.it/#andrea');
 assert.deepEqual(g.find(n=>n['@type']==='FAQPage').mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),[...d.querySelectorAll('#faq details')].map(n=>[n.querySelector('summary').textContent,n.querySelector('p').textContent]));
 const canonical=d.querySelector('link[rel=canonical]').href,crumb=g.find(n=>n['@type']==='BreadcrumbList');
 assert.equal(g.find(n=>n['@type']==='WebPage').breadcrumb['@id'],crumb['@id']);
 assert.deepEqual(crumb.itemListElement.map(n=>[n.position,n.item]),[[1,'https://andreagiaquinto.it/'],[2,canonical]]);
 for(const item of crumb.itemListElement)assert.ok(item.name&&fs.existsSync(new URL(item.item).pathname.slice(1)+'index.html'));
 for(const a of d.querySelectorAll('main a[href^="/"]')){const u=new URL(a.href,'https://andreagiaquinto.it');const file=u.pathname.slice(1)+(u.pathname.endsWith('/')?'index.html':'');assert.ok(fs.existsSync(file),slug+' '+a.href);if(u.hash)assert.ok(read(file).getElementById(u.hash.slice(1)),a.href);assert.ok(!u.search.includes('utm_'),'Internal links must not reset attribution');}
 for(const im of d.querySelectorAll('main img')){const imagePath=new URL(im.getAttribute('src'),'https://andreagiaquinto.it').pathname.slice(1);assert.ok(fs.existsSync(imagePath),slug+' '+imagePath);assert.ok(im.hasAttribute('width')&&im.hasAttribute('height')&&im.alt);}
 const quote=[...d.querySelectorAll('main a[href^="/preventivo/"]')];
 const service=['pdf-dwg','pdf-revit','nuvole','immobili'][slugs.indexOf(slug)];
 const direct=[...d.querySelectorAll('main a[href^="/contatti/?"]')];
 const contact=key=>'/contatti/?argomento=servizi&servizio='+key+'#contact-form';
 const scan=direct.filter(a=>a.dataset.cta==='estimate_scan-bim');
 assert.equal(scan.length,slug==='pdf-in-revit-bim'?1:0);
 if(scan.length){
  assert.ok(scan[0].closest('.ag-job'));
  assert.equal(scan[0].getAttribute('href'),contact('scan-bim'));
 }
 const choices=quote.filter(a=>a.closest('.examplestrip .ag-job'));
 assert.deepEqual(choices.map(a=>a.getAttribute('href')),slug==='nuvole-di-punti-cad-bim'?
  ['/preventivo/?servizio=scan-cad#richiesta','/preventivo/?servizio=scan-bim#richiesta']:[]);
 const standard=quote.filter(a=>!scan.includes(a)&&!choices.includes(a));
 if(['pdf-in-dwg','pdf-in-revit-bim'].includes(slug)){
  const preview=d.querySelector('.svc a.ag-proof');
  assert.equal(preview.getAttribute('href'),slug==='pdf-in-dwg'?'/portfolio/scansioni/':'/portfolio/ifc/');
  assert.equal(preview.querySelectorAll('img[loading=eager]').length,2);
  assert.equal(d.querySelector('.examplestrip a[data-cta^="estimate_"]').getAttribute('href'),contact(service));
  assert.equal(direct.length,4);
  for(const a of direct)assert.equal(a.getAttribute('href'),contact(scan.includes(a)?'scan-bim':service));
  assert.equal(standard.length,1);
  assert.equal(standard[0].textContent.trim(),'Tariffe e contatti diretti');
 }else{
  assert.ok(standard.length>=2);
  if(slug==='render-planimetrie-commerciali'){
   assert.equal(d.querySelectorAll('#galleria-render img').length,11);
   assert.equal(d.querySelector('#galleria-render [data-cta="estimate_render_gallery"]').getAttribute('href'),contact('render'));
  }
 }
 assert.ok(standard.every(a=>a.href==='/preventivo/?servizio='+service+'#richiesta'));
 if(slug==='pdf-in-dwg')assert.ok(d.querySelector('a[href="/portfolio/scansioni/"]'));
 for(const dest of ['/disegnatore-online/#metodo-di-lavoro','/contatti/','mailto:andrea.giaqui@gmail.com'])assert.ok(d.querySelector(`main a[href="${dest}"]`));
 }
 assert.equal(titles.size,4);
});
test('Checks and project terms are in the main content, with four concise collaboration FAQs',()=>{
 const d=read('disegnatore-online/index.html');
 assert.equal(d.querySelector('main details.more'),null);
 assert.equal(d.querySelectorAll('#metodo-di-lavoro .steps li').length,3);
 assert.match(d.querySelector('#metodo-di-lavoro').textContent,/scala di stampa/);
 assert.match(d.querySelector('#compenso-a-progetto').textContent,/revisioni incluse/);
 assert.match(d.querySelector('#collaborazione-da-remoto').textContent,/tavola campione/);
 assert.equal(d.querySelectorAll('#faq details').length,4);
 assert.doesNotMatch(d.documentElement.textContent,/intelligenza artificiale/i);
});
test('The contact profile distinguishes AutoCAD experience and certification from Revit modelling',()=>{
 const profile=read('contatti/index.html').querySelector('.contact');
 assert.match(profile.textContent,/Disegnatore AutoCAD e modellatore Revit/);
 assert.ok(profile.querySelector('a[href="/pdf-in-revit-bim/"]'));
 assert.ok(profile.querySelector('a[href="/pdf-in-dwg/"]'));
 assert.doesNotMatch(profile.textContent,/Revit da oltre 25 anni|certificazione [^.]*Revit/i);
 assert.match(profile.textContent,/AutoCAD da oltre 25 anni/);
 assert.match(profile.textContent,/Autodesk Certified User \(ACU\)/);
});
test('Services disclosure restores keyboard focus and never strands the mobile menu lock',()=>{const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'outside-only'}),w=dom.window,d=w.document;w.matchMedia=()=>({matches:false,addEventListener(){}});w.eval(fs.readFileSync('assets/site-header.js','utf8'));const b=d.querySelector('.sg-toggle'),services=d.querySelector('.sg-services');b.click();services.open=true;d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(services.open,false);assert.equal(d.activeElement,services.querySelector('summary'));assert.equal(b.getAttribute('aria-expanded'),'true');d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(b.getAttribute('aria-expanded'),'false');assert.ok(!d.documentElement.classList.contains('sg-menu-open'));b.click();services.open=true;services.querySelector('a[href="/pdf-in-dwg/"]').click();assert.equal(services.open,false);assert.ok(!d.documentElement.classList.contains('sg-menu-open'));dom.window.close();});
test('Discovery files follow the canonical site and authoritative plugin release',()=>{cp.execFileSync(process.execPath,['scripts/build-release-metadata.cjs','--check']);cp.execFileSync(process.execPath,['scripts/update-sitemap.cjs','--check']);for(const slug of slugs){assert.ok(fs.readFileSync('sitemap.xml','utf8').includes('/'+slug+'/'));assert.ok(fs.readFileSync('llms.txt','utf8').includes('/'+slug+'/'));}assert.doesNotMatch(fs.readFileSync('llms.txt','utf8'),/recensioni\/|yqarch-italiano\/|downloads\/portfolio/);});
