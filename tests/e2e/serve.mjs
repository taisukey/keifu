// Static server for the e2e suite: builds the docs site when the
// build output is missing, then serves docs/.vitepress/dist under
// the site's /keifu/ base, so the tests run against the pages
// users actually get (Playground, the component recipe).
import { createServer } from 'node:http';
import { readFile, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { extname, join, normalize } from 'node:path';

const docsDir = join(process.cwd(), 'docs');
const dist = join(docsDir, '.vitepress', 'dist');
try { await access(join(dist, 'playground.html')); }
catch {
  console.log('e2e serve: building the docs site first');
  execFileSync('npm', ['run', 'build'], { cwd: docsDir, stdio: 'inherit' });
}
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

createServer(async (req, res) => {
  let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (urlPath.startsWith('/keifu/')) urlPath = urlPath.slice('/keifu'.length);
  if (urlPath === '' || urlPath === '/') urlPath = '/index.html';
  const path = normalize(join(dist, urlPath));
  if (!path.startsWith(dist)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
}).listen(Number(process.env.PORT), '127.0.0.1');
