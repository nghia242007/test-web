'use strict';
const { existsSync, mkdirSync, writeFileSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const createShop = require('./server');

async function prepareDemo() {
  const root = path.join(__dirname, 'demo');
  if (existsSync(root)) throw new Error('Thư mục demo đã có sẵn. Hãy dùng bản mã nguồn mới.');
  mkdirSync(root);
  const server = createShop(path.join(root,'sample.sqlite'), randomUUID());
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  try {
    const { products } = await (await fetch('http://127.0.0.1:' + server.address().port + '/api/store')).json();
    const app = readFileSync(path.join(__dirname,'public','app.js'),'utf8');
    const photos = [...app.matchAll(/\['(\d{13}-[0-9a-f]+)'/g)].map(m=>'https://images.unsplash.com/photo-'+m[1]+'?auto=format&fit=crop&w=1500&q=85');
    for (const url of [...products.map(p=>p.image),...photos]) {
      const id = new URL(url).pathname.slice(7);
      try {
        const response = await fetch(url,{ signal:AbortSignal.timeout(12000), headers:{Accept:'image/jpeg'} });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/jpeg')) throw Error('HTTP '+response.status+' '+response.headers.get('content-type'));
        const data = Buffer.from(await response.arrayBuffer());
        if (data.length < 1000 || data[0] !== 255 || data[1] !== 216) throw Error('Invalid JPEG');
        writeFileSync(path.join(root,id+'.jpg'),data);
        console.log('JPEG',id,data.length);
      } catch (error) {
        console.warn('Missing photo',id,error.message);
      }
    }
  } finally {
    server.close();
  }
}
prepareDemo().catch(error=>{console.error(error);process.exitCode=1;});
