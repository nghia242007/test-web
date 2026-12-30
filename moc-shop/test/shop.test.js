'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { randomUUID } = require('node:crypto');
const createShop = require('../server');
const { filterProducts, cartRows } = require('../public/catalog');
const { quote } = require('../model');

test('Tìm kiếm không dấu, lọc giá và giỏ hàng', () => {
  const rows = [
    {id:1, price:20, name:'Ghế Đơn', label:'Ghế', category:1},
    {id:2, price:10, name:'Bàn', label:'Gỗ', category:2}
  ];
  assert.deepEqual(filterProducts(rows,{q:'GHE dOn'}),[rows[0]]);
  assert.deepEqual(filterProducts(rows,{q:'go',category:'2',min:'10',max:'10'}),[rows[1]]);
  assert.deepEqual(filterProducts(rows,{category:'1',max:'19'}),[]);
  assert.deepEqual(filterProducts(rows,{sort:'asc'}),[rows[1],rows[0]]);
  assert.deepEqual(cartRows(rows,{1:2,2:0,3:3}),[{...rows[0],qty:2}]);
  const get = id=>rows.find(r=>r.id===id);
  const items = cartRows(rows,{1:2,2:1});
  assert.equal(quote(items,get).total,50);
  for (const qty of [0, -1, 1.5, 100, '2']) assert.throws(()=>quote([{...items[0],qty}],get));
  assert.throws(()=>quote([...items,items[0]],get));
});

test('SQLite, quyền quản trị, CRUD, đặt đơn và khởi động lại', async t => {
  const directory = mkdtempSync(join(tmpdir(),'moc-shop-'));
  const password = randomUUID();
  let server, base, cookie = '';
  async function open() {
    server = createShop(join(directory,'test.sqlite'),password);
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    base = 'http://127.0.0.1:' + server.address().port;
  }
  const close = () => new Promise(resolve=>server.close(resolve));
  t.after(async () => {
    if (server?.listening) await close();
    rmSync(directory,{recursive:true,force:true});
  });
  await open();
  async function request(url, method='GET', body, status=200) {
    const r = await fetch(base+'/api/'+url, {
      method, headers:{'Content-Type':'application/json',cookie,Origin:base},
      body:JSON.stringify(body)
    });
    const data = await r.json();
    assert.equal(r.status, status, method+' '+url+' '+JSON.stringify(data.error));
    if (r.headers.has('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0];
    return data;
  }
  for (const file of ['/','/style.css','/catalog.js','/app.js']) {
    const r = await fetch(base+file);
    assert.ok(r.ok && (await r.text()).length>100);
  }
  const original = await request('store');
  assert.equal(original.products.length,8);
  await request('orders','GET',undefined,401);
  await request('products/1','DELETE',{},401);
  await request('login','POST',{password:'no'},401);
  await request('login','POST',{password});
  await request('categories','POST',{name:'Kệ'});
  const category = (await request('store')).categories.at(-1).id;
  await request('categories/'+category,'PUT',{name:'Kệ sách'});
  const sample = {category,name:'Kệ nhỏ',description:'Gỗ sồi',price:999,image:'https://example.org/a.jpg',featured:true};
  await request('products','POST',{...sample,price:-10},400);
  await request('products','POST',sample);
  const product = (await request('store')).products.at(-1);
  assert.equal(product.label,'Kệ sách');
  await request('categories/'+category,'DELETE',{},409);
  const url = 'products/'+product.id;
  await request(url,'PUT',{...sample,price:1000});
  const item = {id:product.id,qty:3,price:1000};
  const input = {name:'Khách thử',phone:'0901234567',address:'123 Đường A, Hà Nội',token:randomUUID(),items:[item], total:1};
  await request('orders','POST',{...input,phone:'123'},400);
  await request('orders','POST',{...input,items:[]},400);
  await request('orders','POST',{...input,items:[{...item,price:999}]},409);
  await request('orders','POST',{...input,items:[{...item,qty:0}]},400);
  const result = await request('orders','POST',input);
  assert.equal(result.total,3000);
  assert.deepEqual(await request('orders','POST',input),result);
  assert.equal((await request('orders')).length,1);
  await request('orders/'+result.id,'PUT',{status:'xxx'},400);
  await request('orders/'+result.id,'PUT',{status:'Đang giao'});
  await request(url,'DELETE',{});
  await request('categories/'+category,'DELETE',{});
  await request('logout','POST',{});
  await request('orders','GET',undefined,401);
  await close();
  await open();
  assert.equal((await request('store')).products.length,8);
  await request('login','POST',{password});
  const [order] = await request('orders');
  assert.equal(order.lines[0].name,sample.name);
  assert.equal(order.status,'Đang giao');
  assert.equal(order.total,3000);
});
