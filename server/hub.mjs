import { randomBytes } from 'node:crypto';

// Same principle as MarshallMission: one TV + at most one phone per session, the server only relays allowed types.
const MAX_BYTES = 4096;
const PHONE_TYPES = new Set(['device', 'orient', 'btn', 'ui', 'flow']); // ui: TV mirror (legacy demo), flow: Figma journey state
const TV_TYPES = new Set(['state']);
const noop = { message() {}, leave() {} };

export function createHub({ newId = () => randomBytes(6).toString('base64url') } = {}) {
  // ponytail: in-memory, lost on restart; the TV then simply gets a fresh session + QR
  const sessions = new Map(); // id -> { tv, phone, pid }

  const parse = (raw) => {
    if (typeof raw !== 'string' || Buffer.byteLength(raw) > MAX_BYTES) return null;
    try { const m = JSON.parse(raw); return m && typeof m === 'object' && !Array.isArray(m) ? m : null; } catch { return null; }
  };

  // pid: random id the phone keeps in localStorage, tells a reconnect of the same phone from a new visitor
  function join(role, sessionId, send, close, pid = '') {
    const me = { send, close };
    let s = sessions.get(sessionId);

    if (role === 'tv') {
      if (!s) { sessionId = newId(); s = { tv: null, phone: null, pid: undefined }; sessions.set(sessionId, s); }
      if (s.tv) { s.tv.send({ t: 'replaced' }); s.tv.close(); }
      s.tv = me;
      send({ t: 'session', id: sessionId });
      send({ t: 'phone', connected: !!s.phone });
      return {
        message(raw) { const m = parse(raw); if (m && s.tv === me && TV_TYPES.has(m.t)) s.phone?.send(m); },
        leave() { if (s.tv === me) s.tv = null; },
      };
    }

    if (!s) { send({ t: 'error', error: 'unknown-session' }); close(); return noop; }
    if (s.phone) { s.phone.send({ t: 'replaced' }); s.phone.close(); }
    s.phone = me;
    const newPlayer = s.pid !== pid;
    s.pid = pid;
    s.tv?.send({ t: 'phone', connected: true, newPlayer });
    return {
      message(raw) { const m = parse(raw); if (m && s.phone === me && PHONE_TYPES.has(m.t)) s.tv?.send(m); },
      leave() { if (s.phone !== me) return; s.phone = null; s.tv?.send({ t: 'phone', connected: false }); },
    };
  }

  return { join, size: () => sessions.size };
}
