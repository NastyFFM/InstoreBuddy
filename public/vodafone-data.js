// Data + rules for the Vodafone trade-in journey (/Vodafone, vodafone.html).
// Eligible phones: Galaxy S-Series N-1 … N-7, Galaxy A-Series and Galaxy Z-Series (Fold/Flip) N-1 … N-5 (N = the current Galaxy generation year).
// Every other phone or manufacturer goes to the regular Vodafone trade-in site.
// ponytail: PLACEHOLDER values. maxValue() reuses the illustrative value() of the Samsung demo with the biggest storage
// and no damage; the real quote service / price list replaces it. The model list is hand-maintained.
import { value } from './flow-data.js';
import { SAMSUNG_CODES } from './samsung-codes.js';

export const TRADEIN_URL = 'https://trade-in.vodafone.com/de/';
export const CURRENT_YEAR = 2026; // N: Galaxy S26 / A57 generation
export const SERIES_WINDOW = { S: 7, A: 5, Z: 5 }; // oldest eligible generation: N-7 (S) / N-5 (A, Z)

const M = (name, series, year, tier) => ({ name, series, year, tier });
export const VF_MODELS = [
  M('Galaxy S26 Ultra', 'S', 2026, 'flag'), M('Galaxy S26+', 'S', 2026, 'high'), M('Galaxy S26', 'S', 2026, 'base'),
  M('Galaxy S25 Ultra', 'S', 2025, 'flag'), M('Galaxy S25 Edge', 'S', 2025, 'flag'), M('Galaxy S25+', 'S', 2025, 'high'), M('Galaxy S25', 'S', 2025, 'base'), M('Galaxy S25 FE', 'S', 2025, 'entry'),
  M('Galaxy S24 Ultra', 'S', 2024, 'flag'), M('Galaxy S24+', 'S', 2024, 'high'), M('Galaxy S24', 'S', 2024, 'base'), M('Galaxy S24 FE', 'S', 2024, 'entry'),
  M('Galaxy S23 Ultra', 'S', 2023, 'flag'), M('Galaxy S23+', 'S', 2023, 'high'), M('Galaxy S23', 'S', 2023, 'base'), M('Galaxy S23 FE', 'S', 2023, 'entry'),
  M('Galaxy S22 Ultra', 'S', 2022, 'flag'), M('Galaxy S22+', 'S', 2022, 'high'), M('Galaxy S22', 'S', 2022, 'base'),
  M('Galaxy S21 Ultra', 'S', 2021, 'flag'), M('Galaxy S21+', 'S', 2021, 'high'), M('Galaxy S21', 'S', 2021, 'base'), M('Galaxy S21 FE', 'S', 2021, 'entry'),
  M('Galaxy S20 Ultra', 'S', 2020, 'flag'), M('Galaxy S20+', 'S', 2020, 'high'), M('Galaxy S20', 'S', 2020, 'base'), M('Galaxy S20 FE', 'S', 2020, 'entry'),
  M('Galaxy S10+', 'S', 2019, 'high'), M('Galaxy S10', 'S', 2019, 'base'), M('Galaxy S10e', 'S', 2019, 'entry'),
  M('Galaxy S26 FE', 'S', 2026, 'entry'), M('Galaxy Z Fold8 Ultra', 'Z', 2026, 'flag'), M('Galaxy Z Fold8', 'Z', 2026, 'flag'), M('Galaxy Z Flip8', 'Z', 2026, 'high'),
  M('Galaxy Z Fold7', 'Z', 2025, 'flag'), M('Galaxy Z Flip7', 'Z', 2025, 'high'), M('Galaxy Z Flip7 FE', 'Z', 2025, 'base'),
  M('Galaxy Z Fold6', 'Z', 2024, 'flag'), M('Galaxy Z Flip6', 'Z', 2024, 'high'),
  M('Galaxy Z Fold5', 'Z', 2023, 'flag'), M('Galaxy Z Flip5', 'Z', 2023, 'high'),
  M('Galaxy Z Fold4', 'Z', 2022, 'flag'), M('Galaxy Z Flip4', 'Z', 2022, 'high'),
  M('Galaxy Z Fold3', 'Z', 2021, 'flag'), M('Galaxy Z Flip3', 'Z', 2021, 'high'),
  M('Galaxy A57', 'A', 2026, 'entry'), M('Galaxy A37', 'A', 2026, 'entry'),
  M('Galaxy A56', 'A', 2025, 'entry'), M('Galaxy A36', 'A', 2025, 'entry'), M('Galaxy A26', 'A', 2025, 'entry'), M('Galaxy A16', 'A', 2025, 'entry'),
  M('Galaxy A55', 'A', 2024, 'entry'), M('Galaxy A35', 'A', 2024, 'entry'), M('Galaxy A25', 'A', 2024, 'entry'), M('Galaxy A15', 'A', 2024, 'entry'),
  M('Galaxy A54', 'A', 2023, 'entry'), M('Galaxy A34', 'A', 2023, 'entry'), M('Galaxy A24', 'A', 2023, 'entry'), M('Galaxy A14', 'A', 2023, 'entry'),
  M('Galaxy A73', 'A', 2022, 'entry'), M('Galaxy A53', 'A', 2022, 'entry'), M('Galaxy A33', 'A', 2022, 'entry'), M('Galaxy A23', 'A', 2022, 'entry'),
  M('Galaxy A72', 'A', 2021, 'entry'), M('Galaxy A52s', 'A', 2021, 'entry'), M('Galaxy A52', 'A', 2021, 'entry'), M('Galaxy A32', 'A', 2021, 'entry'),
  M('Galaxy A71', 'A', 2020, 'entry'), M('Galaxy A51', 'A', 2019, 'entry'),
  M('Galaxy A27', 'A', 2026, 'entry'), M('Galaxy A17', 'A', 2025, 'entry'), M('Galaxy A07', 'A', 2025, 'entry'), M('Galaxy A06', 'A', 2024, 'entry'),
  M('Galaxy A05s', 'A', 2023, 'entry'), M('Galaxy A05', 'A', 2023, 'entry'), M('Galaxy A13', 'A', 2022, 'entry'), M('Galaxy A04s', 'A', 2022, 'entry'), M('Galaxy A04e', 'A', 2022, 'entry'), M('Galaxy A04', 'A', 2022, 'entry'), M('Galaxy A03', 'A', 2022, 'entry'),
  M('Galaxy A22s', 'A', 2021, 'entry'), M('Galaxy A22', 'A', 2021, 'entry'), M('Galaxy A03s', 'A', 2021, 'entry'),

];

// "Galaxy S24 Ultra (SM-S928B)" / "Galaxy A55 5G" → "Galaxy S24 Ultra" / "Galaxy A55"
export const normalize = (name) => String(name || '').replace(/\s*\(.*\)$/, '').replace(/\s+5G$/i, '').trim();
export const vfFind = (name) => VF_MODELS.find((m) => m.name.toLowerCase() === normalize(name).toLowerCase()) || null;
export const generation = (m) => CURRENT_YEAR - m.year; // 1 = N-1
// the current generation (N: S26, Z Fold8 / Flip8, FE …) is included: unlikely to be traded in, but it must be selectable and recognised
export const eligible = (m) => !!m && generation(m) >= 0 && generation(m) <= SERIES_WINDOW[m.series];

const TOP_STORAGE = { flag: '1 TB', high: '512 GB', base: '256 GB', entry: '128 GB' };
// "up to": the phone version with the most storage and no damage
export const maxValue = (m) => value({ year: m.year, tier: m.tier }, { storage: TOP_STORAGE[m.tier] });

const ALL_STORAGE = ['128 GB', '256 GB', '512 GB', '1 TB'];
// storage versions this model can have, up to its top version
export const storageOptions = (m) => ALL_STORAGE.slice(0, ALL_STORAGE.indexOf(TOP_STORAGE[m.tier]) + 1);
// "up to" for a chosen storage size (no damage assumed); no size = the top version
export const valueFor = (m, storage) => (storage ? value({ year: m.year, tier: m.tier }, { storage }) : maxValue(m));

export const ELIGIBLE = VF_MODELS.filter(eligible);
export const POPULAR = ['Galaxy S25 Ultra', 'Galaxy Z Flip7', 'Galaxy A56', 'Galaxy S24'];
// the default list on the picker: newest S, Z and A models that are not already a "popular" chip
export const NEWEST = ['S', 'Z', 'A', 'S'].map((ser, i, a) => {
  const n = a.slice(0, i).filter((x) => x === ser).length;
  return ELIGIBLE.filter((m) => m.series === ser && !POPULAR.includes(m.name)).sort((x, y) => y.year - x.year)[n];
});

// ---- Samsung model code → marketing name (full list in samsung-codes.js; detect.js knows only a handful)
const CODES = SAMSUNG_CODES;
// name from the UA-CH model, then from the "SM-xxxx" token Samsung Internet still puts in the user agent
export function samsungName(model, ua) {
  for (const src of [model, ua]) {
    const c = String(src || '').match(/SM-([A-Z]\d{3})/);
    if (c && CODES[c[1]]) return CODES[c[1]];
  }
  return null;
}
export const samsungCode = (model, ua) => (String(model || ua || '').match(/SM-[A-Z]\d{3}\w*/) || [null])[0];
