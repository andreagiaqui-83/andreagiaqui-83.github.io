'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const checkContentLayout=require('./check-content-layout.cjs');

test('layout audit measures closed summaries and open contents without laying out hidden details',async()=>{
 const dom=new JSDOM('<main><details id="group"><summary id="heading">Comandi</summary><p id="closed">Contenuto chiuso</p><details open><summary id="nested">Annidato</summary><p id="deep">Nascosto dal gruppo esterno</p></details></details><p id="visible">Testo fuori margine</p></main>',{runScripts:'outside-only'});
 const {window:w}=dom;w.innerWidth=320;w.getComputedStyle=()=>({visibility:'visible',opacity:'1',overflowX:'visible'});
 const measured=[];w.Element.prototype.getBoundingClientRect=function(){measured.push(this.id);return {left:0,right:340,width:340,height:20};};
 const page={evaluate:fn=>w.eval('('+fn.toString()+')()')};
 const closed=await checkContentLayout(page);
 assert.deepEqual(measured,['heading','visible']);
 assert.equal(closed.length,2,'visible heading and paragraph still report overflow');
 measured.length=0;w.document.querySelector('#group').open=true;
 const opened=await checkContentLayout(page);
 assert.deepEqual(measured,['heading','closed','nested','deep','visible']);
 assert.equal(opened.length,5,'opening the guide section restores all layout checks');
 dom.window.close();
});
