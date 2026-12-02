// Data + rules for the Figma journey ("M · Paired UI journey"). Shared by the phone (control.html) and the TV (tv.html).
// ponytail: every price and trade-in value here is ILLUSTRATIVE demo data (as in the Figma file). The real quote
// service replaces value() and the NEW prices; the catalogue is replaced by a device DB.
import { IPHONES } from './detect.js';

const IMG = '/assets/figma/';

// New Galaxy line-up shown against the visitor's phone. hotspots: positions on the product photo (0..1).
export const NEW = {
  s26u: { key: 's26u', name: 'Galaxy S26 Ultra', img: IMG + 'phone-ultra.jpg', price: 1249, variant: '256 GB · Titanium silver',
    inch: 6.9, hz: 120, mp: 200, mah: 5000,
    hotspots: [
      { id: 'main', label: 'Main camera', value: '200 MP', x: 0.335, y: 0.262 },
      { id: 'wide', label: 'Ultra-wide', value: '50 MP', x: 0.335, y: 0.168 },
      { id: 'tele', label: '3× telephoto', value: '10 MP', x: 0.335, y: 0.37 },
      { id: 'peri', label: '5× telephoto', value: '50 MP', x: 0.452, y: 0.162 },
    ] },
  // ponytail: no S26 product photo yet → silhouette; drop the official render into assets/figma and set img
  s26: { key: 's26', name: 'Galaxy S26', img: null, price: 899, variant: '256 GB · Navy', inch: 6.3, hz: 120, mp: 50, mah: 4300, hotspots: [] },
};
export const NEW_ORDER = ['s26u', 's26'];

// Visitor phones we can value. tier → illustrative launch price class.
const G = (name, year, tier, inch, hz, mp, mah, img) => ({ name, year, tier, inch, hz, mp, mah, img: img || null });
export const CATALOG = [
  G('Galaxy S21', 2021, 'base', 6.2, 120, 12, 4000), G('Galaxy S21+', 2021, 'high', 6.7, 120, 12, 4800), G('Galaxy S21 Ultra', 2021, 'flag', 6.8, 120, 108, 5000),
  G('Galaxy S22', 2022, 'base', 6.1, 120, 50, 3700, IMG + 'phone-s22.jpg'), G('Galaxy S22+', 2022, 'high', 6.6, 120, 50, 4500), G('Galaxy S22 Ultra', 2022, 'flag', 6.8, 120, 108, 5000),
  G('Galaxy S23', 2023, 'base', 6.1, 120, 50, 3900), G('Galaxy S23+', 2023, 'high', 6.6, 120, 50, 4700), G('Galaxy S23 Ultra', 2023, 'flag', 6.8, 120, 200, 5000), G('Galaxy S23 FE', 2023, 'entry', 6.4, 120, 50, 4500),
  G('Galaxy S24', 2024, 'base', 6.2, 120, 50, 4000), G('Galaxy S24+', 2024, 'high', 6.7, 120, 50, 4900), G('Galaxy S24 Ultra', 2024, 'flag', 6.8, 120, 200, 5000), G('Galaxy S24 FE', 2024, 'entry', 6.7, 120, 50, 4700),
  G('Galaxy S25', 2025, 'base', 6.2, 120, 50, 4000), G('Galaxy S25+', 2025, 'high', 6.7, 120, 50, 4900), G('Galaxy S25 Ultra', 2025, 'flag', 6.9, 120, 200, 5000),
  G('Galaxy A54', 2023, 'entry', 6.4, 120, 50, 5000), G('Galaxy A55', 2024, 'entry', 6.6, 120, 50, 5000),
  G('Galaxy Z Flip5', 2023, 'high', 6.7, 120, 12, 3700), G('Galaxy Z Fold5', 2023, 'flag', 7.6, 120, 50, 4400),
  G('Galaxy Z Flip6', 2024, 'high', 6.7, 120, 50, 4000), G('Galaxy Z Fold6', 2024, 'flag', 7.6, 120, 50, 4400),
  ...IPHONES.map((m) => G(m.n, m.y, /Pro Max/.test(m.n) ? 'flag' : /Pro|Plus|Air/.test(m.n) ? 'high' : /mini|SE|e$/.test(m.n) ? 'entry' : 'base',
    null, /Pro/.test(m.n) && m.y >= 2021 ? 120 : 60, (/Pro/.test(m.n) && m.y >= 2022) || m.y >= 2023 ? 48 : 12, null)),
];
export const POPULAR = ['Galaxy S22', 'Galaxy S23', 'Galaxy S24'];
export const find = (name) => CATALOG.find((m) => m.name === name) || null;
// a detected phone we have no data for still gets a (generic) entry so the journey never dead-ends
export const adHoc = (name) => G(name, new Date().getFullYear() - 3, 'base', null, null, null, null);

const TIER_PRICE = { flag: 1300, high: 1000, base: 850, entry: 550 };
const STORAGE_BONUS = { '128 GB': 0, '256 GB': 25, '512 GB': 50, '1 TB': 75 };
const round10 = (v) => Math.max(0, Math.round(v / 10) * 10);
// illustrative trade-in: launch class × 50 %, −30 % per year after the first, then the condition answers
export function value(cur, a = {}) {
  const age = Math.max(1, 2026 - (cur?.year || 2023));
  let v = TIER_PRICE[cur?.tier || 'base'] * 0.5 * 0.7 ** (age - 1) + (STORAGE_BONUS[a.storage] || 0);
  if (a.screen === 'cracked') v *= 0.4;
  if (a.power === 'no') v *= 0.15;
  if (a.body === 'some') v *= 0.8;
  return round10(v);
}
export const fmt = (n) => '€' + n.toLocaleString('en-GB');
export const age = (cur) => (cur?.year ? 2026 - cur.year : null);

// Feature deep dives (moment 06) and the approved AI promoter answers (moment 07).
// ponytail: canned, approved copy; the real AI promoter replaces answer() later.
export const FEATURES = {
  camera: { label: 'Camera', sub: 'Get closer to every detail', title: 'Closer to the details.', left: (c) => (c.mp ? `${c.mp} MP` : '–'), leftLabel: 'Main camera',
    q: 'What does 200 MP actually mean?',
    a: ['More pixels can capture more detail.', 'Image quality also depends on the lens, sensor, processing and lighting. Explore the full comparison to see what matters to you.'],
    phoneA: 'More pixels can capture more detail. Image quality also depends on the lens, sensor, processing and light.\n\nWould you like to explore the main camera?' },
  display: { label: 'Display', sub: 'See the difference', title: 'See the difference.', left: (c) => [c.inch && `${c.inch}″`, c.hz && `${c.hz} Hz`].filter(Boolean).join(' · ') || '–', leftLabel: 'Display',
    right: (n) => `${n.inch}″ · ${n.hz} Hz`, q: 'Why does 120 Hz matter?',
    a: ['Smoother motion, every swipe.', 'A higher refresh rate makes scrolling and animations look smoother. How it feels also depends on the content and your settings.'],
    phoneA: 'A higher refresh rate makes scrolling and animations look smoother. How it feels also depends on the content and your settings.\n\nWould you like to compare the displays?' },
  battery: { label: 'Battery', sub: 'Make more of your day', title: 'Make more of your day.', left: (c) => (c.mah ? `${c.mah.toLocaleString('en-GB')} mAh` : '–'), leftLabel: 'Battery',
    right: (n) => `${n.mah.toLocaleString('en-GB')} mAh`, q: 'How long will the battery last?',
    a: ['More headroom for a busy day.', 'Battery life depends on your apps, screen brightness and network. A larger battery gives you more headroom.'],
    phoneA: 'Battery life depends on your apps, screen brightness and network. A larger battery gives you more headroom for a busy day.\n\nWould you like to compare the batteries?' },
  ai: { label: 'Galaxy AI', sub: 'Explore everyday possibilities', title: 'Everyday possibilities.', left: () => '–', leftLabel: 'Galaxy AI',
    right: () => 'Built in', q: 'What can Galaxy AI do for me?',
    a: ['Help with everyday tasks.', 'Galaxy AI can help translate calls, search what’s on your screen and edit photos. Availability can vary by feature and region.'],
    phoneA: 'Galaxy AI can help translate calls, search what’s on your screen and edit photos. Availability can vary by feature and region.\n\nWould you like to see it in action?' },
};
// Horizontal Lock (Super Steady video, Galaxy S26): the recording keeps the horizon level however the phone turns.
// Simulated with a juggling clip (assets/juggling.mp4) shown on the TV and the phone.
FEATURES.hlock = { label: 'Horizontal Lock', sub: 'Keep the horizon level', title: 'Horizontal Lock', icon: '/assets/icon-hlock.svg',
  left: () => '–', leftLabel: 'Horizontal Lock', right: () => 'Super Steady', q: 'What does Horizontal Lock do?',
  a: ['Your horizon stays level.', 'Horizontal Lock keeps the horizon straight in your video, even when you turn or tilt the phone while filming.'],
  phoneA: 'Horizontal Lock keeps the horizon straight in your video, even when you turn or tilt the phone while filming. It is part of Super Steady video.\n\nWould you like to try it on the TV?' };
// Privacy Display (Galaxy S26 Ultra): port of the PrivacyDisplaySimulator, run on the phone and mirrored on the TV.
FEATURES.privacy = { label: 'Privacy Display', sub: 'Keep side glances out', title: 'Privacy Display', icon: '/assets/icon-privacy.svg',
  left: () => '–', leftLabel: 'Privacy Display', right: () => 'Built in', q: 'How does Privacy Display work?',
  a: ['Clear from the front, dark from the side.', 'Privacy Display limits what others can see from the side – for the whole screen, only notifications or selected apps.'],
  phoneA: 'Privacy Display limits what others can see from the side. You choose: the whole screen, only notifications or selected apps like banking.\n\nWould you like to try it on your phone?' };
// Space Zoom (Galaxy S26 Ultra, up to 100×): pinch on the phone, split view S26 Ultra vs the visitor's own phone.
FEATURES.zoom = { label: 'Space Zoom', sub: 'Get closer than ever', title: 'Space Zoom', icon: '/assets/icon-zoom.svg',
  left: (c) => `${zoomSpec(c).max}×`, leftLabel: 'Max zoom', right: () => '100×', q: 'How far can the Galaxy S26 Ultra zoom?',
  a: ['Up to 100× Space Zoom.', 'Optical telephoto lenses and AI processing keep details sharp at long range. Results depend on light and distance.'],
  phoneA: 'The Galaxy S26 Ultra zooms up to 100×. Optical telephoto lenses and AI processing keep details sharp at long range.\n\nWould you like to compare it with your phone?' };
// experiences your phone doesn't have first, Space Zoom (experience + comparison) as the bridge, then the comparisons
export const FEATURE_ORDER = ['hlock', 'privacy', 'zoom', 'camera', 'display', 'battery', 'ai'];

// Zoom capability per phone. opt: up to this zoom the picture stays sharp (optical / "optical quality"),
// max: digital zoom limit, soft: how fast it blurs beyond opt (processing quality).
// ponytail: ILLUSTRATIVE, derived from the model name; move into the device DB with the other specs.
export const S26U_ZOOM = { opt: 10, max: 100, soft: 0.1 };
export function zoomSpec(cur) {
  const n = cur?.name || '';
  if (/Galaxy S2\d Ultra/.test(n)) return { opt: 10, max: 100, soft: 0.25 };
  if (/Galaxy (S2\d|Z Fold)/.test(n)) return { opt: 3, max: 30, soft: 0.7 };
  if (/Galaxy/.test(n)) return { opt: 2, max: 10, soft: 0.8 };
  if (/iPhone 17 Pro/.test(n)) return { opt: 8, max: 40, soft: 0.5 };
  if (/iPhone (15 Pro Max|16 Pro)/.test(n)) return { opt: 5, max: 25, soft: 0.6 };
  if (/iPhone 1[2-5] Pro/.test(n)) return { opt: 3, max: 15, soft: 0.7 };
  if (/iPhone (1[5-9]|Air)/.test(n) || /iPhone 14/.test(n)) return { opt: 2, max: 10, soft: 0.8 };
  if (/iPhone/.test(n)) return { opt: 1, max: 5, soft: 0.9 };
  return { opt: 2, max: 10, soft: 0.8 };
}

export const FREE_ANSWER = 'Thanks for your question. In this demo I only answer with approved product content – a store employee is happy to help with anything else.';
