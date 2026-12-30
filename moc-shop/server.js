'use strict';
const http = require('node:http');
const { DatabaseSync } = require('node:sqlite');
const { randomBytes, timingSafeEqual, createHash } = require('node:crypto');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');
const { check, field, buyer, quote, product } = require('./model');
const seed = require('./seed');
const liveReload = require('./live');
const read = file => readFileSync(path.join(__dirname, file), 'utf8');
const states = ['Chờ xác nhận', 'Đã xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy'];
const hash = s => createHash('sha256').update(s).digest();

function createShop(filename, password, secure = false, preview = false) {
  check(typeof password === 'string' && password.length >= 12, 'Đặt ADMIN_PASSWORD dài ít nhất 12 ký tự.');
  const db = new DatabaseSync(filename);
  const sql = query => db.prepare(query);
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  db.exec(read('schema.sql'));
  transaction(() => {
    if (!sql('PRAGMA user_version').get().user_version) {
      seed(db);
      db.exec('PRAGMA user_version = 1');
    }
  });

  const sessions = new Map();
  const attempts = new Map();
  function route(req, res, body) {
    const { method, url } = req;
    const key = method + ' ' + url;
    const sid = /(?:^|; *)moc=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
    const now = Date.now();
    for (const [id, end] of sessions) if (now >= end) sessions.delete(id);
    const admin = sessions.has(sid);
    const cookie = (value, age) => res.setHeader('Set-Cookie',
      'moc=' + value + '; Max-Age=' + age + '; Path=/; HttpOnly; SameSite=Strict' + (secure ? '; Secure' : ''));

    if (key === 'GET /api/store') return {
      categories: sql('SELECT * FROM categories ORDER BY id').all(),
      products: sql('SELECT p.*, c.name label FROM products p JOIN categories c ON p.category=c.id ORDER BY p.id').all(),
      admin, states, photos: [...assets.keys()].filter(key=>key.endsWith('.jpg'))
    };

    if (key === 'POST /api/login') {
      const ip = req.socket.remoteAddress;
      for (const [addr, record] of attempts) if (record.until <= now) attempts.delete(addr);
      const record = attempts.get(ip) || { count: 0, until: now + 60000 };
      check(record.count < 8, 'Vui lòng thử lại sau một phút.', 429);
      record.count++;
      attempts.set(ip, record);
      check(typeof body.password === 'string' && timingSafeEqual(hash(body.password), hash(password)), 'Sai mật khẩu.', 401);
      attempts.delete(ip);
      sessions.delete(sid);
      const token = randomBytes(32).toString('hex');
      sessions.set(token, now + 8 * 3600000);
      cookie(token, 8 * 3600);
      return { ok: true };
    }
    if (key === 'POST /api/logout') {
      sessions.delete(sid);
      cookie('', 0);
      return { ok: true };
    }

    if (key === 'POST /api/orders') return transaction(() => {
      const { name, phone, address } = buyer(body);
      const token = field(body.token, 64, 32);
      const existing = sql('SELECT id,total FROM orders WHERE token=?').get(token);
      if (existing) return existing;
      const get = sql('SELECT * FROM products WHERE id=?');
      const { lines, total } = quote(body.items, id => get.get(id));
      const result = sql('INSERT INTO orders(token,name,phone,address,lines,total) VALUES(?,?,?,?,?,?)')
        .run(token, name, phone, address, JSON.stringify(lines), total);
      return { id: result.lastInsertRowid, total };
    });

    check(admin, 'Hãy đăng nhập quản trị.', 401);
    if (key === 'GET /api/orders') return sql('SELECT id,name,phone,address,lines,total,status,created FROM orders ORDER BY id DESC')
      .all().map(row => ({ ...row, lines: JSON.parse(row.lines) }));

    const match = /^\/api\/(categories|products|orders)(?:\/(\d+))?$/.exec(url);
    check(match, 'Đường dẫn không tồn tại.', 404);
    const [, table, rawId] = match;
    const id = Number(rawId);
    const adding = method === 'POST' && !rawId;
    const changing = method === 'PUT' && rawId;
    if (rawId) check(sql('SELECT id FROM ' + table + ' WHERE id=?').get(id), 'Không tìm thấy dữ liệu.', 404);
    if (table === 'orders') {
      check(changing && states.includes(body.status), 'Trạng thái không hợp lệ.');
      sql('UPDATE orders SET status=? WHERE id=?').run(body.status, id);
    } else if (method === 'DELETE' && rawId) {
      if (table === 'categories') check(!sql('SELECT id FROM products WHERE category=?').get(id),
        'Hãy chuyển sản phẩm sang danh mục khác trước khi xóa.', 409);
      sql('DELETE FROM ' + table + ' WHERE id=?').run(id);
    } else {
      check(adding || changing, 'Thao tác không hợp lệ.', 405);
      if (table === 'categories') {
        const name = field(body.name, 60);
        check(!sql('SELECT id FROM categories WHERE name=? AND id<>?').get(name, id || 0), 'Tên danh mục đã tồn tại.', 409);
        if (adding) sql('INSERT INTO categories(name) VALUES(?)').run(name);
        else sql('UPDATE categories SET name=? WHERE id=?').run(name, id);
      } else {
        const data = product(body);
        check(sql('SELECT id FROM categories WHERE id=?').get(body.category), 'Danh mục không tồn tại.');
        if (adding) sql('INSERT INTO products(name,description,price,image,category,featured) VALUES(?,?,?,?,?,?)').run(...data);
        else sql('UPDATE products SET name=?,description=?,price=?,image=?,category=?,featured=? WHERE id=?').run(...data, id);
      }
    }
    return { ok: true };
  }

  const watching = preview ? liveReload(__dirname) : null;
  const publicPages = new Map([
    ['/', ['text/html', 'public/index.html']],
    ['/style.css', ['text/css', 'public/style.css']],
    ['/catalog.js', ['text/javascript', 'public/catalog.js']],
    ['/app.js', ['text/javascript', 'public/app.js']]
  ]);
  const assets = new Map([...publicPages].map(([url,[type,file]]) => [url,[type,read(file)]]));
  if (preview) {
    publicPages.set('/__preview/client.js', ['text/javascript', 'public/preview.js']);
  }
  const photoDir = path.join(__dirname, 'demo');
  if (existsSync(photoDir)) {
    for (const file of require('node:fs').readdirSync(photoDir)) {
      if (/^\d{10,13}-[a-f0-9]{12}\.jpg$/.test(file)) {
        assets.set('/demo/' + file, ['image/jpeg', readFileSync(path.join(photoDir, file))]);
      }
    }
  }
  const server = http.createServer(async (req, res) => {
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' https: data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'GET') {
      if (watching && req.url === '/__preview/events') return watching.connect(req, res);
      const fresh = preview && publicPages.get(req.url);
      try {
        const file = fresh ? [fresh[0],read(fresh[1])] : assets.get(req.url);
        if (file) {
          res.setHeader('Content-Type', file[0] === 'image/jpeg' ? file[0] : file[0] + '; charset=utf-8');
          if (preview && req.url === '/') {
            return res.end(file[1].replace('</body>', '<script src="/__preview/client.js"></script></body>'));
          }
          return res.end(file[1]);
        }
      } catch (error) {
        console.error(error.message);
        res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Giao diện đang được lưu. Vui lòng tải lại trang.');
      }
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    try {
      let body = {};
      if (req.method !== 'GET') {
        check(req.headers['content-type']?.split(';')[0] === 'application/json', 'Cần dữ liệu JSON.', 415);
        check(!req.headers.origin || req.headers.origin === (secure ? 'https://' : 'http://') + req.headers.host,
          'Nguồn yêu cầu không hợp lệ.', 403);
        let data = '';
        req.setEncoding('utf8');
        for await (const chunk of req) {
          data += chunk;
          check(data.length <= 65536, 'Dữ liệu quá lớn.', 413);
        }
        try { body = JSON.parse(data); } catch { check(false, 'JSON không hợp lệ.'); }
        check(body && typeof body === 'object' && !Array.isArray(body), 'Dữ liệu không hợp lệ.');
      }
      res.end(JSON.stringify(route(req, res, body)));
    } catch (error) {
      if (!error.status) console.error(error);
      res.statusCode = error.status || 500;
      res.end(JSON.stringify({ error: error.status ? error.message : 'Lỗi máy chủ. Vui lòng thử lại.' }));
    }
  });
  if (watching) {
    const close = server.close.bind(server);
    server.close = (...args) => {
      watching.close();
      return close(...args);
    };
  }
  server.once('close', () => db.close());
  return server;
}

if (require.main === module) {
  const { ADMIN_PASSWORD, PORT = '3000', HTTPS_PROXY_ENABLED, SHOP_DB, MOC_PREVIEW } = process.env;
  createShop(SHOP_DB || path.join(__dirname, 'moc.sqlite'), ADMIN_PASSWORD, HTTPS_PROXY_ENABLED === '1', MOC_PREVIEW === '1')
    .listen(Number(PORT), '127.0.0.1', () => console.log('Mộc • http://127.0.0.1:' + PORT));
}
module.exports = createShop;
