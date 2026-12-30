'use strict';
const { randomBytes } = require('node:crypto');
const { join } = require('node:path');
const { spawn } = require('node:child_process');
const createShop = require('./server');

async function start() {
  const test = process.argv.includes('--check');
  const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString('base64url');
  const db = test ? ':memory:' : (process.env.SHOP_DB || join(__dirname, 'moc.sqlite'));
  const preview = process.argv.includes('--preview');
  const server = createShop(db, password, false, preview);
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
    console.log('Cổng 3000 đang bận. Đang chọn cổng khác…');
    await listen(0);
  }
  const url = 'http://' + host + ':' + server.address().port + '/';
  try {
    for (const route of ['', 'api/store']) {
      const response = await fetch(url + route, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw Error('HTTP ' + response.status + ' ' + route);
      if (route && !Array.isArray((await response.json()).products)) throw Error('Không đọc được danh sách sản phẩm.');
    }
  } catch (error) {
    server.close();
    throw error;
  }
  console.log('Cửa hàng đã sẵn sàng: ' + url);
  if (test) {
    server.close();
    return;
  }
  if (preview) console.log('Đang xem trước. Trình duyệt sẽ tải lại khi bạn lưu tệp giao diện.');
  console.log('Trang quản trị: ' + url + '#admin');
  if (!process.env.ADMIN_PASSWORD) console.log('Mật khẩu quản trị cho lần chạy này: ' + password);
  console.log('Giữ cửa sổ này mở. Nhấn Ctrl+C để dừng máy chủ.');
  if (process.platform === 'win32') {
    const explorer = join(process.env.SystemRoot || 'C:\\Windows', 'explorer.exe');
    const child = spawn(explorer, [url], { windowsHide: true, stdio: 'ignore' });
    child.on('error', () => console.log('Hãy mở địa chỉ cửa hàng trong trình duyệt.'));
    child.unref();
  }
}
start().catch(error => {
  console.error('Không khởi động được cửa hàng.', error.message);
  process.exit(1);
});
