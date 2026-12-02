// Space Zoom demo: Samsung-style camera UI (photo mode) with a split viewfinder. Left of the line: the visitor's own phone,
// right of it: Galaxy S26 Ultra (zoom spec from flow-data.js). Same markup + state on the phone and inside the
// virtual phone on the TV (mirror). The scene is an outpainting cascade (public/assets/zoom, built by
// tools/zoom-prep.py): zoom-7 = wide shot (1×), each lower number = the centre at 2× → zoom-0 = moon at 128×.
// The visitor's half stops at its own max zoom and blurs past its optical range.
import { CAM_W, CAM_H } from './camui.js';
import { S26U_ZOOM as S26U } from './flow-data.js';

export const ZW = 2048, ZH = 1152, ZT = { x: ZW / 2, y: ZH / 2 }, ZN = 8; // image size, zoom target (centre), levels
export const ZIMG = (i) => `/assets/zoom/zoom-${i}.jpg?v=2`; // bump v when the images change (media is cached 1 h)
// "1×" on the phone = this zoom into the wide image. Chosen so the virtual phone on the TV (centred, 540/ZBASE tall)
// shows at 1× exactly the part of the TV background it covers – the phone is a window onto the scene.
export const ZBASE = 1.35;
export const ZPRESETS = [1, 3, 5, 10, 30, 100];
export const ZMAX = 100;

// visible part of the scene at zoom z, as a viewBox [x, y, w, h] with the aspect of the box (default: the viewfinder)
export function zoomBox(z, ar = CAM_W / CAM_H) {
  const h = ZH / (z * ZBASE), w = h * ar;
  const x = Math.max(0, Math.min(ZW - w, ZT.x - w / 2)), y = Math.max(0, Math.min(ZH - h, ZT.y - h / 2));
  return [x, y, w, h];
}
// what a phone with spec {opt, max, soft} shows at requested zoom z: its zoom (capped) and blur in UI px
export function zoomLook(spec, z) {
  const zs = Math.min(z, spec.max);
  const blur = zs <= spec.opt ? 0 : Math.min(spec.soft < 0.3 ? 1 : 7, (zs / spec.opt - 1) * spec.soft);
  return { z: zs, blur, capped: z > spec.max + 0.01 };
}
console.assert(zoomLook({ opt: 3, max: 30, soft: 0.7 }, 100).z === 30 && zoomLook({ opt: 3, max: 30, soft: 0.7 }, 2).blur === 0
  && zoomLook({ opt: 10, max: 100, soft: 0.1 }, 100).blur <= 1, 'zoomLook self-check');
export const fmtZ = (z) => (z < 9.95 ? (Math.round(z * 10) / 10).toString() : Math.round(z).toString());

// One image at a time, chosen by the displayed zoom: 7 at 1×, 6 at 2×, 5 at 4× … 2 at 32×, 1 at 64× (0 = 128×,
// beyond the 100× limit). The image fills the screen (start crop lines up with the TV background, see ZBASE) and is
// zoomed continuously until the next doubling; the switch is a short crossfade (XFADE ms) to the new image.
const stackHTML = (cls) => `<div class="zm-l ${cls}">${Array.from({ length: ZN }, (_, i) => `<img class="zs" data-l="${i}" src="${ZIMG(i)}" alt="" draggable="false">`).join('')}</div>`;
const XFADE = 300, PAD = 24; // PAD: image layers overhang the screen by this (> 3 × max blur of 7px)
export const zoomLevel = (z) => ZN - 1 - Math.max(0, Math.min(ZN - 1, Math.floor(Math.log2(z) + 1e-9)));
console.assert(zoomLevel(1) === 7 && zoomLevel(1.99) === 7 && zoomLevel(2) === 6 && zoomLevel(23) === 3 && zoomLevel(32) === 2 && zoomLevel(100) === 1, 'zoomLevel self-check');
function stackApply(el, z) { // z: displayed zoom
  const s = (CAM_H * z * ZBASE) / ZH, c = zoomLevel(z), now = performance.now();
  if (c !== el._cur) { el._prev = el._cur ?? c; el._cur = c; el._t = el._prev === c ? -1e9 : now; }
  const t = Math.min(1, (now - el._t) / XFADE), fade = t * t * (3 - 2 * t);
  for (const img of el.children) {
    const i = +img.dataset.l, on = i === c || (i === el._prev && fade < 1);
    img.style.display = on ? 'block' : 'none';
    if (!on) continue;
    img.style.transform = `scale(${s / 2 ** (ZN - 1 - i)})`;
    img.style.zIndex = i === c ? 2 : 1;
    img.style.opacity = i === c ? fade : 1;
  }
}

export const ZOOM_CSS = `
.zm .cam-vf { background:#000; }
.zm-l { position:absolute; inset:-${PAD}px; } /* bigger than the screen: the blur fades the layer's own edges, keep them off-screen */
.zm-l { overflow:hidden; isolation:isolate; } /* own stacking context: the image z-index must not lift it above the camera UI */
.zs { position:absolute; left:${CAM_W / 2 - ZW / 2}px; top:${CAM_H / 2 - ZH / 2}px; width:${ZW}px; height:${ZH}px; max-width:none; transform-origin:50% 50%; display:none; pointer-events:none; margin:${PAD}px 0 0 ${PAD}px; }
.zm-tag { position:absolute; top:58px; padding:6px 10px; border-radius:12px; background:rgba(0,0,0,.55); font-size:10px; font-weight:700; letter-spacing:.06em; line-height:1.25; max-width:150px; }
.zm-tag b { display:block; font-size:18px; letter-spacing:0; }
.zm-tag em { font-style:normal; color:#ffc93c; }
.zm-tb { left:12px; } .zm-ta { right:12px; text-align:right; } /* a = S26 Ultra (right), b = visitor's phone (left) */
.zm-line { position:absolute; top:0; bottom:0; width:0; border-left:2px solid #fff; box-shadow:0 0 8px rgba(0,0,0,.6); pointer-events:none; }
.zm-knob { position:absolute; left:-21px; top:240px; width:40px; height:40px; border-radius:50%; background:#fff; color:#111; display:grid; place-items:center; font-size:16px; font-weight:800; box-shadow:0 2px 10px rgba(0,0,0,.5); }
.zm-val { position:absolute; left:50%; top:448px; transform:translateX(-50%); padding:5px 12px; border-radius:14px; background:rgba(0,0,0,.6); font-size:14px; font-weight:700; color:#ffc93c; }
.zm-hint { position:absolute; left:0; right:0; top:126px; text-align:center; font-size:12px; font-weight:600; text-shadow:0 1px 3px rgba(0,0,0,.9); pointer-events:none; }
.zm .cam-zoom { gap:6px; }
.zm .cam-zoom button { width:38px; height:34px; padding:0; border-radius:17px; background:rgba(0,0,0,.55); font-size:11px; font-weight:700; text-align:center; white-space:nowrap; }
.zm-cta { position:absolute; left:50%; top:338px; transform:translateX(-50%); width:240px; text-align:center; pointer-events:none; transition:opacity .4s; text-shadow:0 1px 6px rgba(0,0,0,.9); } /* fingers centred on the moon (viewfinder centre) */
.zm-cta.off { opacity:0; }
.zm-cta b { display:block; font-size:24px; font-weight:800; color:#fff; margin-top:6px; }
.zm-cta span { display:block; font-size:12px; color:#ffc93c; margin-top:4px; }
.zm-pinch { position:relative; width:110px; height:44px; margin:0 auto; }
.zm-pinch i { position:absolute; top:8px; left:50%; width:28px; height:28px; margin-left:-14px; border-radius:50%; background:rgba(255,255,255,.9); box-shadow:0 0 0 6px rgba(255,255,255,.25); animation:zmPinch 1.6s ease-in-out infinite; }
.zm-pinch i + i { animation-name:zmPinch2; }
@keyframes zmPinch { 0%,15% { transform:translateX(-10px); } 60%,100% { transform:translateX(-40px); } }
@keyframes zmPinch2 { 0%,15% { transform:translateX(10px); } 60%,100% { transform:translateX(40px); } }
.zm .cam-zoom button.sel { color:#ffc93c; background:rgba(0,0,0,.8); }
`;

// spec: zoom spec of the visitor's phone, name: its short name
export function zoomHTML(name, spec) {
  return `<div class="cam zm">
    <button class="cam-exit" data-cam="exit">✕  Features</button>
    <div class="cam-top"><span>12M</span><span>4:3</span><span class="box">HDR</span></div>
    <div class="cam-vf" data-zm="vf">
      ${stackHTML('zm-a')}
      ${stackHTML('zm-b')}
      <div class="cam-shade"></div>
      <div class="zm-tag zm-ta">GALAXY S26 ULTRA<b class="zm-za">1×</b>up to 100×</div>
      <div class="zm-tag zm-tb">YOUR ${name.toUpperCase()}<b class="zm-zb">1×</b><span class="zm-mb">up to ${spec.max}×</span></div>
      <p class="zm-hint">Pinch to zoom  ·  drag the line to compare</p>
      <div class="zm-cta"><div class="zm-pinch"><i></i><i></i></div><b>Pinch to zoom</b><span>Get closer to the moon</span></div>
      <div class="zm-line"><div class="zm-knob">↔</div></div>
      <div class="zm-val">1×</div>
      <div class="cam-zoom">${ZPRESETS.map((p) => `<button data-zp="${p}">${p}×</button>`).join('')}</div>
    </div>
    <div class="cam-ctrl"><div class="cam-thumb" style="background:#2a2f5e"></div><div class="cam-rec" style="background:#fff"><i style="background:#fff;border:3px solid #111;width:58px;height:58px"></i></div><div class="cam-flip"></div></div>
    <div class="cam-modes"><span>PORTRAIT</span><b>PHOTO</b><span>VIDEO</span><span>MORE</span></div>
    <div class="cam-home"></div></div>`;
}

// z: requested zoom, split: line position 0..1, spec: the visitor's phone. Updates in place (no re-render).
export function zoomApply(root, z, split, spec) {
  const q = (s) => root.querySelector(s);
  if (!q('.zm')) return;
  const a = zoomLook(S26U, z), b = zoomLook(spec, z);
  stackApply(q('.zm-a'), a.z);
  stackApply(q('.zm-b'), b.z);
  q('.zm-a').style.filter = a.blur ? `blur(${a.blur.toFixed(2)}px)` : '';
  q('.zm-b').style.filter = b.blur ? `blur(${b.blur.toFixed(2)}px) contrast(${1 - b.blur * 0.04}) saturate(${1 - b.blur * 0.06})` : '';
  const px = split * CAM_W;
  q('.zm-b').style.clipPath = `inset(0 ${CAM_W - px + PAD}px 0 0)`; // visitor's phone left of the line
  q('.zm-line').style.left = px + 'px';
  q('.zm-za').textContent = fmtZ(a.z) + '×';
  q('.zm-zb').textContent = fmtZ(b.z) + '×';
  q('.zm-mb').innerHTML = b.capped ? '<em>MAX REACHED</em>' : `up to ${spec.max}×`;
  q('.zm-val').textContent = fmtZ(z) + '×';
  q('.zm-cta').classList.toggle('off', z > 1.15); // call to action while at 1×
  const near = ZPRESETS.reduce((m, p) => (Math.abs(Math.log(p / z)) < Math.abs(Math.log(m / z)) ? p : m));
  for (const btn of root.querySelectorAll('[data-zp]')) btn.classList.toggle('sel', +btn.dataset.zp === near);
}
