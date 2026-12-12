// Test the historical API contract in isolation. Never load these fixtures in production.
const fs = require('node:fs');
const fragment = fs.readFileSync('.github/fixtures/quote-legacy.txt','utf8');
const code = fs.readFileSync('.github/fixtures/quote-legacy.js','utf8');
const html = fs.readFileSync('preventivo/index.html','utf8')
  .replace(/<main[\s\S]*?<\/main>/,()=>'<main>'+fragment+'</main>')
  .replace(/<script defer src="\/assets\/direct-quote\.js[^>]+><\/script>/,()=>'<script>window.addEventListener("load",()=>{'+code+'})</script>');
module.exports={html,code};
