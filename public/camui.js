// Samsung-style camera UI for the Horizontal Lock demo. Same markup and state on the visitor's phone (full screen)
// and inside the virtual phone on the TV, so both show the same picture (our "mirror" for this feature).
// ponytail: hand-built look-alike of the camera app; swap for the official UI kit if Samsung provides one.
export const CAM_W = 360, CAM_H = 720; // design size of the UI (portrait 1:2)

// The scene (juggling video) in TV stage coordinates (960 × 540). The virtual phone stands at px/py.
export const SCENE = (() => {
  const s = { video: '/assets/juggling.mp4', poster: '/assets/juggling-poster.jpg', ar: 1920 / 1078, px: 500, py: 305, sw: 170, sh: 340, DH: 640 };
  s.DW = s.DH * s.ar;
  // juggler (x ≈ 54 %, body centre y ≈ 66 % of the frame) behind the phone, without uncovering the stage edges
  s.ox = Math.min(0, Math.max(960 - s.DW, s.px - 0.544 * s.DW));
  s.oy = Math.min(0, Math.max(540 - s.DH, s.py - 0.66 * s.DH));
  s.cx = s.px - s.ox; s.cy = s.py - s.oy; // phone centre in photo coordinates
  s.k = CAM_W / s.sw; // UI px per stage px
  return s;
})();

const VF = { l: 0, t: 0, w: CAM_W, h: CAM_H }; // viewfinder = whole screen, UI floats on the picture (like the camera app)

export const CAM_CSS = `
.cam { position:relative; width:${CAM_W}px; height:${CAM_H}px; background:#000; color:#fff; overflow:hidden; font-family:SamsungBody, system-ui, sans-serif; user-select:none; }
.cam * { box-sizing:border-box; }
:where(.cam) button { font:inherit; color:inherit; background:none; border:0; padding:0; cursor:pointer; } /* :where = specificity of a bare element, so .cam-toggle / .cam-exit win */
.cam-exit { position:absolute; left:12px; top:13px; height:30px; padding:0 12px; border-radius:15px; background:rgba(0,0,0,.42); font-size:12px; font-weight:600; z-index:3; }
.cam-top { position:absolute; right:14px; top:13px; height:30px; display:flex; align-items:center; gap:13px; font-size:10px; font-weight:700; z-index:3; filter:drop-shadow(0 1px 2px rgba(0,0,0,.6)); }
.cam-top .box { border:1.5px solid currentColor; border-radius:4px; padding:1px 3px; }
.cam-top .on { color:#ffc93c; }
.cam-vf { position:absolute; left:${VF.l}px; top:${VF.t}px; width:${VF.w}px; height:${VF.h}px; overflow:hidden; background:#111; touch-action:none; }
.cam-shade { position:absolute; inset:0; pointer-events:none; background:linear-gradient(rgba(0,0,0,.35), transparent 12%, transparent 72%, rgba(0,0,0,.55) 86%, rgba(0,0,0,.85)); }
.cam-world { position:absolute; left:0; top:0; width:${SCENE.DW}px; height:${SCENE.DH}px; transform-origin:0 0; }
.scene-v { position:absolute; inset:0; width:100%; height:100%; object-fit:fill; display:block; pointer-events:none; }
.cam-grid { position:absolute; inset:0; pointer-events:none;
  background:linear-gradient(90deg, transparent calc(33.33% - .5px), rgba(255,255,255,.35) 33.33%, transparent calc(33.33% + .5px), transparent calc(66.66% - .5px), rgba(255,255,255,.35) 66.66%, transparent calc(66.66% + .5px)),
             linear-gradient(transparent calc(33.33% - .5px), rgba(255,255,255,.35) 33.33%, transparent calc(33.33% + .5px), transparent calc(66.66% - .5px), rgba(255,255,255,.35) 66.66%, transparent calc(66.66% + .5px)); }
.cam-toggle { position:absolute; left:50%; top:60px; transform:translateX(-50%); height:56px; padding:0 9px 0 20px; border-radius:28px; background:rgba(16,17,22,.82);
  border:2px solid rgba(255,255,255,.9); display:flex; align-items:center; gap:14px; font-size:16px; font-weight:700; white-space:nowrap; animation:campulse 1.6s ease-out infinite; }
.cam-toggle small { display:block; font-size:10px; font-weight:600; letter-spacing:.08em; opacity:.8; }
.cam-toggle .sw { position:relative; width:52px; height:30px; border-radius:15px; background:#5b5e6b; transition:background .2s; }
.cam-toggle .sw::after { content:""; position:absolute; left:3px; top:3px; width:24px; height:24px; border-radius:50%; background:#fff; transition:left .2s; }
.cam-toggle.on { background:#ffc93c; color:#111; border-color:#ffc93c; }
.cam-toggle.on .sw { background:#111; } .cam-toggle.on .sw::after { left:25px; background:#ffc93c; }
.cam-hint { position:absolute; left:0; right:0; top:124px; text-align:center; font-size:12px; font-weight:600; text-shadow:0 1px 3px rgba(0,0,0,.8); }
@keyframes campulse { 0% { box-shadow:0 0 0 0 rgba(255,201,60,.7); } 100% { box-shadow:0 0 0 18px rgba(255,201,60,0); } }
.cam-zoom { position:absolute; left:0; right:0; top:494px; display:flex; justify-content:center; gap:10px; }
.cam-zoom span { width:34px; height:34px; border-radius:50%; background:rgba(0,0,0,.5); display:grid; place-items:center; font-size:11px; font-weight:700; }
.cam-zoom .sel { color:#ffc93c; }
.cam-recal { position:absolute; left:50%; top:442px; transform:translateX(-50%); height:32px; padding:0 14px; border-radius:16px; background:rgba(0,0,0,.55); border:1px solid rgba(255,255,255,.5); font-size:12px; font-weight:600; white-space:nowrap; }
.cam-ctrl { position:absolute; left:0; right:0; top:548px; height:76px; }
.cam-thumb { position:absolute; left:42px; top:16px; width:44px; height:44px; border-radius:50%; background:url(${SCENE.poster}) 54% 70% / 500% no-repeat; border:2px solid rgba(255,255,255,.7); }
.cam-rec { position:absolute; left:50%; top:3px; width:70px; height:70px; margin-left:-35px; border-radius:50%; background:#fff; display:grid; place-items:center; }
.cam-rec i { width:26px; height:26px; border-radius:50%; background:#ff3b30; }
.cam-flip { position:absolute; right:42px; top:16px; width:44px; height:44px; border-radius:50%; background:rgba(0,0,0,.4); display:grid; place-items:center; }
.cam-modes { position:absolute; left:0; right:0; top:654px; display:flex; justify-content:center; gap:20px; font-size:12px; font-weight:600; color:rgba(255,255,255,.65); letter-spacing:.02em; }
.cam-modes b { color:#fff; }
.cam-home { position:absolute; left:50%; bottom:9px; width:110px; height:4px; margin-left:-55px; border-radius:2px; background:rgba(255,255,255,.8); }
.load { display:flex; flex-direction:column; align-items:center; gap:10px; padding:16px 22px; border-radius:16px; background:rgba(10,11,16,.82); color:#fff; font:600 13px SamsungBody, system-ui, sans-serif; }
.load b { display:block; width:200px; height:6px; border-radius:3px; background:rgba(255,255,255,.2); overflow:hidden; }
.load i { display:block; height:100%; width:0; border-radius:3px; background:#ffc93c; transition:width .15s; }
.cam .load { position:absolute; left:50%; top:46%; transform:translate(-50%, -50%); z-index:5; }
.cam-tap { position:absolute; width:46px; height:46px; margin:-23px 0 0 -23px; border-radius:50%; background:rgba(255,255,255,.5); pointer-events:none; animation:camtap .55s ease-out forwards; z-index:9; }
@keyframes camtap { from { transform:scale(.3); opacity:1; } to { transform:scale(1.5); opacity:0; } }
`;

const svg = (d, on) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${on ? 'class="on"' : ''}>${d}</svg>`;
const FLASH_OFF = '<path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z"/><path d="M3 3l18 18"/>';
const STEADY = '<circle cx="14" cy="4.5" r="2"/><path d="m6 21 4-7 3 2 1 5M8 11l3-4 4 1 3 3M10 14l-3-1"/>'; // Super Steady (running figure)
const FLIP = '<path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3"/><path d="M5 3v5h5M19 21v-5h-5"/>';

// data-cam="lock" toggles Horizontal Lock, data-cam="exit" leaves to the feature selection (wired by the phone page)
export function camHTML(lock) {
  return `<div class="cam">
    <button class="cam-exit" data-cam="exit">✕  Features</button>
    <div class="cam-top">${svg(FLASH_OFF)}<button data-cam="lock" aria-label="Horizontal Lock">${svg(STEADY, lock)}</button><span>QHD 30</span><span class="box">HDR</span></div>
    <div class="cam-vf"><div class="cam-world">${sceneVideo()}</div><div class="cam-grid"></div><div class="cam-shade"></div>
      <button class="cam-toggle ${lock ? 'on' : ''}" data-cam="lock"><span><small>HORIZONTAL LOCK</small>${lock ? 'ON' : 'OFF'}</span><span class="sw"></span></button>
      <p class="cam-hint">${lock ? 'Tap to turn Horizontal Lock off' : 'Tap to turn Horizontal Lock on'}</p>
      <div class="cam-zoom"><span>0.6</span><span class="sel">1×</span><span>2</span></div>
      <button class="cam-recal" data-cam="recal">⟲  Recalibrate</button></div>
    <div class="cam-ctrl"><div class="cam-thumb"></div><div class="cam-rec"><i></i></div><div class="cam-flip">${svg(FLIP)}</div></div>
    <div class="cam-modes"><span>NIGHT</span><span>PHOTO</span><b>VIDEO</b><span>PRO VIDEO</span><span>MORE</span></div>
    <div class="cam-home"></div>${loadingHTML()}</div>`;
}

// tilt in degrees, clockwise = +. The screen shows the recording, exactly like the TV's video preview:
// lock on = level recording (no rotation on the screen), lock off = recording turned by -tilt (horizon tilts).
export function camApply(root, tilt, lock) {
  const w = root.querySelector('.cam-world');
  if (!w) return;
  w.style.transform = `translate(${CAM_W / 2 - VF.l}px, ${CAM_H / 2 - VF.t}px) rotate(${lock ? 0 : -tilt}deg) scale(${SCENE.k}) translate(${-SCENE.cx}px, ${-SCENE.cy}px)`;
}

// The clip is downloaded once into memory (blob URL) as soon as a page opens; every <video> then plays that copy,
// so switching lock on/off or re-rendering never loads it again. Until then: poster + loading bar.
export const media = { url: null, p: 0, started: false, subs: [] };
export function preloadScene(onReady) {
  if (onReady) media.subs.push(onReady);
  if (media.started) return;
  media.started = true;
  (async () => {
    try {
      const res = await fetch(SCENE.video);
      if (!res.ok || !res.body) throw new Error(res.status);
      const total = +res.headers.get('content-length') || 0, reader = res.body.getReader(), parts = [];
      for (let got = 0; ;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value); got += value.length;
        media.p = total ? got / total : 0;
        paintLoading();
      }
      media.url = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }));
    } catch { media.url = SCENE.video; } // fallback: let the browser stream it
    media.p = 1;
    paintLoading();
    for (const f of media.subs) f();
  })();
}
const pct = () => Math.round(media.p * 100);
export const loadingHTML = () => media.url ? '' : `<div class="load"><span>Loading video … ${pct()} %</span><b><i style="width:${pct()}%"></i></b></div>`;
function paintLoading() { // update every bar in place (no re-render while bytes arrive)
  for (const el of document.querySelectorAll('.load')) {
    el.querySelector('i').style.width = pct() + '%';
    el.querySelector('span').textContent = `Loading video … ${pct()} %`;
  }
}

// one <video> per place the scene shows (muted, looping); they all follow one clock so phone and TV run in step
export const sceneVideo = () => media.url
  ? `<video class="scene-v" src="${media.url}" poster="${SCENE.poster}" muted loop playsinline autoplay preload="auto"></video>`
  : `<img class="scene-v" src="${SCENE.poster}" alt="">`;
export const clock = { t0: performance.now() }; // scene time = (now - t0) mod duration
export function sceneTime(dur) { return dur ? (((performance.now() - clock.t0) / 1000) % dur + dur) % dur : 0; }
export function syncVideos(root = document) {
  for (const v of root.querySelectorAll('video.scene-v')) {
    if (v.paused) v.play().catch(() => {});
    if (!v.duration) continue;
    const want = sceneTime(v.duration), d = Math.abs(v.currentTime - want);
    if (d > 0.15 && d < v.duration - 0.15) v.currentTime = want; // ignore the loop seam
  }
}

export function camTap(root, x, y) {
  const d = document.createElement('div');
  d.className = 'cam-tap'; d.style.left = x + 'px'; d.style.top = y + 'px';
  root.querySelector('.cam').appendChild(d);
  setTimeout(() => d.remove(), 600);
}

// phone roll in the screen plane from deviceorientation (world "up" in device coordinates), clockwise = +
export function rollOf(b, g) {
  const r = Math.PI / 180, ux = -Math.cos(b * r) * Math.sin(g * r), uy = Math.sin(b * r);
  return Math.hypot(ux, uy) < 0.25 ? null : -Math.atan2(ux, uy) / r; // null: phone lies flat, roll undefined
}
