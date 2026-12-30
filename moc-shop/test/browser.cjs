'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const createShop = require('../server');

async function checkBrowser() {
  const password = randomUUID();
  const server = createShop(':memory:', password);
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const url = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || undefined});
    for (const width of [1440,390]) {
      const page = await browser.newPage({viewport:{width,height:900}});
      page.setDefaultTimeout(6000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('https://images.unsplash.com/**', route => route.abort());
      const layout = async () => assert.ok(await page.evaluate(() =>
        document.documentElement.scrollWidth <= innerWidth), 'Tràn ngang ở '+width+'px '+page.url());
      await page.goto(url);
      await page.waitForSelector('.hero');
      if (process.env.CHECK_PHOTOS === '1') {
        const count = await page.evaluate(async () => {
          const {photos} = await (await fetch('/api/store')).json();
          await Promise.all(photos.map(async url => {
            const img = new Image();
            img.src = url;
            await img.decode();
            if (img.naturalWidth < 100) throw new Error('Ảnh quá nhỏ '+url);
          }));
          return photos.length;
        });
        assert.equal(count, 11);
        await page.click('nav [href="#shop"]');
        await page.waitForSelector('#results .card');
        assert.equal(await page.locator('#results .card img[src^="/demo/"]').count(), 8);
        await page.click('.brand');
        await page.waitForSelector('.hero img[src^="/demo/"]');
        console.log('JPEG offline',count);
      }
      await layout();
      await page.click('[data-slide="1"]');
      await page.getByText('Góc nhỏ,',{exact:false}).first().waitFor();
      await page.click('#search');
      await page.fill('[name=q]','ghe tua');
      assert.equal(await page.locator('.card').count(),1);
      await layout();
      await page.click('.card a');
      await page.click('.detail [data-add]');
      await page.click('.actions a');
      await page.click('[data-add]');
      assert.equal(await page.textContent('#count'),'2');
      await page.reload();
      await page.waitForSelector('.entry');
      assert.equal(await page.textContent('#count'),'2');
      await page.click('[data-minus]');
      await page.click('[data-remove]');
      await page.waitForSelector('.empty');
      await page.click('.empty a');
      await page.click('.card [data-add="1"]');
      await page.click('.actions a');
      await page.click('[href="#checkout"]');
      await page.fill('[name=name]','Khách kiểm thử');
      await page.fill('[name=phone]','0901234567');
      await page.fill('[name=address]','123 Đường A, Hà Nội');
      await layout();
      await page.click('#checkout button');
      await page.getByText('Đã nhận đơn',{exact:false}).waitFor();
      await page.click('footer a');
      await page.fill('[name=password]', password);
      await page.click('#login button');
      await page.waitForSelector('.order');
      await page.locator('[data-status]').first().selectOption('Đã xác nhận');
      await page.getByText('Đã cập nhật trạng thái.').waitFor();
      await layout();
      await page.click('[data-tab=categories]');
      await page.click('[data-edit="0"]');
      await page.fill('#edit [name=name]', 'Trang trí '+width);
      await page.click('#edit .btn');
      await page.getByText('Trang trí '+width).waitFor();
      await page.click('[data-logout]');
      await page.waitForSelector('#login');
      assert.deepEqual(errors,[]);
      console.log('OK Chromium',width);
      await page.close();
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
checkBrowser().catch(error=>{console.error(error);process.exitCode=1;});
