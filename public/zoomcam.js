// Space Zoom demo: Samsung-style camera UI (photo mode) with a split viewfinder. Left of the line: Galaxy S26 Ultra,
// right of it: the visitor's own phone (zoom spec from flow-data.js). Same markup + state on the phone and inside the
// virtual phone on the TV (mirror). The scene is vector art, so the "S26 Ultra" half stays crisp up to 100×;
// the visitor's half stops at its own max zoom and blurs past its optical range.
// ponytail: drawn scene; swap for a gigapixel photo (tile pyramid) for the real installation.
import { CAM_W, CAM_H } from './camui.js';
import { S26U_ZOOM as S26U } from './flow-data.js';

export const ZW = 1920, ZH = 1080, ZT = { x: 1180, y: 320.4 }; // scene size, zoom target (bird + plaque on the antenna)
export const ZPRESETS = [1, 3, 5, 10, 30, 100];
export const ZMAX = 100;

// visible part of the scene at zoom z, as a viewBox [x, y, w, h] with the aspect of the box (default: the viewfinder)
export function zoomBox(z, ar = CAM_W / CAM_H) {
  const h = ZH / z, w = h * ar;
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

// dusk skyline with a TV tower; nested details at the tower top reveal themselves at 3×, 10×, 30× and 100×
const B = (x, w, h, c) => `<rect x="${x}" y="${1080 - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x}" y="${1080 - h + 8}" width="${w}" height="${h - 8}" fill="url(#zwin)"/>`;
export const ZSCENE = `<defs>
  <linearGradient id="zsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1736"/><stop offset=".45" stop-color="#28407e"/><stop offset=".78" stop-color="#c9708a"/><stop offset=".9" stop-color="#f3a35f"/><stop offset="1" stop-color="#f8cf86"/></linearGradient>
  <pattern id="zwin" width="16" height="20" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="7" height="9" fill="#ffd98c" opacity=".3"/></pattern>
  <pattern id="zwin2" width="16" height="20" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="7" height="9" fill="#ffe2a0" opacity=".8"/></pattern>
</defs>
<rect width="1920" height="1080" fill="url(#zsky)"/>
<g fill="#fff">${[[120, 90], [260, 160], [520, 70], [700, 140], [880, 60], [1010, 180], [1390, 90], [1640, 150], [1800, 70], [1530, 40], [340, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" opacity=".8"/>`).join('')}</g>
<g><circle cx="380" cy="210" r="46" fill="#f4efdf"/><circle cx="364" cy="198" r="9" fill="#d9d2bb"/><circle cx="395" cy="226" r="6" fill="#d9d2bb"/><circle cx="398" cy="192" r="4" fill="#d9d2bb"/></g>
<path d="M0 900 Q 240 840 480 880 T 960 870 T 1440 860 T 1920 880 V1080 H0Z" fill="#4a3f6e" opacity=".7"/>
${B(40, 120, 300, '#2a2f5e')}${B(180, 90, 380, '#262b58')}${B(300, 150, 260, '#2a2f5e')}${B(470, 110, 420, '#232853')}${B(600, 160, 330, '#2a2f5e')}
${B(790, 100, 470, '#212650')}${B(910, 140, 350, '#2a2f5e')}${B(1240, 130, 400, '#232853')}${B(1390, 170, 300, '#2a2f5e')}${B(1580, 110, 450, '#212650')}${B(1710, 190, 340, '#2a2f5e')}
${B(0, 210, 180, '#141836')}${B(250, 180, 230, '#161a3a')}${B(560, 220, 160, '#141836')}${B(860, 200, 210, '#161a3a')}${B(1300, 240, 190, '#141836')}${B(1600, 320, 220, '#161a3a')}
<rect x="1060" y="900" width="240" height="180" fill="#11142e"/><rect x="1060" y="908" width="240" height="172" fill="url(#zwin2)" opacity=".5"/>
<g fill="#1b1f44">
  <polygon points="1166,1080 1194,1080 1184,384 1176,384"/>
  <ellipse cx="1180" cy="378" rx="36" ry="10"/><ellipse cx="1180" cy="362" rx="26" ry="7"/><rect x="1170" y="352" width="20" height="10"/>
</g>
<rect x="1148" y="370" width="64" height="13" rx="3" fill="#0b0f2b"/>
<text x="1180" y="379.6" font-family="Inter, Arial, sans-serif" font-size="7.4" font-weight="700" letter-spacing=".5" fill="#9fd0ff" text-anchor="middle">GALAXY S26</text>
<g fill="#ffd98c" opacity=".9">${[-28, -20, -12, -4, 4, 12, 20, 28].map((d) => `<rect x="${1180 + d - 2}" y="386" width="4" height="2.4"/>`).join('')}</g>
<rect x="1179" y="300" width="2" height="54" fill="#1b1f44"/><rect x="1179.6" y="292" width=".8" height="9" fill="#1b1f44"/>
<circle cx="1180" cy="292" r="1.6" fill="#ff4a4a"/><circle cx="1180" cy="292" r="4" fill="#ff4a4a" opacity=".25"/>
<rect x="1175.5" y="319.4" width="9" height=".5" fill="#1b1f44"/>
<g fill="#0b0d1a"><ellipse cx="1177.4" cy="318.85" rx=".62" ry=".4"/><circle cx="1178" cy="318.45" r=".25"/><path d="M1178.2 318.4 l.32 .07 l-.3 .09Z" fill="#f2a33a"/><path d="M1176.85 318.8 l-.5 .32 l.55 -.05Z"/><rect x="1177.3" y="319.2" width=".05" height=".22"/><rect x="1177.5" y="319.2" width=".05" height=".22"/></g>
<circle cx="1178.06" cy="318.4" r=".05" fill="#fff"/>
<rect x="1178.15" y="320.6" width="3.7" height="1.15" rx=".12" fill="#f4f4f6"/>
<text x="1180" y="321.42" font-family="Inter, Arial, sans-serif" font-size=".56" font-weight="800" fill="#1428a0" text-anchor="middle">S26 ULTRA</text>`;
export const zoomSvg = (cls, vb = zoomBox(1)) => `<svg class="${cls}" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${ZSCENE}</svg>`;

export const ZOOM_CSS = `
.zm .cam-vf { background:#000; }
.zm-l { position:absolute; inset:0; }
.zm-l svg { position:absolute; inset:0; width:100%; height:100%; display:block; }
.zm-tag { position:absolute; top:58px; padding:6px 10px; border-radius:12px; background:rgba(0,0,0,.55); font-size:10px; font-weight:700; letter-spacing:.06em; line-height:1.25; max-width:150px; }
.zm-tag b { display:block; font-size:18px; letter-spacing:0; }
.zm-tag em { font-style:normal; color:#ffc93c; }
.zm-ta { left:12px; } .zm-tb { right:12px; text-align:right; }
.zm-line { position:absolute; top:0; bottom:0; width:0; border-left:2px solid #fff; box-shadow:0 0 8px rgba(0,0,0,.6); pointer-events:none; }
.zm-knob { position:absolute; left:-21px; top:330px; width:40px; height:40px; border-radius:50%; background:#fff; color:#111; display:grid; place-items:center; font-size:16px; font-weight:800; box-shadow:0 2px 10px rgba(0,0,0,.5); }
.zm-val { position:absolute; left:50%; top:448px; transform:translateX(-50%); padding:5px 12px; border-radius:14px; background:rgba(0,0,0,.6); font-size:14px; font-weight:700; color:#ffc93c; }
.zm-hint { position:absolute; left:0; right:0; top:126px; text-align:center; font-size:12px; font-weight:600; text-shadow:0 1px 3px rgba(0,0,0,.9); pointer-events:none; }
.zm .cam-zoom { gap:6px; }
.zm .cam-zoom button { width:38px; height:34px; border-radius:17px; background:rgba(0,0,0,.55); font-size:11px; font-weight:700; }
.zm .cam-zoom button.sel { color:#ffc93c; background:rgba(0,0,0,.8); }
`;

// spec: zoom spec of the visitor's phone, name: its short name
export function zoomHTML(name, spec) {
  return `<div class="cam zm">
    <button class="cam-exit" data-cam="exit">✕  Features</button>
    <div class="cam-top"><span>12M</span><span>4:3</span><span class="box">HDR</span></div>
    <div class="cam-vf" data-zm="vf">
      <div class="zm-l zm-a">${zoomSvg('zm-sa')}</div>
      <div class="zm-l zm-b">${zoomSvg('zm-sb')}</div>
      <div class="cam-shade"></div>
      <div class="zm-tag zm-ta">GALAXY S26 ULTRA<b class="zm-za">1×</b>up to 100×</div>
      <div class="zm-tag zm-tb">YOUR ${name.toUpperCase()}<b class="zm-zb">1×</b><span class="zm-mb">up to ${spec.max}×</span></div>
      <p class="zm-hint">Pinch to zoom  ·  drag the line to compare</p>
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
  q('.zm-sa').setAttribute('viewBox', zoomBox(a.z).join(' '));
  q('.zm-sb').setAttribute('viewBox', zoomBox(b.z).join(' '));
  q('.zm-a').style.filter = a.blur ? `blur(${a.blur.toFixed(2)}px)` : '';
  q('.zm-b').style.filter = b.blur ? `blur(${b.blur.toFixed(2)}px) contrast(${1 - b.blur * 0.04}) saturate(${1 - b.blur * 0.06})` : '';
  const px = split * CAM_W;
  q('.zm-b').style.clipPath = `inset(0 0 0 ${px}px)`;
  q('.zm-line').style.left = px + 'px';
  q('.zm-za').textContent = fmtZ(a.z) + '×';
  q('.zm-zb').textContent = fmtZ(b.z) + '×';
  q('.zm-mb').innerHTML = b.capped ? '<em>MAX REACHED</em>' : `up to ${spec.max}×`;
  q('.zm-val').textContent = fmtZ(z) + '×';
  const near = ZPRESETS.reduce((m, p) => (Math.abs(Math.log(p / z)) < Math.abs(Math.log(m / z)) ? p : m));
  for (const btn of root.querySelectorAll('[data-zp]')) btn.classList.toggle('sel', +btn.dataset.zp === near);
}
