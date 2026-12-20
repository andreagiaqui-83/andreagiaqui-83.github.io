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
 assert.ok(quote.length>=2);assert.ok(quote.every(a=>a.href==='/preventivo/?servizio='+['pdf-dwg','pdf-revit','nuvole','immobili'][slugs.indexOf(slug)]+'#richiesta'));
 if(slug==='pdf-in-dwg')assert.ok(d.querySelector('a[href="/portfolio/scansioni/"]'));
 for(const dest of ['/disegnatore-online/#metodo-di-lavoro','/contatti/','mailto:andrea.giaqui@gmail.com'])assert.ok(d.querySelector(`main a[href="${dest}"]`));
 }
 assert.equal(titles.size,4);
});
test('The AI explanation is accessible in the technical details and linked from the FAQ; remote work has four clear steps',()=>{const d=read('disegnatore-online/index.html'),ai=d.getElementById('intelligenza-artificiale');assert.ok(ai);assert.equal(ai.querySelector('details'),null);assert.match(ai.textContent,/Molti mi chiedono/);assert.match(ai.textContent,/Per cui sicuramente l'IA è un supporto, ma tale resta/);assert.equal(d.querySelectorAll('#collaborazione-da-remoto .remote-steps > li').length,4);assert.match(d.querySelector('#collaborazione-da-remoto').textContent,/confermato per iscritto prima di procedere/);assert.ok(d.querySelector('#faq-metodo-lavoro a[href="#intelligenza-artificiale"]'));for(const a of d.querySelectorAll('.collaboration-index a'))assert.ok(d.querySelector(a.getAttribute('href')));});
test('Services disclosure restores keyboard focus and never strands the mobile menu lock',()=>{const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'outside-only'}),w=dom.window,d=w.document;w.matchMedia=()=>({matches:false,addEventListener(){}});w.eval(fs.readFileSync('assets/site-header.js','utf8'));const b=d.querySelector('.sg-toggle'),services=d.querySelector('.sg-services');b.click();services.open=true;d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(services.open,false);assert.equal(d.activeElement,services.querySelector('summary'));assert.equal(b.getAttribute('aria-expanded'),'true');d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(b.getAttribute('aria-expanded'),'false');assert.ok(!d.documentElement.classList.contains('sg-menu-open'));b.click();services.open=true;services.querySelector('a[href="/pdf-in-dwg/"]').click();assert.equal(services.open,false);assert.ok(!d.documentElement.classList.contains('sg-menu-open'));dom.window.close();});
test('Discovery files follow the canonical site and authoritative plugin release',()=>{cp.execFileSync(process.execPath,['scripts/build-release-metadata.cjs','--check']);cp.execFileSync(process.execPath,['scripts/update-sitemap.cjs','--check']);for(const slug of slugs){assert.ok(fs.readFileSync('sitemap.xml','utf8').includes('/'+slug+'/'));assert.ok(fs.readFileSync('llms.txt','utf8').includes('/'+slug+'/'));}assert.doesNotMatch(fs.readFileSync('llms.txt','utf8'),/recensioni\/|yqarch-italiano\/|downloads\/portfolio/);});
