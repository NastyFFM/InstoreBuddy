import test from 'node:test';
import assert from 'node:assert/strict';
import { createHub } from '../server/hub.mjs';

const client = () => { const c = { got: [], closed: false }; c.send = (m) => c.got.push(m); c.close = () => { c.closed = true; }; return c; };

test('pairing, relay whitelist, takeover and disconnect', () => {
  const hub = createHub({ newId: () => 'S1' });
  const tv = client();
  const tvConn = hub.join('tv', '', tv.send, tv.close);
  assert.deepEqual(tv.got[0], { t: 'session', id: 'S1' });

  const bad = client();
  hub.join('phone', 'nope', bad.send, bad.close, 'x');
  assert.equal(bad.got[0].error, 'unknown-session');
  assert.ok(bad.closed);

  const a = client();
  const aConn = hub.join('phone', 'S1', a.send, a.close, 'pidA');
  assert.deepEqual(tv.got.at(-1), { t: 'phone', connected: true, newPlayer: true });

  aConn.message(JSON.stringify({ t: 'orient', a: 1, b: 2, g: 3 }));
  assert.deepEqual(tv.got.at(-1), { t: 'orient', a: 1, b: 2, g: 3 });
  const before = tv.got.length;
  aConn.message(JSON.stringify({ t: 'session', id: 'evil' })); // not on the phone whitelist
  aConn.message('x'.repeat(5000));
  assert.equal(tv.got.length, before);

  tvConn.message(JSON.stringify({ t: 'state', phase: 'gyro' }));
  assert.deepEqual(a.got.at(-1), { t: 'state', phase: 'gyro' });

  const aAgain = client(); // same phone reconnects: not a new player
  hub.join('phone', 'S1', aAgain.send, aAgain.close, 'pidA');
  assert.ok(a.closed);
  assert.deepEqual(tv.got.at(-1), { t: 'phone', connected: true, newPlayer: false });

  aConn.leave(); // stale connection leaving must not drop the new one
  assert.equal(tv.got.at(-1).connected, true);

  const b = client();
  const bConn = hub.join('phone', 'S1', b.send, b.close, 'pidB');
  assert.equal(tv.got.at(-1).newPlayer, true);
  bConn.leave();
  assert.deepEqual(tv.got.at(-1), { t: 'phone', connected: false });
});
