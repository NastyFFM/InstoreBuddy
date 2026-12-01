// Device detection shared by the Figma flow (control.html). Copied from the legacy demo, which keeps its inline copy
// until it is removed.
// ponytail: hand-maintained list; swap for a device DB (51Degrees, DeviceAtlas, WURFL) when going beyond the prototype.
// w/h = CSS points portrait, d = devicePixelRatio, cam = back cameras (1/2/3), tele = has telephoto, min/max = supported iOS major.
export const IPHONES = [
  ['iPhone XR',2018,'A12',414,896,2,1,0,12,18], ['iPhone XS',2018,'A12',375,812,3,2,1,12,18], ['iPhone XS Max',2018,'A12',414,896,3,2,1,12,18],
  ['iPhone 11',2019,'A13',414,896,2,2,0,13], ['iPhone 11 Pro',2019,'A13',375,812,3,3,1,13], ['iPhone 11 Pro Max',2019,'A13',414,896,3,3,1,13],
  ['iPhone SE (2. Gen)',2020,'A13',375,667,2,1,0,13],
  ['iPhone 12 mini',2020,'A14',375,812,3,2,0,14], ['iPhone 12',2020,'A14',390,844,3,2,0,14], ['iPhone 12 Pro',2020,'A14',390,844,3,3,1,14], ['iPhone 12 Pro Max',2020,'A14',428,926,3,3,1,14],
  ['iPhone 13 mini',2021,'A15',375,812,3,2,0,15], ['iPhone 13',2021,'A15',390,844,3,2,0,15], ['iPhone 13 Pro',2021,'A15',390,844,3,3,1,15], ['iPhone 13 Pro Max',2021,'A15',428,926,3,3,1,15],
  ['iPhone SE (3. Gen)',2022,'A15',375,667,2,1,0,15],
  ['iPhone 14',2022,'A15',390,844,3,2,0,16], ['iPhone 14 Plus',2022,'A15',428,926,3,2,0,16], ['iPhone 14 Pro',2022,'A16',393,852,3,3,1,16], ['iPhone 14 Pro Max',2022,'A16',430,932,3,3,1,16],
  ['iPhone 15',2023,'A16',393,852,3,2,0,17], ['iPhone 15 Plus',2023,'A16',430,932,3,2,0,17], ['iPhone 15 Pro',2023,'A17 Pro',393,852,3,3,1,17], ['iPhone 15 Pro Max',2023,'A17 Pro',430,932,3,3,1,17],
  ['iPhone 16',2024,'A18',393,852,3,2,0,18], ['iPhone 16 Plus',2024,'A18',430,932,3,2,0,18], ['iPhone 16 Pro',2024,'A18 Pro',402,874,3,3,1,18], ['iPhone 16 Pro Max',2024,'A18 Pro',440,956,3,3,1,18],
  ['iPhone 16e',2025,'A18',390,844,3,1,0,18],
  ['iPhone 17',2025,'A19',402,874,3,2,0,26], ['iPhone Air',2025,'A19 Pro',420,912,3,1,0,26], ['iPhone 17 Pro',2025,'A19 Pro',402,874,3,3,1,26], ['iPhone 17 Pro Max',2025,'A19 Pro',440,956,3,3,1,26],
].map(([n,y,chip,w,h,d,cam,tele,min,max]) => ({n,y,chip,w,h,d,cam,tele:!!tele,min,max:max||99}));

// ponytail: Samsung code prefixes only; other Android brands show the raw model code.
export const SAMSUNG = { G991:'Galaxy S21',G996:'Galaxy S21+',G998:'Galaxy S21 Ultra',S901:'Galaxy S22',S906:'Galaxy S22+',S908:'Galaxy S22 Ultra',
  S911:'Galaxy S23',S916:'Galaxy S23+',S918:'Galaxy S23 Ultra',S711:'Galaxy S23 FE',S921:'Galaxy S24',S926:'Galaxy S24+',S928:'Galaxy S24 Ultra',S721:'Galaxy S24 FE',
  S931:'Galaxy S25',S936:'Galaxy S25+',S938:'Galaxy S25 Ultra',S937:'Galaxy S25 Edge',F946:'Galaxy Z Fold5',F731:'Galaxy Z Flip5',F956:'Galaxy Z Fold6',F741:'Galaxy Z Flip6',
  F966:'Galaxy Z Fold7',F766:'Galaxy Z Flip7',A546:'Galaxy A54',A556:'Galaxy A55',A566:'Galaxy A56',A356:'Galaxy A35',A366:'Galaxy A36',A256:'Galaxy A25',A155:'Galaxy A15',A156:'Galaxy A15 5G' };

export const sig = {};

// status(text): progress line for the UI (German texts from the legacy demo kept as-is)
export async function collect(status = () => {}) {
  const ua = navigator.userAgent;
  sig.ua = ua;
  sig.isIPhone = /iPhone/.test(ua);
  sig.isAndroid = /Android/.test(ua);
  const sw = screen.width, sh = screen.height;
  sig.screen = [Math.min(sw, sh), Math.max(sw, sh)];
  sig.dpr = devicePixelRatio;
  sig.cores = navigator.hardwareConcurrency;
  sig.memoryGB = navigator.deviceMemory;
  sig.touchPoints = navigator.maxTouchPoints;
  sig.p3 = matchMedia('(color-gamut: p3)').matches;
  sig.hdr = matchMedia('(dynamic-range: high)').matches;
  sig.lang = navigator.language;

  // iOS version: Safari's "Version/26.1" is exact; the "OS 18_6" token is frozen in newer iOS, so only a lower bound.
  const v = ua.match(/Version\/(\d+)/), os = ua.match(/OS (\d+)_/);
  if (sig.isIPhone) { sig.ios = +(v ? v[1] : os && os[1]) || null; sig.iosExact = !!v; }

  if (navigator.userAgentData?.getHighEntropyValues) {
    try {
      const h = await navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion', 'fullVersionList']);
      sig.model = h.model || null;
      sig.platformVersion = h.platformVersion;
      sig.browser = h.fullVersionList?.map(b => b.brand + ' ' + b.version.split('.')[0]).join(', ');
    } catch {}
  }

  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    sig.gpu = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  } catch {}
  try {
    const a = await navigator.gpu?.requestAdapter();
    if (a) { const i = a.info || {}; sig.webgpu = [i.vendor, i.architecture, i.description].filter(Boolean).join(' / ') || 'ja'; }
  } catch {}
  try { const e = await navigator.storage.estimate(); sig.storageQuotaGB = +(e.quota / 1e9).toFixed(1); } catch {}
  try { const b = await navigator.getBattery(); sig.battery = Math.round(b.level * 100) + '%' + (b.charging ? ' (lädt)' : ''); } catch {}
  if (navigator.connection) sig.network = navigator.connection.effectiveType;

  status('Messe die Bildwiederholrate …');
  sig.refreshHz = await measureHz();
  status('Kurzer Leistungstest …');
  await new Promise(r => setTimeout(r, 50));
  sig.benchScore = bench();
}

function measureHz() {
  return new Promise(res => {
    const t = [];
    const f = now => { t.push(now); t.length < 61 ? requestAnimationFrame(f) : done(); };
    const done = () => {
      const d = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b);
      res(Math.round(1000 / d[d.length >> 1]));
    };
    requestAnimationFrame(f);
    setTimeout(() => res(null), 2000); // rAF pauses in background tabs / low-power mode – never block the check
  });
}

// ponytail: raw JS score, uncalibrated. Run it on the display phones and known devices to turn it into a chip signal.
function bench() {
  let best = 0;
  for (let r = 0; r < 3; r++) {
    let x = 1, n = 0; const end = performance.now() + 400;
    while (performance.now() < end) { for (let i = 0; i < 1e4; i++) x = (x * 1103515245 + 12345) | 0; n++; }
    best = Math.max(best, n);
    if (x === 42) console.log(x); // keep the loop from being optimised away
  }
  return best;
}

export function matchIPhone() {
  const [w, h] = sig.screen;
  let scored = IPHONES.filter(m => {
    if (sig.ios && sig.iosExact && sig.ios < m.min) return false;
    if (sig.ios && sig.ios > m.max) return false;
    return true;
  }).map(m => {
    let s = (m.w === w && m.h === h && m.d === sig.dpr) ? 10 : 0;
    if (sig.cams) s += m.cam === sig.cams ? 5 : -10;
    if (sig.cams === 2 && sig.tele != null) s += m.tele === sig.tele ? 2 : -5;
    return { m, s };
  });
  const top = Math.max(...scored.map(x => x.s));
  return top > 0 ? scored.filter(x => x.s === top).map(x => x.m).sort((a, b) => b.y - a.y) : [];
}

export function androidName() {
  if (!sig.model) return null;
  const s = sig.model.match(/SM-([A-Z]\d{3})/);
  return s && SAMSUNG[s[1]] ? `${SAMSUNG[s[1]]} (${sig.model})` : sig.model;
}

