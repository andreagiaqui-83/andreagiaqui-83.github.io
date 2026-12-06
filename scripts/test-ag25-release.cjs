'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{JSDOM}=require('jsdom');
test('Every approved release artifact retains its exact author-provided bytes',()=>{
 const release=JSON.parse(fs.readFileSync('downloads/releases.json'))[0];
 for(const a of [release,...release.assets]){const data=fs.readFileSync('.'+a.file);assert.equal(data.length,a.bytes,a.file);assert.equal(crypto.createHash('sha256').update(data).digest('hex'),a.sha256,a.file);}
 const g=new JSDOM(fs.readFileSync('downloads/ag-cad-tools/Guida_AG_CAD_Tools_2.5.html.download','utf8')).window.document;
 assert.equal(g.querySelectorAll('article.ag-entry').length,133);
 assert.equal(g.querySelectorAll('#supporto .grid>.card').length,4);
 assert.deepEqual(fs.readFileSync('downloads/ag-cad-tools/AG_CAD_Tools_Help.html'),fs.readFileSync('downloads/ag-cad-tools/Guida_AG_CAD_Tools_2.5.html.download'));
 assert.equal(g.querySelector('.sg-header'),null,'The offline original must not be rewritten by site generators');
});
test('Web guide opens grouped command anchors and searches activity descriptions',()=>{
 const dom=new JSDOM(fs.readFileSync('downloads/ag-cad-tools/AG_CAD_Tools_Help.html','utf8'),{url:'https://andreagiaquinto.it/downloads/ag-cad-tools/AG_CAD_Tools_Help.html#AG_MURO_STRATIGRAFICO',runScripts:'outside-only'}),w=dom.window,d=w.document;
 w.HTMLElement.prototype.scrollIntoView=()=>{};for(const s of d.scripts)if(!s.src)w.eval(s.textContent);
 const muro=d.getElementById('AG_MURO_STRATIGRAFICO');for(let p=muro;p;p=p.parentElement)if(p.tagName==='DETAILS')assert.ok(p.open);
 assert.match(muro.textContent,/1–128/);assert.match(muro.textContent,/layer corrente/);
 const overview=d.getElementById('AG_MURI_CREA').textContent;
 assert.match(overview,/da 1 a 128 strati/);assert.match(overview,/layer corrente/);
 for(const [query,command] of [['AG_ABACO_PLANIMETRIA','AG_LOCALI_SUPERFICI'],['margini interni','AG_LOCALI_SUPERFICI'],['mensola orizzontale','AG_CONTROLLA_DISEGNO'],['AG_CONTORNI_VANI','AG_AREA_VANO'],['Sheets and areas','AG_BARRE'],['angolo inferiore sinistro del riquadro','AG_DOCFA'],['DWG disordinato','AG_APPIATTISCI']]){
  for(const detail of d.querySelectorAll('details'))detail.open=false;
  d.getElementById('ag-find').value=query;d.getElementById('ag-find').dispatchEvent(new w.Event('input'));
  const found=[...d.querySelectorAll('#ag-results a')].find(a=>d.getElementById(a.hash.slice(1))?.closest('.ag-entry')?.id===command);
  assert.ok(found,query);found.click();
  for(let p=d.getElementById(found.hash.slice(1));p;p=p.parentElement)if(p.tagName==='DETAILS')assert.ok(p.open,query);
 }
 d.getElementById('ag-find').value='DWG disordinato';d.getElementById('ag-find').dispatchEvent(new w.Event('input'));
 const result=d.querySelector('#ag-results a');assert.match(result.textContent,/Appiattisci Z=0/);assert.equal(d.getElementById(result.hash.slice(1)).closest('.ag-entry').id,'AG_APPIATTISCI');result.click();
 for(let p=d.getElementById(result.hash.slice(1));p;p=p.parentElement)if(p.tagName==='DETAILS')assert.ok(p.open);
 dom.window.close();
});
