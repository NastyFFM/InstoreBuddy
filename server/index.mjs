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
const PAGES = { '/': 'tv.html', '/tv': 'tv.html', '/control': 'control.html', '/legacy-tv': 'legacy-tv.html', '/legacy-control': 'legacy-control.html' };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary' };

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
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    // ponytail: no range/ETag support yet; add it (see MarshallMission http.mjs) once real videos come in (Safari needs 206)
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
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

server.listen(PORT, () => console.log(`InstoreBuddy on ${PUBLIC_URL || lanUrl}  (TV: /, Handy: /control?s=…)`));
