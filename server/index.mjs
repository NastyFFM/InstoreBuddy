import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { createHub } from './hub.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT) || 8443;
const useHttps = process.env.HTTPS === '1';
const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/+$/, '');
const PAGES = { '/': 'tv.html', '/tv': 'tv.html', '/control': 'control.html', '/self': 'control.html', '/Vodafone': 'vodafone.html', '/vodafone': 'vodafone.html', '/whitelabel': 'whitelabel.html', '/Whitelabel': 'whitelabel.html','/promoter': 'promoter.html', '/legacy-tv': 'legacy-tv.html', '/legacy-control': 'legacy-control.html' };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.ttf': 'font/ttf' };

function lanIp() {
  for (const list of Object.values(os.networkInterfaces()))
    for (const i of list ?? []) if (i.family === 'IPv4' && !i.internal) return i.address;
  return '127.0.0.1';
}

// Phones only give motion sensors / camera to HTTPS pages, so local tests run with a self-signed cert.
// ponytail: generated once; after the LAN IP changes run `rm -r certs`
function ensureCert() {
  const dir = path.join(ROOT, 'certs'), key = path.join(dir, 'key.pem'), cert = path.join(dir, 'cert.pem');
  if (!fs.existsSync(key) || !fs.existsSync(cert)) {
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '365', '-keyout', key, '-out', cert,
      '-subj', '/CN=instorebuddy', '-addext', `subjectAltName=DNS:localhost,IP:127.0.0.1,IP:${lanIp()}`], { stdio: 'ignore' });
  }
  return { key: fs.readFileSync(key), cert: fs.readFileSync(cert) };
}

const lanUrl = `${useHttps ? 'https' : 'http'}://${lanIp()}:${PORT}`;
// Base URL for the QR code: PUBLIC_URL if set, else the address the TV page was opened on; localhost → LAN IP
function phoneBase(req) {
  if (PUBLIC_URL) return PUBLIC_URL;
  const host = req.headers.host || '';
  if (/^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(host)) return lanUrl;
  const proto = req.headers['x-forwarded-proto'] || (useHttps ? 'https' : 'http');
  return `${proto}://${host}`;
}

function onRequest(req, res) {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400); return res.end(); }
  const file = path.resolve(PUBLIC, '.' + (PAGES[p] ? '/' + PAGES[p] : p));
  if (p.includes('\0') || !file.startsWith(PUBLIC + path.sep)) { res.writeHead(404); return res.end('not found'); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
    // Range support: Safari/iPhone only plays <video> with 206 responses. ponytail: no ETag – pages stay no-store,
    // media may be cached (they are replaced under a new name if they change)
    const media = /^\.(mp4|jpg|png|jpeg)$/.test(path.extname(file));
    const head = { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': media ? 'max-age=3600' : 'no-store' };
    let start = 0, end = st.size - 1, status = 200;
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      start = m[1] ? +m[1] : Math.max(0, st.size - +m[2]); // "bytes=-500" = last 500 bytes
      end = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      status = 206; head['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
    }
    res.writeHead(status, { ...head, 'Content-Length': end - start + 1 });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
  });
}

const server = useHttps ? https.createServer(ensureCert(), onRequest) : http.createServer(onRequest);
const wss = new WebSocketServer({ noServer: true, maxPayload: 8192 });
const hub = createHub();

// ponytail: no Origin check on the upgrade yet; add one before the public rollout
server.on('upgrade', (req, socket, head) => {
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { return socket.destroy(); }
  const role = url.searchParams.get('role');
  if (url.pathname !== '/ws' || (role !== 'tv' && role !== 'phone')) return socket.destroy();
  wss.handleUpgrade(req, socket, head, (ws) => {
    const send = (m) => { if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(m)); };
    if (role === 'tv') send({ t: 'base', url: phoneBase(req) });
    const conn = hub.join(role, url.searchParams.get('s') || '', send, () => { try { ws.close(); } catch {} },
      (url.searchParams.get('p') || '').slice(0, 64));
    ws.on('message', (d) => conn.message(d.toString()));
    ws.on('close', () => conn.leave());
    ws.on('error', () => {});
  });
});

server.listen(PORT, () => console.log(`InstoreBuddy on ${PUBLIC_URL || lanUrl}  (TV: /, Handy: /control?s=…, self-guided: /self)`));
