// Illustrative example figures, US 2026 market estimates, not a quote. Supplied by PolForge LLC.
// Fully loaded = base x 1.3, rounded to the nearest $5k.
export const ILLUSTRATIVE = 'Illustrative example figures, US 2026 market estimates, not a quote'
export const LOAD = 1.3
export const round5 = (n) => Math.round(n / 5000) * 5000

export const ROLES = [
  { id: 'ciso', role: 'CISO', base: [200000, 400000], plus: true },
  { id: 'analyst', role: 'SOC Analyst (Tier 2)', base: [85000, 125000] },
  { id: 'hunter', role: 'Threat Hunter', base: [120000, 160000] },
  { id: 'detection', role: 'Detection Engineer', base: [120000, 160000] },
  { id: 'redteam', role: 'Red Team / Pen Tester', base: [100000, 150000] },
  { id: 'compliance', role: 'Compliance / GRC', base: [100000, 150000] },
].map((r) => ({
  ...r,
  loaded: [round5(r.base[0] * LOAD), round5(r.base[1] * LOAD)],
  midpoint: ((r.base[0] + r.base[1]) / 2) * LOAD,
}))

export const TOTAL_BASE = ROLES.reduce((a, r) => [a[0] + r.base[0], a[1] + r.base[1]], [0, 0])
export const TOTAL_LOADED = ROLES.reduce((a, r) => [a[0] + r.loaded[0], a[1] + r.loaded[1]], [0, 0])
export const MSSP = { month: [2000, 7000], year: [24000, 84000] }

export const k = (n) => '$' + Math.round(n / 1000).toLocaleString('en-US') + 'k'
export const usd = (n) => '$' + Math.round(n).toLocaleString('en-US')
export const range = (pair, plus) => k(pair[0]) + '\u2013' + k(pair[1]) + (plus ? '+' : '')
export const money = (pair, plus) => usd(pair[0]) + '\u2013' + usd(pair[1]) + (plus ? '+' : '')
