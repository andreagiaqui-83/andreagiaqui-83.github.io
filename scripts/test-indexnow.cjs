'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {selectChanges,submit}=require('./submit-indexnow.cjs');
const a={url:'https://andreagiaquinto.it/',contentHash:'a',lastmod:'2026-11-30'},b={...a,url:a.url+'pdf-in-dwg/',contentHash:'b'};
const config={key:'a'.repeat(32),keyLocation:'https://andreagiaquinto.it/'+'a'.repeat(32)+'.txt'};
test('IndexNow selects changed canonical pages and removals, never unchanged deployments',()=>{
 assert.deepEqual(selectChanges([a,b],[a,b]),[]);assert.deepEqual(selectChanges([{...a,contentHash:'new'}],[a,b]),[{url:a.url,removed:false},{url:b.url,removed:true}]);
 assert.equal(selectChanges([a,b],[a,b],{bootstrap:true}).length,2);
 for(const url of ['https://example.com/','https://andreagiaquinto.it/?email=private','https://andreagiaquinto.it/#private'])assert.throws(()=>selectChanges([{...a,url}],[]),/canonical/);
});
test('IndexNow verifies the deployed key and page before POST; 202 is pending validation',async()=>{
 const calls=[];const request=async(url,options)=>{calls.push({url,options});if(url===config.keyLocation)return new Response(config.key);if(url===a.url)return new Response('<link rel="canonical" href="'+a.url+'"><main>Public page</main>');return new Response('',{status:202});};
 const result=await submit([{url:a.url,removed:false}],config,{request});assert.equal(result.status,'received_key_validation_pending');assert.deepEqual(JSON.parse(calls[2].options.body).urlList,[a.url]);
 const silent=[];assert.equal((await submit([],config,{request:async()=>silent.push(1)})).submitted,0);assert.equal(silent.length,0);
});
test('Unavailable, noindex or noncanonical pages fail closed without external notifications',async()=>{
 for(const page of [new Response('',{status:403}),new Response('<meta name="robots" content="noindex"><link rel="canonical" href="'+a.url+'">'),new Response('<link rel="canonical" href="https://example.com/">')]){
  let posted=false;await assert.rejects(submit([{url:a.url,removed:false}],config,{request:async(url,options)=>{if(options.method==='POST')posted=true;return url===config.keyLocation?new Response(config.key):page;}}));assert.equal(posted,false);
 }
});
