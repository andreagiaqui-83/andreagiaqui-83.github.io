const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const doc=new JSDOM(fs.readFileSync('preventivo/index.html','utf8')).window.document;
const js=fs.readFileSync('assets/direct-quote.js','utf8');
test('Public quote offers direct contacts even without JavaScript and never collects files',()=>{
 assert.equal(doc.querySelectorAll('main form,main input[type=file],main textarea').length,0);
 assert.equal(doc.querySelectorAll('.direct-links a').length,3);
 for(const prefix of ['mailto:andrea.giaqui@gmail.com','https://wa.me/393337240544','tel:+393337240544'])assert.ok(doc.querySelector('.direct-links a[href^="'+prefix+'"]'));
 assert.ok(doc.querySelector('#simulazione'));assert.ok(doc.getElementById('richiesta'));
});
test('Quote links use only allowlisted draft subjects, preserving historic routes',()=>{
 for(const [key,term] of Object.entries({'pdf-dwg':'DWG','pdf-revit':'Revit','docfa':'DOCFA',nuvole:'nuvola',immobili:'commerciale','scan-bim':'BIM',render:'render','autocad-2d':'2D','revit-bim':'Revit',autocad2d:'2D',scanbim:'BIM',computo_est:'estimativo',commercial2d:'commerciale',virtual:'staging',private:null})){
  const w=new JSDOM(fs.readFileSync('preventivo/index.html','utf8'),{url:'https://andreagiaquinto.it/preventivo/?servizio='+key+'&email=private#tariffe',runScripts:'outside-only'}).window;
  if(key==='scanbim')w.document.querySelector('[data-cta=quote_email]').href='/cdn-cgi/l/email-protection';
  w.eval(js);const d=w.document;assert.ok(d.getElementById('tariffe').open);
  assert.equal(d.querySelector('.direct-topic').hidden,!term);
  for(const a of d.querySelectorAll('.direct-links a:not([href^="tel:"])')){
   const url=decodeURIComponent(a.href);if(a.dataset.cta==='quote_email')assert.ok(url.startsWith('mailto:andrea.giaqui@gmail.com?'));if(term)assert.ok(url.includes(term),key);assert.ok(!url.includes('private'));
  }
  w.close();
 }
});
test('Only confirmed business quote events remain eligible for measurement',()=>{
 const measurement=fs.readFileSync('assets/measurement.js','utf8');assert.match(measurement,/\['services','preventivo'\]\.includes\(document\.body\.dataset\.pageType\)/);
});
test('Legacy plugin entry routes point to the single page and are excluded from indexing',()=>{for(const [route,anchor] of [['yqarch-italiano','yqarch'],['blockhub-cad','blockhub'],['express-tools-italiano','express-tools']]){const d=new JSDOM(fs.readFileSync(route+'/index.html','utf8')).window.document;assert.match(d.querySelector('meta[http-equiv=refresh]').content,new RegExp('/ag-cad-tools/#'+anchor));assert.equal(d.querySelector('meta[name=robots]').content,'noindex,follow');assert.equal(d.querySelector('link[rel=canonical]').href,'https://andreagiaquinto.it/ag-cad-tools/');}});
