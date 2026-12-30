'use strict';
const { randomBytes } = require('node:crypto');
const { join } = require('node:path');
const { spawn } = require('node:child_process');
const createShop = require('./server');

async function start() {
  const test = process.argv.includes('--check');
  const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString('base64url');
  const db = test ? ':memory:' : (process.env.SHOP_DB || join(__dirname, 'moc.sqlite'));
  const server = createShop(db, password);
  const host = '127.0.0.1';
  const listen = port => new Promise((resolve, reject) => {
    function ready() {
      server.off('error', fail);
      resolve();
    }
    function fail(error) {
      server.off('listening', ready);
      reject(error);
    }
    server.once('error', fail);
    server.once('listening', ready);
    server.listen(port, host);
  });
  try {
    await listen(3000);
  } catch (error) {
    if (!['EADDRINUSE', 'EACCES'].includes(error.code)) throw error;
    console.log('Cong 3000 dang ban. Dang chon cong khac...');
    await listen(0);
  }
  const url = 'http://' + host + ':' + server.address().port + '/';
  try {
    for (const route of ['', 'api/store']) {
      const response = await fetch(url + route, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw Error('HTTP ' + response.status + ' ' + route);
      if (route && !Array.isArray((await response.json()).products)) throw Error('Khong doc duoc san pham');
    }
  } catch (error) {
    server.close();
    throw error;
  }
  console.log('Cua hang da san sang: ' + url);
  if (test) {
    server.close();
    return;
  }
  console.log('Quan tri: ' + url + '#admin');
  if (!process.env.ADMIN_PASSWORD) console.log('Mat khau quan tri cho lan chay nay: ' + password);
  console.log('Giu cua so nay mo. Nhan Ctrl+C de dung.');
  if (process.platform === 'win32') {
    const explorer = join(process.env.SystemRoot || 'C:\\Windows', 'explorer.exe');
    const child = spawn(explorer, [url], { windowsHide: true, stdio: 'ignore' });
    child.on('error', () => console.log('Hay mo dia chi cua hang trong trinh duyet.'));
    child.unref();
  }
}
start().catch(error => {
  console.error('Khong khoi dong duoc cua hang.', error.message);
  process.exitCode = 1;
});
