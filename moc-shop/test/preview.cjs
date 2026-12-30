'use strict';
const assert = require('node:assert/strict');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { once } = require('node:events');
const { chromium } = require('playwright');
const createShop = require('../server');

async function run() {
  const file = join(__dirname,'../public/style.css');
  const original = readFileSync(file,'utf8');
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined});
  const server = createShop(':memory:', 'local-test-password', false, true);
  try {
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const page = await browser.newPage();
    await page.route('https://images.unsplash.com/**', route => route.abort());
    const url = 'http://127.0.0.1:' + server.address().port;
    await page.goto(url);
    await page.waitForSelector('.hero');
    await page.waitForFunction(() => typeof currentRevision === 'string', null, {timeout:8000});
    const reloaded = page.waitForNavigation({timeout:8000});
    writeFileSync(file, original + '\nbody { background-color: rgb(1, 2, 3); }\n');
    await reloaded;
    await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === 'rgb(1, 2, 3)');
    assert.equal(page.url(), url + '/');
    console.log('Preview refreshed Chrome after saving CSS');
  } finally {
    writeFileSync(file, original);
    await browser.close();
    if (server.listening) await new Promise(resolve => server.close(resolve));
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
