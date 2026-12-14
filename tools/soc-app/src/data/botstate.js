// Per-tenant bot status, current task and stats (simulated, derived from the tenant's sample alerts).
const TASKS = {
  ciso: (t) => 'Preparing the weekly risk brief for ' + t.name,
  analyst: (t, a) => a ? 'Triaging ' + a.id + ' — ' + a.title : 'Watching the queue',
  hunter: () => 'Hunting: identity anomalies across 30 days',
  redteam: (t) => t.plan === 'Starter' ? 'Idle — next simulation scheduled Friday' : 'Validating conditional access controls',
  detection: () => 'Tuning "Impossible travel" to cut false positives',
  compliance: () => 'Mapping controls to NIST CSF 2.0',
}
export function botState(bot, tenant) {
  const open = tenant.alerts.filter((a) => a.status !== 'Closed')
  const mine = open.filter((a) => a.assignee === bot.id)
  const crit = open.find((a) => a.severity === 'critical') || open[0]
  const idle = tenant.plan === 'Starter' && (bot.id === 'redteam' || bot.id === 'detection')
  const status = idle ? 'standby' : mine.length > 1 || (bot.id === 'analyst' && crit) ? 'busy' : 'online'
  const seed = (tenant.users + bot.id.length * 37) % 50
  return {
    status, task: TASKS[bot.id](tenant, crit), assigned: mine.length,
    stats: [
      { k: 'Tasks today', v: String(8 + seed + mine.length * 3) },
      { k: 'Avg handling', v: (2 + (seed % 7)) + ' min' },
      { k: 'Handed to humans', v: String(1 + (seed % 4)) },
    ],
  }
}
export const STATUS_LABEL = { online: 'Online', busy: 'Working', standby: 'Standby' }
export const STATUS_CLS = { online: 'text-emerald-200 border-emerald-300/40 bg-emerald-400/10', busy: 'text-yellow-100 border-yellow-300/40 bg-yellow-400/10', standby: 'text-slate-300 border-slate-400/30 bg-slate-400/10' }
