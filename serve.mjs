import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath resolves a URL relative to this module, including spaces in the
// directory name. Using new URL('.').pathname would leave them percent-encoded.
const ROOT = fileURLToPath(new URL('.', import.meta.url));
const ROOT_PREFIX = ROOT.endsWith(sep) ? ROOT : `${ROOT}${sep}`;
const PORT = Number(process.env.PORT) || 8123;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
};

const notFound = (res) => {
  res.writeHead(404, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end('not found');
};

const server = createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let pathname;

    try {
      pathname = decodeURIComponent(requestUrl.pathname);
    } catch {
      notFound(res);
      return;
    }

    if (pathname === '/') pathname = '/index.html';

    // Strip leading slashes, normalize, then prove the resolved file is still
    // inside the directory that serves this site.
    const relativePath = pathname.replace(/^\/+/, '');
    const filePath = normalize(join(ROOT, relativePath));

    if (!filePath.startsWith(ROOT_PREFIX)) {
      notFound(res);
      return;
    }

    const body = await readFile(filePath);

    res.writeHead(200, {
      'Content-Type': MIME[extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(body);
  } catch {
    notFound(res);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`http://127.0.0.1:${PORT}/`);
});
