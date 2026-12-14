// Feed helpers: event type tags, relative/absolute time, related alert lookup.
export const TYPES = {
  handoff: { label: 'Hand-off', cls: 'border-violet-400/40 bg-violet-400/10 text-violet-200' },
  human: { label: 'Approval', cls: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200' },
  response: { label: 'Response', cls: 'border-yellow-400/40 bg-yellow-400/10 text-yellow-200' },
  triage: { label: 'Triage', cls: 'border-accent-400/40 bg-accent-400/10 text-accent-200' },
  hunt: { label: 'Hunt', cls: 'border-violet-400/40 bg-violet-400/10 text-violet-200' },
  detection: { label: 'Detection', cls: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200' },
  report: { label: 'Report', cls: 'border-slate-400/40 bg-slate-400/10 text-slate-200' },
  test: { label: 'Simulation', cls: 'border-red-400/40 bg-red-400/10 text-red-200' },
}

export function eventType(a) {
  if (a.kind === 'handoff') return TYPES.handoff
  if (a.kind === 'human') return TYPES.human
  if (a.alertId) return TYPES.triage
  const t = (a.text || '').toLowerCase()
  if (/contain|block|revok|disable|isolat|quarantin/.test(t)) return TYPES.response
  if (/simulat|re-tested|red team/.test(t) || a.bot === 'redteam') return TYPES.test
  if (/hunt|ioc/.test(t) || a.bot === 'hunter') return TYPES.hunt
  if (/rule|tuned|tuning|suppress/.test(t) || a.bot === 'detection') return TYPES.detection
  if (/summary|risk register|control|nist|evidence|report/.test(t) || a.bot === 'compliance' || a.bot === 'ciso') return TYPES.report
  return TYPES.triage
}

export function relativeTime(ts, now) {
  const s = Math.max(0, Math.round((now - ts) / 1000))
  if (s < 60) return s + 's ago'
  if (s < 3600) return Math.floor(s / 60) + 'm ago'
  if (s < 86400) return Math.floor(s / 3600) + 'h ago'
  return Math.floor(s / 86400) + 'd ago'
}

export function absoluteTime(ts) {
  return new Date(ts).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' })
}

export function relatedAlert(a, alerts) {
  const pool = alerts.filter((x) => x.tenantId === a.tenantId)
  if (a.alertId) { const hit = pool.find((x) => x.id === a.alertId); if (hit) return hit }
  return pool.find((x) => x.id && (a.text || '').includes(x.id)) || null
}
