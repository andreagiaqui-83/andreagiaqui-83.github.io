const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
const script=fs.readFileSync('assets/studio/support.js','utf8');
for(const slug of ['ag-cad-tools','en/ag-cad-tools'])test(slug+': canonical, one H1, synced FAQ, internal paths and direct installer',()=>{
 const d=new JSDOM(fs.readFileSync(slug+'/index.html','utf8')).window.document;assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelector('link[rel=canonical]').href,'https://andreagiaquinto.it/'+slug+'/');
 const graph=JSON.parse(d.querySelector('[type="application/ld+json"]').textContent)['@graph'];const faq=graph.find(x=>x['@type']==='FAQPage');assert.deepEqual([...d.querySelectorAll('#faq details')].map(x=>({q:x.querySelector('summary').textContent,a:x.querySelector('p').textContent})),faq.mainEntity.map(x=>({q:x.name,a:x.acceptedAnswer.text})));
 for(const a of d.querySelectorAll('[href],[src]')){let value=a.getAttribute('href')||a.getAttribute('src');if(value.startsWith('/')){const path=value.split(/[?#]/)[0];assert.ok(fs.existsSync('.'+path+(path.endsWith('/')?'index.html':'')),path);}else if(value.startsWith('#'))assert.ok(d.getElementById(value.slice(1)),value);}
 assert.ok(d.querySelector('a[download][href$=".exe"]'));assert.ok(d.querySelector('[data-consent-open]'));
 assert.equal(d.querySelector('.more,#commenti,#comment-form,script[src*="/plugins/plugins.js"]'),null);
 assert.ok(d.querySelector('#interfaccia img[src$="ribbon-2.5.webp"]'));
 assert.ok(d.querySelector('#faq #compatibilita'));assert.ok(d.querySelector('#faq #assistenza a'));assert.ok(d.querySelector('#faq #suggerimenti a'));
 const actions=d.querySelector('.procopy .proactions');
 assert.equal(actions.children.length,2);
 assert.equal(actions.firstElementChild.dataset.jump,d.querySelector('.agdemo').id);
 assert.ok(actions.querySelector('a.getplugin[download]'));
 assert.ok(d.querySelector('.agdemo a[href="#download"]'));
 assert.equal(d.querySelectorAll('#download a.getplugin + a[href="#sostieni"]').length,1);
});
test('Installer manifest matches the exact source bytes; EXEs retain their PE signatures',()=>{for(const r of JSON.parse(fs.readFileSync('downloads/releases.json'))){const file=fs.readFileSync('.'+r.file);assert.equal(file.length,r.bytes);assert.equal(file.subarray(0,2).toString(),r.file.endsWith('.zip')?'PK':'MZ');assert.equal(crypto.createHash('sha256').update(file).digest('hex'),r.sha256);}});
for(const slug of ['ag-cad-tools','en/ag-cad-tools','contatti'])test(slug+': support is static and copies locally without sending anything',async()=>{
 const dom=new JSDOM(fs.readFileSync(slug+'/index.html','utf8'),{runScripts:'outside-only'}),w=dom.window,d=w.document;
 const sent=[],copied=[];
 w.fetch=(...args)=>{sent.push(args)};
 Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async text=>copied.push(text)}});
 w.eval(script);
 const section=d.querySelector('#sostieni');
 assert.ok(section);assert.equal(section.closest('details'),null);
 assert.equal(section.querySelector('form'),null);
 assert.equal(section.querySelector('.support-open').href,'https://www.paypal.com/it/home');
 for(const b of section.querySelectorAll('[data-copy]')){b.click();await new Promise(resolve=>setImmediate(resolve));assert.ok(b.nextElementSibling.textContent);}
 assert.deepEqual(copied,['andrea.giaqui@gmail.com','3337240544']);assert.deepEqual(sent,[]);
 if(slug==='contatti'){assert.equal(d.querySelector('#faq details, details #faq'),null);assert.equal(d.querySelectorAll('#faq .answer').length,4);}
 w.close();
});
