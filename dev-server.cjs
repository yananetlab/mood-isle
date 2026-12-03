const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const allowed = new Set(['index.html', 'styles.css', 'core.js', 'app.js', 'isle.svg']);
const port = Number(process.env.PORT || 4173);
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const filename = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\//, '');
  if (!allowed.has(filename)) { res.writeHead(404); res.end('Not found'); return; }
  fs.readFile(path.join(root, filename), (error, buffer) => {
    if (error) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(filename)], 'Cache-Control': 'no-store' });
    res.end(buffer);
  });
}).listen(port, '127.0.0.1', () => console.log(`Mood Isle: http://127.0.0.1:${port}`));
