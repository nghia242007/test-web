'use strict';
const { watch } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { join } = require('node:path');

function liveReload(root) {
  const clients = new Set();
  const watchable = new Set(['app.js', 'catalog.js', 'style.css', 'index.html']);
  let revision = randomUUID();
  let pending;
  const announce = res => res.write('data: ' + revision + '\n\n');
  const watcher = watch(join(root,'public'), (_event, name) => {
    if (name && !watchable.has(name)) return;
    clearTimeout(pending);
    pending = setTimeout(() => {
      revision = randomUUID();
      for (const res of clients) announce(res);
    }, 150);
  });
  watcher.on('error', error => console.error('Lỗi theo dõi giao diện.', error.message));
  return {
    connect(req, res) {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
      clients.add(res);
      res.on('close', () => clients.delete(res));
      announce(res);
    },
    close() {
      clearTimeout(pending);
      watcher.close();
      for (const res of clients) res.end();
      clients.clear();
    }
  };
}
module.exports = liveReload;
