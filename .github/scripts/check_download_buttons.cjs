'use strict';
// On-demand release check. Use a fresh browser without executing the downloaded files.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {basename} = require('node:path');
const {createHash} = require('node:crypto');
const mockTelemetry = require('../../scripts/qa-edge-telemetry.cjs');
const release = require('../../downloads/releases.json').find(r => r.project === 'ag-cad-tools');
const site = 'https://andreagiaquinto.it';

function verify(asset, bytes, signature) {
  assert.equal(bytes.length, asset.bytes, asset.file);
  const digest = createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest, asset.sha256, asset.file);
  if (signature) assert.equal(bytes.subarray(0, 2).toString(), signature);
  else assert.match(bytes.subarray(0, 512).toString(), /<html\b/i);
  console.log('Verified', asset.file, bytes.length, digest);
}

(async () => {
  const browser = await chromium.launch();
  const mismatches = [];
  try {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({viewport:{width, height:900}, reducedMotion:'reduce', serviceWorkers:'block'});
      await context.route('**/*', async route => {
        if (await mockTelemetry(route)) return;
        const request = route.request();
        if (!['GET','HEAD','OPTIONS'].includes(request.method())) return route.abort();
        if (/google-analytics\.com|googletagmanager\.com|googleadservices\.com/.test(request.url()))
          return route.fulfill({status:200, body:''});
        return route.continue();
      });
      const page = await context.newPage();
      await page.goto(site + '/blockhub-cad/?ag_test=1', {waitUntil:'commit'});
      // The public 301 goes to the canonical landing. The static fallback also adds the fragment.
      await page.waitForURL(u => u.origin === site && u.pathname === '/ag-cad-tools/', {waitUntil:'networkidle'});
      const refuse = page.getByRole('button',{name:'Rifiuta facoltativi'});
      if (await refuse.isVisible()) await refuse.click();
      if (new URL(page.url()).hash !== '#blockhub') await page.locator('a[href="#blockhub"]').first().click();
      await page.waitForURL(u => u.hash === '#blockhub');
      await page.locator('#blockhub h2').waitFor();
      console.log('BlockHub redirect and section verified', width);
      const zip = release.assets.find(a => a.file.endsWith('.zip'));
      const offline = release.assets.find(a => a.file.endsWith('.html.download'));
      const web = release.assets.find(a => a.file.endsWith('_Help.html'));
      const button = asset => page.locator('#download a[href="' + asset.file + '"]');
      // Download each large package once per audit.
      for (const asset of [width === 390 ? zip : release, offline]) {
        const [download] = await Promise.all([page.waitForEvent('download',{timeout:90000}), button(asset).click()]);
        assert.equal(download.suggestedFilename(), basename(asset.file).replace(/\.download$/, ''));
        assert.equal(await download.failure(), null);
        const bytes = fs.readFileSync(await download.path());
        verify(asset, bytes, asset === zip ? 'PK' : asset === release ? 'MZ' : null);
        await download.delete();
      }
      const [response] = await Promise.all([page.waitForNavigation({waitUntil:'load'}), button(web).click()]);
      assert.equal(response.status(), 200);
      const body = await response.body();
      const original = fs.readFileSync(web.file.slice(1));
      if (!body.equals(original)) {
        let start = 0;
        while (start < original.length && body[start] === original[start]) ++start;
        const delta = body.length - original.length;
        const inserted = body.subarray(start, start + Math.max(delta, 0)).toString();
        console.log('Navigation delta', {width, bytes:body.length, sha256:createHash('sha256').update(body).digest('hex'),
          start, delta, soleInsertion:delta > 0 && body.subarray(start+delta).equals(original.subarray(start)),
          firstTag:inserted.match(/[A-Za-z]+/)?.[0]?.slice(0,20),
          beacon:inserted.includes('cloudflareinsights.com'), email:inserted.includes('email-decode'),
          scripts:[...inserted.matchAll(/src="(https:\/\/[^/"]+|\/cdn-cgi\/[^?"]+)/g)].map(m=>m[1].slice(0,70))});
        mismatches.push(width);
      } else verify(web, body);
      const fetched = await page.evaluate(async () => {
        const response = await fetch(location.href);
        const data = await response.arrayBuffer();
        return {size:data.byteLength, hash:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), b=>b.toString(16).padStart(2,'0')).join('')};
      });
      console.log('Raw guide', fetched.size, fetched.hash);
      assert.equal(fetched.hash, web.sha256);
      assert.equal(fetched.size, web.bytes);
      await context.close();
    }
    assert.deepEqual(mismatches, [], 'The browser navigation must deliver the original guide');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
