// הרצה מקומית בלבד: השרת של פרגון + קבצי האתר, על 127.0.0.1. המסד בזיכרון ונמחק בסגירה.
// node tests/dev-server.mjs   ←  http://localhost:8787/kelim/pirgun/app/
// כניסה ראשונה כנאמן: מזהה כלשהו + הכתובת admin@example.test
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../pirgun-worker.js';
import { makeD1, makeR2 } from './harness.mjs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const PORT = +(process.env.PORT || 8787);
const env = {
  DB: makeD1(), FILES: makeR2(), DEV_LOGIN: '1', SESSION_SECRET: crypto.randomUUID() + crypto.randomUUID(),
  ADMIN_EMAILS: 'admin@example.test', MODERATOR_ENGINE: 'human',
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (/^\/(kelim|assets)\//.test(url.pathname) || url.pathname === '/favicon.ico') {
      let file = normalize(join(ROOT, decodeURIComponent(url.pathname)));
      if (!file.startsWith(normalize(ROOT + sep))) { res.writeHead(404).end(); return; }
      if (url.pathname.endsWith('/')) file = join(file, 'index.html');
      const data = await readFile(file).catch(() => null);
      if (!data) { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
      return;
    }
    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > 3e6) { res.writeHead(413).end(); return; } chunks.push(c); }
    const out = await worker.fetch(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), env);
    res.writeHead(out.status, Object.fromEntries(out.headers)).end(Buffer.from(await out.arrayBuffer()));
  } catch (e) {
    console.error(e);
    res.writeHead(500).end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}/kelim/pirgun/app/`));
