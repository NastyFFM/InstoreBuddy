// Privacy Display demo – port of the PrivacyDisplaySimulator project (github.com/NastyFFM/PrivacyDisplaySimulator).
// Same markup + state on the visitor's phone (full screen) and inside the virtual phone on the TV (mirror).
// The phone owns the state and the angle; the TV only renders what it receives.
export const PV_W = 360, PV_H = 720; // design size (portrait 1:2), scaled to fit on both screens

export const PV_STEPS = [
  { scene: 'chat', mode: 'off', title: '1 / 4 · No protection',
    text: 'Tilt your phone to the side. Everything stays readable – that’s what the person next to you sees today.' },
  { scene: 'chat', mode: 'full', title: '2 / 4 · Full screen',
    text: 'Privacy Display is on. Tilt again: from the side the whole screen goes dark, from the front everything stays clear.' },
  { scene: 'feed', mode: 'notif', title: '3 / 4 · Notifications only',
    text: 'Your feed stays visible to everyone. Only the private pop-up disappears when viewed from the side.' },
  { scene: 'bank', mode: 'app', title: '4 / 4 · Selected apps',
    text: 'In your banking app the protection turns on automatically – including PIN entry.' },
];

export const pvInitial = () => ({ phase: 'intro', step: 0, priv: false, max: false, pin: 0, notif: false, count: '', counting: false, sensor: false, nosensor: false });

// Angle → shield opacity. Start/end angles in degrees. ponytail: tuned by eye in the simulator project.
const CURVE = { normal: [18, 35], max: [10, 24] };
export function dimFor(angle, max) {
  const [a, b] = max ? CURVE.max : CURVE.normal;
  return Math.min(1, Math.max(0, (Math.abs(angle) - a) / (b - a)));
}
console.assert(dimFor(0, false) === 0 && dimFor(40, false) === 1 && dimFor(-40, true) === 1 && dimFor(17, true) > 0, 'dimFor self-check');

export const PV_CSS = `
.pv { position:relative; width:${PV_W}px; height:${PV_H}px; display:flex; flex-direction:column; background:#000; color:#fff; overflow:hidden;
  font-family:SamsungBody,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; --acc:#3e91ff; --mut:#9aa0aa; user-select:none; }
.pv * { box-sizing:border-box; margin:0; padding:0; }
:where(.pv) button { font:inherit; color:inherit; background:none; border:0; cursor:pointer; text-align:center; } /* the phone page sets text-align:left on all buttons */
.pv .screen { position:relative; flex:1; overflow:hidden; background:#f4f4f7; color:#111; }
.pv [data-shield] { position:relative; }
.pv [data-shield]::after { content:""; position:absolute; inset:0; background:#000; opacity:var(--dim, 0); border-radius:inherit; pointer-events:none; z-index:5; }
.pv .status { display:flex; justify-content:space-between; padding:10px 22px 6px; font-size:13px; font-weight:600; }
.pv .scene { position:absolute; inset:36px 0 0; display:none; flex-direction:column; }
.pv .scene.on { display:flex; }
.pv .appbar { padding:8px 20px 14px; font-size:22px; font-weight:700; display:flex; align-items:center; gap:12px; }
.pv .avatar { width:38px; height:38px; border-radius:50%; background:#ffb36b; display:grid; place-items:center; font-size:16px; color:#fff; }
.pv .msgs { flex:1; padding:8px 14px; display:flex; flex-direction:column; gap:10px; overflow:hidden; }
.pv .b { max-width:78%; padding:10px 14px; border-radius:20px; font-size:15px; line-height:1.35; background:#fff; }
.pv .b.me { align-self:flex-end; background:#3e91ff; color:#fff; }
.pv .feed { flex:1; padding:6px 14px; display:flex; flex-direction:column; gap:12px; overflow:hidden; }
.pv .card { background:#fff; border-radius:22px; padding:14px; }
.pv .card .img { height:110px; border-radius:14px; margin-bottom:10px; }
.pv .card h4 { font-size:15px; margin-bottom:4px; } .pv .card p { font-size:13px; color:#666; }
.pv .notif { position:absolute; left:10px; right:10px; top:6px; background:#fff; border-radius:24px; padding:14px 16px; box-shadow:0 8px 30px #0003;
  display:flex; gap:12px; align-items:center; transform:translateY(-160%); transition:transform .45s cubic-bezier(.2,.9,.3,1.2); z-index:10; text-align:left; }
.pv .notif.show { transform:none; }
.pv .notif .ic { width:40px; height:40px; border-radius:12px; background:#2fbf71; display:grid; place-items:center; color:#fff; font-weight:700; flex:none; }
.pv .notif b { font-size:14px; } .pv .notif div div { font-size:14px; color:#333; }
.pv .bank { flex:1; display:flex; flex-direction:column; background:linear-gradient(#0d3b8c,#1659c7); color:#fff; padding:10px 22px 16px; }
.pv .bal { margin:18px 0 26px; } .pv .bal small { opacity:.75; } .pv .bal div { font-size:34px; font-weight:700; margin-top:4px; }
.pv .dots { display:flex; gap:14px; justify-content:center; margin:6px 0 18px; }
.pv .dots i { width:14px; height:14px; border-radius:50%; border:2px solid #fff; } .pv .dots i.f { background:#fff; }
.pv .pad { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-top:auto; }
.pv .pad button { height:50px; border-radius:16px; background:#ffffff22; color:#fff; font-size:22px; }
.pv .ov { position:absolute; inset:0; z-index:30; background:#0b0b0f; color:#fff; display:none; flex-direction:column; justify-content:center; padding:32px 28px; gap:18px; text-align:center; }
.pv .ov.on { display:flex; }
.pv .ov h1, .pv .card h4 { font-family:SamsungHead, SamsungBody, sans-serif; }
.pv .ov h1 { font-size:28px; line-height:1.15; } .pv .ov p { color:var(--mut); font-size:16px; line-height:1.45; }
.pv .btn { background:var(--acc); color:#fff; padding:15px 22px; border-radius:30px; font-size:17px; font-weight:600; }
.pv .btn.ghost { background:#ffffff14; }
.pv .count { font-size:72px; font-weight:700; min-height:86px; }
.pv .phoneicon { width:70px; height:120px; margin:0 auto; border:4px solid #fff; border-radius:16px; position:relative; }
.pv .phoneicon::after { content:"👀"; position:absolute; inset:0; display:grid; place-items:center; font-size:28px; }
.pv .coach { position:relative; z-index:20; background:#111216; color:#fff; padding:14px 18px 16px; display:none; flex-direction:column; gap:10px; }
.pv .coach.on { display:flex; }
.pv .coach .t { font-size:12px; color:var(--acc); font-weight:700; letter-spacing:.06em; text-transform:uppercase; }
.pv .coach .x { font-size:15px; line-height:1.35; }
.pv .row { display:flex; align-items:center; gap:10px; }
.pv .meter { flex:1; height:6px; border-radius:3px; background:#ffffff1f; overflow:hidden; }
.pv .meter i { display:block; height:100%; width:0; background:var(--acc); }
.pv .deg { font-variant-numeric:tabular-nums; font-size:13px; color:var(--mut); width:86px; text-align:right; }
.pv .tg { display:flex; align-items:center; gap:8px; font-size:14px; background:#ffffff12; padding:8px 12px; border-radius:20px; }
.pv .tg input { accent-color:var(--acc); width:18px; height:18px; }
.pv .nav { display:flex; gap:8px; } .pv .nav .btn { flex:1; padding:12px; font-size:15px; }
.pv input[type=range] { width:100%; accent-color:var(--acc); }
.pv .nosensor { font-size:13px; line-height:1.35; color:#ffd27a; display:flex; align-items:center; gap:10px; }
.pv .nosensor button { flex:none; background:#ffd27a; color:#111; font-weight:700; font-size:13px; padding:8px 12px; border-radius:16px; }
.pv-exit { position:absolute; left:8px; top:4px; z-index:60; height:28px; padding:0 12px; border-radius:14px; background:rgba(17,18,22,.85); color:#fff; font-size:12px; font-weight:600; }
.pv-tap { position:absolute; width:46px; height:46px; margin:-23px 0 0 -23px; border-radius:50%; background:rgba(62,145,255,.45); pointer-events:none; animation:pvtap .55s ease-out forwards; z-index:90; }
@keyframes pvtap { from { transform:scale(.3); opacity:1; } to { transform:scale(1.5); opacity:0; } }
`;

// data-pv="…" marks every control; the phone page wires them, the TV just shows them
export function pvHTML(s) {
  const st = PV_STEPS[s.step], inStep = s.phase === 'step', scene = inStep ? st.scene : '';
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
  return `<div class="pv">
    <button class="pv-exit" data-pv="exit">✕  Features</button>
    <div class="screen" ${inStep && st.mode === 'full' ? 'data-shield' : ''}>
      <div class="status"><span></span><span>5G ▮▮▮ 87%</span></div>
      <section class="scene ${scene === 'chat' ? 'on' : ''}">
        <div class="appbar"><div class="avatar">L</div>Lena</div>
        <div class="msgs">
          <div class="b">Do you have the code for the apartment?</div>
          <div class="b me">Sure: 4711 🔑 Wi-Fi is “Sunflower22”</div>
          <div class="b">Thanks! And how was the doctor’s appointment?</div>
          <div class="b me">Results come Tuesday. Please don’t tell anyone yet 🙈</div>
          <div class="b">Promise ❤️</div>
        </div></section>
      <section class="scene ${scene === 'feed' ? 'on' : ''}">
        <div class="appbar">Discover</div>
        <div class="feed">
          <div class="card"><div class="img" style="background:linear-gradient(135deg,#ff9a8b,#ff6a88)"></div><h4>10 weekend trips by train</h4><p>Travel · 4 min read</p></div>
          <div class="card"><div class="img" style="background:linear-gradient(135deg,#8fd3f4,#84fab0)"></div><h4>The perfect breakfast</h4><p>Food · 2 min read</p></div>
          <div class="card"><div class="img" style="background:linear-gradient(135deg,#a18cd1,#fbc2eb)"></div><h4>Playlist of the week</h4><p>Music · 30 songs</p></div>
        </div>
        <button class="notif ${s.notif ? 'show' : ''}" data-shield data-pv="notif"><div class="ic">B</div><div><b>My Bank</b><div>Your verification code: 482 190. Don’t share it with anyone.</div></div></button></section>
      <section class="scene ${scene === 'bank' ? 'on' : ''}">
        <div class="bank" data-shield>
          <div style="font-weight:700;font-size:18px">My Bank</div>
          <div class="bal"><small>Checking account</small><div>€12,483.90</div></div>
          <div style="text-align:center;margin-bottom:8px">Enter PIN</div>
          <div class="dots">${[0, 1, 2, 3].map((i) => `<i class="${i < s.pin ? 'f' : ''}"></i>`).join('')}</div>
          <div class="pad">${keys.map((k) => `<button data-pv="key" data-k="${k}" ${k ? '' : 'style="visibility:hidden"'}>${k}</button>`).join('')}</div>
        </div></section>
      <div class="ov ${s.phase === 'intro' ? 'on' : ''}"><div class="phoneicon"></div><h1>Who’s reading along?</h1>
        <p>On the train, in a café, in a meeting: the person next to you can see your screen. Try how Privacy Display protects your content from side glances.</p>
        <button class="btn" data-pv="start">Start test</button></div>
      <div class="ov ${s.phase === 'calib' ? 'on' : ''}"><h1>Calibration</h1>
        <p>${s.counting ? 'Hold still …' : 'Hold your phone the way you normally read and look straight at the screen.'}</p>
        <div class="count">${s.count}</div>${s.counting ? '' : '<button class="btn" data-pv="calibOk">OK</button>'}${noSensor(s)}</div>
      <div class="ov ${s.phase === 'end' ? 'on' : ''}"><h1>You decide what stays private.</h1>
        <p>Full screen, notifications only or selected apps: Privacy Display protects exactly what nobody else should see.</p>
        <button class="btn" data-pv="again">Try again</button><button class="btn ghost" data-pv="recal">Recalibrate</button>
        <button class="btn ghost" data-pv="exit">Back to features</button></div>
    </div>
    <div class="coach ${inStep ? 'on' : ''}">
      <div class="t">${inStep ? st.title : ''}</div><div class="x">${inStep ? st.text : ''}</div>
      <div class="row"><div class="meter"><i></i></div><div class="deg">0°</div></div>
      ${noSensor(s)}${s.sensor ? '' : '<input type="range" data-pv="angle" min="-60" max="60" value="0" aria-label="Simulate viewing angle">'}
      <div class="row" ${inStep && st.mode !== 'off' ? '' : 'style="display:none"'}>
        <label class="tg"><input type="checkbox" data-pv="priv" ${s.priv ? 'checked' : ''}> Privacy Display</label>
        <label class="tg"><input type="checkbox" data-pv="max" ${s.max ? 'checked' : ''}> Maximum</label></div>
      <div class="nav"><button class="btn ghost" data-pv="back" ${s.step === 0 ? 'style="visibility:hidden"' : ''}>Back</button>
        <button class="btn" data-pv="next">${s.step === PV_STEPS.length - 1 ? 'Finish' : 'Next'}</button></div>
    </div></div>`;
}

// shown when the phone delivers no motion data (permission denied / not asked yet): retry button + slider fallback
const noSensor = (s) => s.nosensor && !s.sensor
  ? '<div class="nosensor"><span>No motion data – allow “Motion sensors” for this site (icon left of the address), or use the slider.</span><button data-pv="motion">Try again</button></div>' : '';

// every frame: shield opacity from the angle, angle readout + meter (same on phone and TV)
export function pvApply(root, angle, s) {
  const scr = root.querySelector('.pv .screen');
  if (!scr) return;
  const st = PV_STEPS[s.step], d = s.phase === 'step' && s.priv ? dimFor(angle, s.max) : 0;
  scr.style.setProperty('--dim', s.phase === 'step' && st.mode === 'full' ? d : 0);
  for (const el of root.querySelectorAll('.scene.on [data-shield]')) el.style.setProperty('--dim', d);
  const a = Math.round(Math.abs(angle)), deg = root.querySelector('.pv .deg'), m = root.querySelector('.pv .meter i');
  if (deg) deg.textContent = `${a}° ${a < 8 ? 'front' : 'side'}`;
  if (m) m.style.width = Math.min(100, (a / 45) * 100) + '%';
}

export function pvTap(root, x, y) {
  const d = document.createElement('div');
  d.className = 'pv-tap'; d.style.left = x + 'px'; d.style.top = y + 'px';
  root.querySelector('.pv')?.appendChild(d);
  setTimeout(() => d.remove(), 600);
}
