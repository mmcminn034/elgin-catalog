import { useMemo, useState } from 'react'
import { ArrowUpDown, Search, SearchX } from 'lucide-react'
import { useStore } from '../store.jsx'
import { PageHeader, Severity, Status, EmptyState } from '../components/ui.jsx'
import { techName } from '../data/mitre.js'
import { botById } from '../data/bots.js'
import { fmtAge } from '../lib/hooks.js'
import { TenantBadge } from '../components/TenantSwitcher.jsx'

const SEV = { critical: 4, high: 3, medium: 2, low: 1 }
const STATUSES = ['New', 'Investigating', 'Contained', 'Escalated', 'Closed']

export default function Alerts() {
  const { alerts, openAlert, tenantId, tenants } = useStore()
  const [q, setQ] = useState('')
  const [sev, setSev] = useState('all')
  const [st, setSt] = useState('open')
  const [sort, setSort] = useState({ key: 'severity', dir: 'desc' })
  const all = tenantId === 'all'

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    let r = alerts.filter((a) => (sev === 'all' || a.severity === sev) && (st === 'all' || (st === 'open' ? a.status !== 'Closed' : a.status === st)))
    if (s) r = r.filter((a) => [a.id, a.title, a.source, a.status, ...a.techniques, ...a.techniques.map(techName), botById(a.assignee).name].join(' ').toLowerCase().includes(s))
    const val = (a) => sort.key === 'severity' ? SEV[a.severity] : sort.key === 'age' ? a.ageMin : sort.key === 'technique' ? a.techniques[0] : sort.key === 'assignee' ? botById(a.assignee).name : a[sort.key]
    return [...r].sort((a, b) => { const x = val(a), y = val(b); const c = x > y ? 1 : x < y ? -1 : 0; return sort.dir === 'asc' ? c : -c })
  }, [alerts, q, sev, st, sort])

  const cols = [['severity', 'Severity'], ['title', 'Title'], ['source', 'Source'], ['technique', 'MITRE ATT&CK'], ['status', 'Status'], ['assignee', 'Assignee bot'], ['age', 'Age']]
  const toggle = (k) => setSort((s) => ({ key: k, dir: s.key === k && s.dir === 'desc' ? 'asc' : 'desc' }))

  return (
    <>
      <PageHeader title="Alerts" subtitle={all ? 'All tenants · each row stays inside its own tenant scope' : 'Triaged by your Cyber Analyst bot. Click a row for evidence, MITRE mapping and actions.'} />
      <div className="glass mb-4 flex flex-wrap items-end gap-3 p-4" role="search" aria-label="Filter alerts">
        <label className="flex min-w-[16rem] flex-1 flex-col gap-1"><span className="label">Search</span>
          <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/60 px-3"><Search size={16} className="text-slate-300" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, ID, T-number, source, bot…" className="w-full bg-transparent py-2 outline-none placeholder:text-slate-400" /></span>
        </label>
        <label className="flex flex-col gap-1"><span className="label">Severity</span>
          <select value={sev} onChange={(e) => setSev(e.target.value)} className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2">
            <option value="all">All severities</option>{Object.keys(SEV).map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select></label>
        <label className="flex flex-col gap-1"><span className="label">Status</span>
          <select value={st} onChange={(e) => setSt(e.target.value)} className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2">
            <option value="open">All open</option><option value="all">Any status</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <p className="pb-2 text-slate-300" aria-live="polite">{rows.length} alert{rows.length === 1 ? '' : 's'}</p>
      </div>

      <div className="glass overflow-x-auto">
        <table className="w-full min-w-[980px] text-left">
          <caption className="sr-only">Alerts. Column headers sort the table; each row opens alert details.</caption>
          <thead>
            <tr className="text-sm text-slate-300">
              {all && <th scope="col" className="border-b border-white/10 px-4 py-3 font-medium">Tenant</th>}
              {cols.map(([k, l]) => (
                <th key={k} scope="col" aria-sort={sort.key === k ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className="border-b border-white/10 px-4 py-3 font-medium">
                  <button type="button" onClick={() => toggle(k)} className="inline-flex items-center gap-1 hover:text-white">{l}<ArrowUpDown size={14} aria-hidden="true" /></button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const t = tenants.find((x) => x.id === a.tenantId)
              return (
                <tr key={a.tenantId + a.id} onClick={() => openAlert(a)} className="cursor-pointer border-b border-white/5 transition-colors hover:bg-accent-400/5" data-testid="alert-row">
                  {all && <td className="px-4 py-3"><span className="flex items-center gap-2"><TenantBadge t={t} size={22} />{t.name}</span></td>}
                  <td className="px-4 py-3"><Severity s={a.severity} /></td>
                  <td className="max-w-[22rem] px-4 py-3">
                    <button type="button" className="text-left font-medium text-white hover:text-accent-100" onClick={(e) => { e.stopPropagation(); openAlert(a) }}>{a.title}</button>
                    <span className="mono block text-sm text-slate-300">{a.id}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-200">{a.source}</td>
                  <td className="px-4 py-3"><span className="mono text-accent-100">{a.techniques[0]}</span><span className="block max-w-[14rem] truncate text-sm text-slate-300">{techName(a.techniques[0])}</span></td>
                  <td className="px-4 py-3"><Status s={a.status} /></td>
                  <td className="px-4 py-3 text-slate-200">{botById(a.assignee).name}</td>
                  <td className="px-4 py-3 tabular-nums text-slate-200">{fmtAge(a.ageMin)}</td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={8}><EmptyState icon={SearchX} title="No alerts match these filters" action={<button type="button" className="btn-primary" onClick={() => { setQ(''); setSev('all'); setSt('open') }}>Clear filters</button>}>Try a different search, severity or status, or clear the filters to see all open alerts.</EmptyState></td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
