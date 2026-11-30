'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {analyze,updateMetadata}=require('./seo-metadata.cjs');
const url='https://andreagiaquinto.it/example/',file='example/index.html';
const html=`<!doctype html><title>Example</title><link rel="canonical" href="${url}"><script type="application/ld+json">{"@type":"WebPage","url":"${url}","dateModified":"2026-11-01","hasPart":{"@type":"CreativeWork","dateModified":"2025-01-01"}}</script><header>Menu</header><main><h1>Example</h1><p>Verified work</p></main><footer>Contacts</footer>`;
const legacy=[{file,url,lastmod:'2026-11-30',contentHash:analyze(html,url).legacyHash}];
const migrated=()=>updateMetadata(legacy,new Map([[file,html]]));
test('Metadata migration preserves real dates, aligns page date, preserves nested work dates and is idempotent',()=>{
 const r=migrated();assert.equal(r.state[0].lastmod,'2026-11-30');assert.match(r.pages.get(file),/"dateModified":"2026-11-30"/);assert.match(r.pages.get(file),/"dateModified":"2025-01-01"/);
 assert.deepEqual(updateMetadata(r.state,r.pages,{check:true}),r);
 assert.throws(()=>updateMetadata(legacy,new Map([[file,html.replace('Verified work','Different work')]])),/Migrate unchanged/);
});
test('A date-only mismatch fails CI, can be repaired and does not create a new content date',()=>{
 const r=migrated(),pages=new Map([[file,r.pages.get(file).replace('2026-11-30','2026-11-01')]]);
 assert.throws(()=>updateMetadata(r.state,pages,{check:true}),/dateModified/);
 assert.deepEqual(updateMetadata(r.state,pages,{date:'2026-12-01'}),r);
});
test('Substantive content requires an explicit valid date; navigation-only edits preserve it',()=>{
 const r=migrated(),pages=new Map([[file,r.pages.get(file).replace('Verified work','Updated work')]]);
 assert.throws(()=>updateMetadata(r.state,pages),/Content changed/);
 assert.throws(()=>updateMetadata(r.state,pages,{date:'2026-02-30'}),/actual content-change/);
 assert.throws(()=>updateMetadata(r.state,pages,{date:'2026-11-29'}),/backwards/);
 const changed=updateMetadata(r.state,pages,{date:'2026-12-01'});assert.equal(changed.state[0].lastmod,'2026-12-01');assert.match(changed.pages.get(file),/"dateModified":"2026-12-01"/);
 const menu=new Map([[file,r.pages.get(file).replace('<header>Menu','<header>New menu')]]);
 assert.deepEqual(updateMetadata(r.state,menu,{check:true}).state,r.state);
});
