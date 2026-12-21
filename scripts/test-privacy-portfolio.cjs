const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const key = 'ag_cookie_preferences';
const config = read('assets/measurement-config.js');
const code = read('assets/measurement.js');

function page(t, route, saved) {
  const {window:w} = new JSDOM(read(route+'index.html'), {
    url:'https://andreagiaquinto.it/'+route, runScripts:'outside-only'
  });
  t.after(() => w.close());
  w.HTMLDialogElement.prototype.showModal = function(){ this.open=true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open=false; };
  if(saved) w.localStorage.setItem(key, saved);
  w.eval(config);
  w.eval(code);
  const el=sel=>w.document.querySelector(sel);
  return {w, el, hasTag:()=>Boolean(el('script[data-ag-measurement]'))};
}

test('Informativa accessibile senza consenso e senza caricamenti Google', t=>{
  const {w,el,hasTag}=page(t,'privacy/');
  assert.equal(el('.ag-consent').open,false);
  assert.equal(hasTag(),false);
  assert.equal(w.localStorage.getItem(key),null);
  const links=w.document.querySelectorAll('#privacy .notice-index a');
  assert.equal(links.length,7);
  for(const a of links) assert.ok(el(a.hash));
  el('#privacy [data-consent-open]').click();
  assert.ok(el('.ag-consent').open);
  assert.equal(el('#ag-analytics').checked,false);
  assert.equal(el('#ag-marketing').checked,false);
  el('[data-choice="reject"]').click();
  assert.equal(hasTag(),false);
  assert.equal(page(t,'',w.localStorage.getItem(key)).el('.ag-consent').open,false);
});

test('Le preferenze riguardano il sito, le conversioni pubblicitarie solo Home e Preventivo', t=>{
  const {w,el,hasTag}=page(t,'privacy/');
  el('footer [data-consent-open]').click();
  el('#ag-analytics').click();
  el('#ag-marketing').click();
  assert.equal(el('#ag-marketing').checked,true);
  el('#ag-analytics').click();
  assert.equal(el('#ag-marketing').checked,false);
  assert.equal(hasTag(),false);
  el('[data-choice="all"]').click();
  const saved=w.localStorage.getItem(key);
  assert.equal(JSON.parse(saved).marketing,true);
  assert.equal(hasTag(),true);
  assert.equal(w.AGTracking.getConsent().marketing,false);
  for(const route of ['', 'preventivo/', 'privacy/', 'portfolio/']){
    const next=page(t,route,saved);
    assert.equal(next.w.AGTracking.getConsent().marketing, ['', 'preventivo/'].includes(route),route);
    assert.equal(next.w.AGTracking.getConsent().analytics,true);
    if(route==='privacy/'){
      next.el('footer [data-consent-open]').click();
      assert.equal(next.el('#ag-marketing').checked,true);
    }
  }
});

test('La scadenza interrompe la misurazione anche se non sono ancora passati sei mesi', t=>{
  const start=Date.UTC(2026,2,1);
  t.mock.method(Date,'now',()=>start+181*86400000);
  const saved=JSON.stringify({analytics:true,marketing:true,version:2,updated:start,expires:start+180*86400000});
  const dom=new JSDOM('<body data-page-type="services"></body>',{url:'https://andreagiaquinto.it/',runScripts:'outside-only'});
  const w=dom.window;
  t.after(()=>w.close());
  w.Date.now=Date.now;
  w.localStorage.setItem(key,saved);
  w.eval(config);
  w.eval(code);
  assert.equal(w.AGTracking.getConsent().analytics,false);
  assert.equal(w.document.querySelector('dialog').open,false);
  assert.equal(w.document.querySelector('script[data-ag-measurement]'),null);
});

test('Lavori distingue le planimetrie catastali dagli elaborati realizzati', t=>{
  const {el,w}=page(t,'portfolio/');
  const title=[...w.document.querySelectorAll('h4')].find(h=>h.textContent==='Disegni di partenza');
  assert.match(title.nextElementSibling.textContent,/tutti e tre gli edifici.*solo le planimetrie catastali\.$/i);
  assert.doesNotMatch(title.nextElementSibling.textContent,/dwg|dxf/i);
  assert.match(el('.works-note').textContent,/committenti.*adattare.*riproduzione.*altri siti/is);
});
