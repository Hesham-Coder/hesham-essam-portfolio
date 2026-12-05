// Minimal static server for local QA (no dependencies)
// OUT=<dir>   export directory (default: out)
// BASE=<path> basePath prefix to simulate a GitHub Pages project site
//             (e.g. BASE=/hesham-essam-portfolio)
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', process.env.OUT || 'out');
const base = process.env.BASE || '';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon'
};

http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (base) {
    if (urlPath === base) urlPath = '/';
    else if (urlPath.startsWith(base + '/')) urlPath = urlPath.slice(base.length);
    else { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('outside basePath'); return; }
  }
  if (urlPath === '/') urlPath = '/index.html';
  if (urlPath.endsWith('/')) urlPath += 'index.html';  // directory index, as GitHub Pages serves it
  const file = path.join(root, urlPath);
  if (!file.startsWith(root)) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('not found: ' + urlPath);
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(8377, () => console.log('serving ' + root + (base ? ' at ' + base : '') + ' on http://localhost:8377'));
