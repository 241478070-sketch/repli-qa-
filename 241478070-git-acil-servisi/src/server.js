import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { CATALOG, CATALOG_BY_ID } from './catalog.js';
import { routeQuestion, isValidResult } from './router.js';

const ROOT = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.webm': 'video/webm',
};

function loadLocalEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const entry = line.trim();
    if (!entry || entry.startsWith('#')) continue;
    const split = entry.indexOf('=');
    if (split < 1) continue;
    const key = entry.slice(0, split).trim();
    const value = entry.slice(split + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function sendJson(response, status, value) {
  response.writeHead(status, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

async function readBody(request, maxBytes = 6000) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > maxBytes) throw new Error('İstek çok uzun.');
  }
  return JSON.parse(body || '{}');
}

loadLocalEnv();

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1');

  if (request.method === 'GET' && url.pathname === '/api/clips') {
    sendJson(response, 200, CATALOG.map(({ id, category, title, audio, duration, transcript, meme_emoji, meme_caption }) => ({
      id, category, title, audio, duration, transcript, meme_emoji, meme_caption,
    })));
    return;
  }

  if (request.method === 'GET' && url.pathname === '/api/status') {
    sendJson(response, 200, { model_enabled: Boolean(process.env.OPENROUTER_API_KEY) });
    return;
  }

  if (request.method === 'POST' && url.pathname === '/api/save-demo') {
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > 60 * 1024 * 1024) throw new Error('Demo videosu 60 MB sınırını aşıyor.');
        chunks.push(chunk);
      }
      const video = Buffer.concat(chunks);
      if (request.headers['content-type'] !== 'video/webm' || video.length < 1000) {
        throw new Error('Geçerli bir WebM demo videosu alınamadı.');
      }
      const destination = path.join(ROOT, 'assets', 'demo.webm');
      await import('node:fs/promises').then(({ writeFile }) => writeFile(destination, video));
      sendJson(response, 201, { saved: true, bytes: video.length, file: 'assets/demo.webm' });
    } catch (error) {
      sendJson(response, 400, { error: error.message || 'Demo videosu kaydedilemedi.' });
    }
    return;
  }

  if (request.method === 'POST' && url.pathname === '/api/route') {
    try {
      const body = await readBody(request);
      const result = await routeQuestion(body.question, { timeoutMs: 1200 });
      if (!isValidResult(result) || !CATALOG_BY_ID.has(result.clip_id)) {
        sendJson(response, 200, await routeQuestion('', { allowModel: false }));
        return;
      }
      sendJson(response, 200, result);
    } catch (error) {
      sendJson(response, 400, { error: error.message || 'İstek okunamadı.' });
    }
    return;
  }

  const pathname = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const filePath = path.resolve(ROOT, `.${pathname}`);
  if (!filePath.startsWith(`${ROOT}${path.sep}`) || !existsSync(filePath)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Bulunamadı');
    return;
  }
  try {
    const content = readFileSync(filePath);
    response.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath)] ?? 'application/octet-stream',
      'Cache-Control': path.extname(filePath) === '.wav' ? 'public, max-age=86400' : 'no-store',
    });
    response.end(content);
  } catch {
    response.writeHead(500);
    response.end('Dosya okunamadı');
  }
});

const port = Number(process.env.PORT || 5173);
server.listen(port, '127.0.0.1', () => {
  console.log(`Git Acil Servisi hazır: http://127.0.0.1:${port}`);
  console.log(process.env.OPENROUTER_API_KEY ? 'Model yönlendirmesi etkin.' : 'Çevrimdışı deterministik yönlendirme etkin.');
});
