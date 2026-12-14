// Simulated sample data for three fictional tenants. Every figure here is illustrative demo data.
import { TEMPLATES } from './templates.js'
import { TECHNIQUES } from './mitre.js'

const CTX = {
  acme: { domain: 'acmecorp.example', short: 'acme', lookalike: 'acmec0rp.example', users: ['j.rivera', 'm.chen', 'k.patel', 'd.okafor', 's.nguyen', 'l.brooks'], hosts: ['ACME-LT-0412', 'ACME-WS-1187', 'ACME-FS-02', 'ACME-SRV-DC1', 'ACME-RDS-01'], ip1: '203.0.113.47', ip2: '198.51.100.23', ip3: '192.0.2.181', country: 'Romania', city: 'Austin', sprayCount: 41, t1: '2026-12-13 06:41Z', t2: '2026-12-13 08:13Z', t3: '2026-12-13 09:02Z', t4: '2026-12-12 22:17Z' },
  globex: { domain: 'globex.example', short: 'globex', lookalike: 'gl0bex-billing.example', users: ['a.morgan', 'r.santos', 't.walker', 'p.ivanova', 'h.kim', 'e.fischer'], hosts: ['GLX-LT-2231', 'GLX-WS-0098', 'GLX-FS-FIN', 'GLX-SRV-APP3', 'GLX-JUMP-01'], ip1: '198.51.100.140', ip2: '203.0.113.9', ip3: '192.0.2.66', country: 'Brazil', city: 'Chicago', sprayCount: 118, t1: '2026-12-13 03:12Z', t2: '2026-12-13 07:55Z', t3: '2026-12-13 10:20Z', t4: '2026-12-13 01:40Z' },
  initech: { domain: 'initech.example', short: 'initech', lookalike: 'lnitech.example', users: ['b.lumbergh', 'p.gibbons', 'm.bolton', 's.nagheenanajar', 'j.smykowski', 'n.tsao'], hosts: ['INI-LT-0007', 'INI-WS-0333', 'INI-FS-01', 'INI-SRV-SQL1', 'INI-TS-01'], ip1: '192.0.2.200', ip2: '198.51.100.77', ip3: '203.0.113.120', country: 'Vietnam', city: 'Dallas', sprayCount: 17, t1: '2026-12-13 05:05Z', t2: '2026-12-13 09:30Z', t3: '2026-12-13 11:44Z', t4: '2026-12-12 19:08Z' },
}

// [template, severity, status, assignee bot, age in minutes]
const PICKS = {
  acme: [['spray', 'critical', 'New', 'analyst', 12], ['phish', 'high', 'Investigating', 'analyst', 34], ['mfa', 'high', 'New', 'hunter', 58], ['powershell', 'high', 'Contained', 'analyst', 125], ['forwarding', 'medium', 'Investigating', 'hunter', 190], ['travel', 'medium', 'New', 'analyst', 240], ['exploit', 'low', 'Closed', 'detection', 400], ['rdp', 'medium', 'New', 'redteam', 520]],
  globex: [['ransomware', 'critical', 'Contained', 'analyst', 7], ['lsass', 'critical', 'Investigating', 'hunter', 21], ['role', 'high', 'New', 'analyst', 44], ['logs', 'high', 'Investigating', 'detection', 80], ['spray', 'high', 'Investigating', 'hunter', 150], ['token', 'medium', 'New', 'analyst', 230], ['exfil', 'medium', 'Escalated', 'ciso', 300], ['phish', 'medium', 'Closed', 'analyst', 610], ['travel', 'low', 'Closed', 'analyst', 900]],
  initech: [['phish', 'medium', 'New', 'analyst', 26], ['travel', 'low', 'Investigating', 'analyst', 95], ['token', 'medium', 'Closed', 'analyst', 260], ['exploit', 'low', 'Closed', 'detection', 480], ['spray', 'low', 'Closed', 'hunter', 700]],
}

// Coverage gaps per tenant (techniques with no detection rule). Techniques with alerts count as "detected".
const GAPS = {
  acme: ['T1047', 'T1136.003', 'T1550.001', 'T1087.004', 'T1534', 'T1048', 'T1490'],
  globex: ['T1133', 'T1047', 'T1562.001', 'T1069.003', 'T1087.004', 'T1534', 'T1213.002', 'T1048', 'T1528'],
  initech: ['T1047', 'T1069.003', 'T1048', 'T1490'],
}

export const TENANTS = [
  { id: 'acme', name: 'Acme Corp', initials: 'AC', plan: 'Pro', industry: 'Manufacturing', users: 820, color: '#e0a15a', risk: 64,
    kpis: { mttd: 14, mttr: 52, blocked: 1287, botsActive: 6 }, prev: { open: 9, mttd: 19, mttr: 71, risk: 58, blocked: 1104 },
    trend: [[1, 4, 9, 14], [0, 3, 11, 12], [2, 5, 8, 15], [1, 6, 10, 11], [0, 4, 7, 16], [1, 7, 12, 13], [1, 5, 9, 10]],
    value: { mttrReduction: 61, autoTriaged: 87, hoursSaved: 142, fpSuppressed: 1934, mttd: 14 } },
  { id: 'globex', name: 'Globex Inc', initials: 'GX', plan: 'Enterprise', industry: 'Financial services', users: 2400, color: '#f87171', risk: 81,
    kpis: { mttd: 9, mttr: 38, blocked: 4210, botsActive: 6 }, prev: { open: 6, mttd: 11, mttr: 45, risk: 72, blocked: 3870 },
    trend: [[2, 6, 12, 20], [1, 8, 15, 18], [3, 9, 13, 22], [2, 7, 16, 19], [4, 11, 14, 25], [3, 10, 18, 21], [3, 9, 15, 17]],
    value: { mttrReduction: 68, autoTriaged: 91, hoursSaved: 396, fpSuppressed: 6120, mttd: 9 } },
  { id: 'initech', name: 'Initech', initials: 'IN', plan: 'Starter', industry: 'Software', users: 140, color: '#34d399', risk: 28,
    kpis: { mttd: 22, mttr: 95, blocked: 312, botsActive: 4 }, prev: { open: 3, mttd: 27, mttr: 120, risk: 33, blocked: 280 },
    trend: [[0, 0, 2, 5], [0, 1, 1, 4], [0, 0, 3, 6], [0, 1, 2, 3], [0, 0, 1, 5], [0, 1, 2, 4], [0, 0, 1, 3]],
    value: { mttrReduction: 44, autoTriaged: 79, hoursSaved: 31, fpSuppressed: 402, mttd: 22 } },
]
export const tenantById = (id) => TENANTS.find((t) => t.id === id)
export const riskLabel = (r) => (r >= 75 ? 'High' : r >= 50 ? 'Elevated' : r >= 30 ? 'Moderate' : 'Low')
export const riskColor = (r) => (r >= 75 ? '#f87171' : r >= 50 ? '#facc15' : r >= 30 ? '#a3e635' : '#34d399')

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export function trendSeries(t) {
  return t.trend.map((d, i) => ({ day: DAYS[i], critical: d[0], high: d[1], medium: d[2], low: d[3], total: d[0] + d[1] + d[2] + d[3] }))
}

let seq = 1000
export function buildAlerts(tenantId) {
  const c = CTX[tenantId]
  return PICKS[tenantId].map(([tpl, severity, status, assignee, age], i) => {
    const d = TEMPLATES[tpl](c)
    const id = tenantId.slice(0, 2).toUpperCase() + '-' + (4800 + i * 7 + tenantId.length)
    seq++
    const timeline = [
      { at: age, who: 'Sensor', text: d.source + ' raised the detection' },
      { at: Math.max(age - 1, 0), who: 'Cyber Analyst', text: 'Auto-triage started; enrichment from identity, email and endpoint' },
      ...d.steps.map((s, k) => ({ at: Math.max(age - 2 - k * 3, 0), who: k === 2 ? 'Threat Hunter' : 'Cyber Analyst', text: s })),
    ]
    if (status === 'Contained') timeline.push({ at: Math.max(age - 15, 0), who: 'Cyber Analyst', text: 'Containment approved and applied' })
    if (status === 'Escalated') timeline.push({ at: Math.max(age - 20, 0), who: 'CISO', text: 'Escalated for business decision' })
    if (status === 'Closed') timeline.push({ at: Math.max(age - 30, 0), who: 'Cyber Analyst', text: 'Closed after remediation was verified' })
    return { id, tenantId, severity, status, assignee, ageMin: age, ...d, timeline }
  })
}

export function coverageFor(tenantId, alerts) {
  const detected = new Set(alerts.flatMap((a) => a.techniques))
  const gaps = new Set(GAPS[tenantId])
  const out = {}
  for (const id of Object.keys(TECHNIQUES)) out[id] = detected.has(id) ? 'detected' : gaps.has(id) ? 'gap' : 'covered'
  return out
}

// Background events for the live feed (simulated)
export const LIVE = {
  common: [
    ['analyst', 'Auto-triaged a benign sign-in risk event as false positive (known VPN egress)'],
    ['detection', 'Suppressed {n} duplicate alerts with an existing tuning rule'],
    ['hunter', 'Hunt query "rare parent-child process" finished: no new findings'],
    ['compliance', 'Collected evidence for control PR.AA-01 (identity management)'],
    ['ciso', 'Updated the risk register after the latest triage results'],
    ['analyst', 'Enriched a URL click with sandbox detonation: clean'],
    ['redteam', 'Re-tested a conditional access policy: control held'],
    ['detection', 'Rule "Inbox rule to external address" ran on 1 new event'],
    ['hunter', 'Checked {n} devices for the newest exploited-vulnerability IOCs: none found'],
    ['analyst', 'Prepared a URL block for {n} recipients (awaiting approval)'],
  ],
  acme: [['analyst', 'Correlated spray IP 203.0.113.47 with 2 more failed logons'], ['hunter', 'Handed off: widening the password-spray hunt to 30 days at the Analyst\'s request']],
  globex: [['analyst', 'GLX-FS-FIN remains isolated; restore awaits human approval'], ['ciso', 'Drafted the incident status note for Globex leadership']],
  initech: [['compliance', 'Initech NIST CSF profile 78% complete'], ['analyst', 'Quiet hour: 0 open critical alerts for Initech']],
}

export function seedActivity(tenantId) {
  const t = tenantById(tenantId)
  const items = [
    ['hunter', 'Completed hypothesis hunt "MFA fatigue patterns" for ' + t.name],
    ['analyst', 'Recommended containment on ' + PICKS[tenantId][0][0] + ' alert'],
    ['ciso', 'Generated the daily risk summary for ' + t.name],
    ['redteam', 'Simulation completed: 2 configuration findings noted'],
    ['detection', 'Tuned rule "Impossible travel" to cut false positives'],
    ['compliance', 'Mapped 6 new controls to NIST CSF 2.0'],
  ]
  return items.map(([bot, text], i) => ({ id: tenantId + '-seed-' + i, tenantId, bot, text, ago: (i + 1) * 4, ts: Date.now() - (i + 1) * 4 * 60000 }))
}
