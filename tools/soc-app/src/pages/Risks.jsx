import { useMemo, useState } from 'react'
import { ArrowUpDown, Search, SearchX, Lock, Plus, Download, RotateCcw, ShieldAlert, ListChecks, Timer, ClipboardCheck, ChevronRight, MessageSquare } from 'lucide-react'
import { useStore } from '../store.jsx'
import { useRisks } from '../risks-store.jsx'
import { Card, PageHeader, EmptyState, DemoNote } from '../components/ui.jsx'
import Kpi from '../components/Kpi.jsx'
import { TenantBadge, PlanBadge } from '../components/TenantSwitcher.jsx'
import { BotIcon } from '../components/BotIcon.jsx'
import { HeatMap, RatingBadge, selectCls, LIKELIHOOD, IMPACT } from '../components/RiskUI.jsx'
import { botById, BOTS } from '../data/bots.js'
import { CATEGORIES, STATUSES, OWNERS, RATINGS, scoreOf, ratingOf, isOverdue, isOpen, fmtDate, botName, risksToCsv, isoDay, todayISO } from '../data/risks.js'

const RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 }

function Stat({ icon: Icon, label, value, note }) {
  return (
    <div className="glass p-4">
      <div className="flex items-center gap-2 text-slate-300"><Icon size={17} aria-hidden="true" /><h3 className="text-sm font-medium">{label}</h3></div>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-white">{value}</p>
      {note && <p className="mt-0.5 text-sm text-slate-300">{note}</p>}
    </div>
  )
}

function MsspRisks() {
  const { tenants, setTenantId } = useStore()
  const { getRisks } = useRisks()
  const rows = tenants.map((t) => {
    const open = getRisks(t.id).filter(isOpen)
    const by = Object.fromEntries(RATINGS.map((r) => [r, open.filter((x) => ratingOf(scoreOf(x.likelihood, x.impact)) === r).length]))
    return { t, open: open.length, by }
  })
  const totals = Object.fromEntries(RATINGS.map((r) => [r, rows.reduce((s, x) => s + x.by[r], 0)]))
  return (
    <>
      <PageHeader title="Risk Register" subtitle="MSSP view: open risks by rating for each tenant. Risk details stay inside each tenant's isolated register." />
      <Card title="Open risks by rating" id="rk-mssp">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <caption className="sr-only">Open risks by inherent rating for each tenant. Counts only; no risk details are shown across tenants.</caption>
            <thead className="text-sm text-slate-300"><tr><th scope="col" className="border-b border-white/10 py-2 pr-3 font-medium">Tenant</th><th scope="col" className="border-b border-white/10 py-2 pr-3 font-medium">Plan</th><th scope="col" className="border-b border-white/10 py-2 pr-3 font-medium">Open risks</th>{RATINGS.map((r) => <th key={r} scope="col" className="border-b border-white/10 py-2 pr-3 font-medium">{r}</th>)}<th scope="col" className="border-b border-white/10 py-2 font-medium"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {rows.map(({ t, open, by }) => (
                <tr key={t.id} className="border-b border-white/5">
                  <th scope="row" className="py-3 pr-3 font-medium text-white"><span className="flex items-center gap-2"><TenantBadge t={t} size={28} />{t.name}<Lock size={13} className="text-slate-300" aria-label="isolated" /></span></th>
                  <td className="pr-3"><PlanBadge plan={t.plan} /></td>
                  <td className="pr-3 tabular-nums">{open}</td>
                  {RATINGS.map((r) => <td key={r} className="pr-3 tabular-nums">{by[r]}</td>)}
                  <td><button type="button" className="btn-ghost px-3 py-1 text-sm" onClick={() => setTenantId(t.id)} aria-label={'Open register: ' + t.name}>Open register <ChevronRight size={15} aria-hidden="true" /></button></td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr className="text-slate-200"><th scope="row" className="py-3 pr-3 text-left font-semibold">All tenants</th><td /><td className="pr-3 font-semibold tabular-nums">{rows.reduce((s, x) => s + x.open, 0)}</td>{RATINGS.map((r) => <td key={r} className="pr-3 font-semibold tabular-nums">{totals[r]}</td>)}<td /></tr></tfoot>
          </table>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-300"><Lock size={14} aria-hidden="true" />Each tenant's register is separate. Choose a tenant to view, update or export its risks. This summary shows counts only. Demo data.</p>
      </Card>
    </>
  )
}

export default function Risks() {
  const { tenantId } = useStore()
  return tenantId === 'all' ? <MsspRisks /> : <Register key={tenantId} tid={tenantId} />
}

function Register({ tid }) {
  const { tenants, view, toast, setChatBot } = useStore()
  const { getRisks, openRisk, openRiskDialog, reset } = useRisks()
  const tenant = tenants.find((t) => t.id === tid)
  const all = getRisks(tid)
  const [q, setQ] = useState('')
  const [f, setF] = useState({ rating: 'all', status: 'open', category: 'all', bot: 'all', owner: 'all' })
  const [cell, setCell] = useState(null)
  const [mode, setMode] = useState('inherent')
  const [sort, setSort] = useState({ key: 'score', dir: 'desc' })
  const setFilter = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const open = all.filter(isOpen)
  const acts = all.flatMap((r) => (isOpen(r) ? r.actions : []))
  const kpi = {
    open: open.length,
    ch: open.filter((r) => ['Critical', 'High'].includes(ratingOf(scoreOf(r.likelihood, r.impact)))).length,
    overdue: acts.filter(isOverdue).length,
    plan: open.length ? Math.round((open.filter((r) => r.actions.length).length / open.length) * 100) : 0,
  }

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    const L = (r) => (mode === 'residual' ? r.resLikelihood : r.likelihood), I = (r) => (mode === 'residual' ? r.resImpact : r.impact)
    let r = all.filter((x) => (f.status === 'all' || (f.status === 'open' ? x.status !== 'Closed' : x.status === f.status))
      && (f.rating === 'all' || ratingOf(scoreOf(x.likelihood, x.impact)) === f.rating) && (f.category === 'all' || x.category === f.category)
      && (f.bot === 'all' || x.bot === f.bot) && (f.owner === 'all' || x.owner === f.owner) && (!cell || (L(x) === cell.l && I(x) === cell.i && isOpen(x))))
    if (s) r = r.filter((x) => [x.id, x.title, x.description, x.category, x.owner, x.alertId || '', botName(x.bot), ...x.frameworks, ...x.mitre].join(' ').toLowerCase().includes(s))
    const val = (x) => ({ id: x.id, title: x.title, category: x.category, score: scoreOf(x.likelihood, x.impact), residual: scoreOf(x.resLikelihood, x.resImpact), treatment: x.treatment, owner: x.owner, status: x.status, review: x.reviewDate, actions: x.actions.length })[sort.key]
    return [...r].sort((a, b) => { const p = val(a), q2 = val(b); const c = p > q2 ? 1 : p < q2 ? -1 : 0; return sort.dir === 'asc' ? c : -c })
  }, [all, q, f, cell, mode, sort])

  const cols = [['id', 'ID'], ['title', 'Risk'], ['category', 'Category'], ['score', 'Inherent'], ['residual', 'Residual'], ['treatment', 'Treatment'], ['owner', 'Owner'], ['status', 'Status'], ['review', 'Review'], ['actions', 'Actions']]
  const toggle = (k) => setSort((s) => ({ key: k, dir: s.key === k && s.dir === 'desc' ? 'asc' : 'desc' }))
  const clear = () => { setQ(''); setCell(null); setF({ rating: 'all', status: 'open', category: 'all', bot: 'all', owner: 'all' }) }

  const exportCsv = () => {
    const blob = new Blob([risksToCsv(all)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'polforge-risk-register-' + tid + '-' + todayISO() + '.csv'
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Exported ' + all.length + ' risks to CSV (demo data)', 'success')
  }
  const newRisk = () => openRiskDialog(tid, { title: '', description: '', category: 'Operational', bot: 'compliance', alertId: null, likelihood: 3, impact: 3, treatment: 'Mitigate', owner: 'IT Manager', frameworks: [], mitre: [] }, 'manual')

  return (
    <>
      <PageHeader title="Risk Register" subtitle="Track, treat and review the risks the bots find. Click a risk for details, its action plan and history.">
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={newRisk}><Plus size={17} aria-hidden="true" />New risk</button>
          <button type="button" className="btn-ghost" onClick={exportCsv}><Download size={17} aria-hidden="true" />Export CSV</button>
          <button type="button" className="btn-ghost" onClick={() => reset(tid)}><RotateCcw size={17} aria-hidden="true" />Reset demo data</button>
        </div>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-400/25 bg-accent-400/5 px-4 py-3">
        <p className="flex items-center gap-2 text-slate-100"><Lock size={16} className="text-accent-300" aria-hidden="true" />
          {view === 'owner' ? <span><TenantBadge t={tenant} size={20} /> </span> : null}
          <span><strong className="text-white">{tenant.name}</strong> register. Isolated: only {tenant.name} risks are loaded here{view === 'owner' ? '; switch tenants to see another register' : ''}.</span></p>
        <p className="flex items-center gap-2 text-slate-200"><BotIcon bot={botById('compliance')} size={24} />Steward and default reviewer: Compliance &amp; Governance
          <button type="button" className="btn-ghost !px-3 !py-1 text-sm" onClick={() => setChatBot('compliance')}><MessageSquare size={14} aria-hidden="true" />Ask</button></p>
      </div>

      <section aria-labelledby="rk-kpi" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <h2 id="rk-kpi" className="sr-only">Risk register summary</h2>
        <Stat icon={ShieldAlert} label="Open risks" value={kpi.open} />
        <Stat icon={ListChecks} label="Critical / High" value={kpi.ch} note="inherent rating" />
        <Stat icon={Timer} label="Overdue actions" value={kpi.overdue} note={kpi.overdue ? 'need attention' : 'all on track'} />
        <Stat icon={ClipboardCheck} label="With an action plan" value={kpi.plan + '%'} note="of open risks" />
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Heat map" id="rk-heat" className="xl:col-span-1"><HeatMap risks={all} mode={mode} onMode={(m) => { setMode(m); setCell(null) }} cell={cell} onCell={setCell} /></Card>
        <div className="min-w-0 xl:col-span-2">
          <div className="glass mb-4 flex flex-wrap items-end gap-3 p-4" role="search" aria-label="Filter risks">
            <label className="flex min-w-[14rem] flex-1 flex-col gap-1"><span className="label">Search</span>
              <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/60 px-3"><Search size={16} className="text-slate-300" aria-hidden="true" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, ID, alert, NIST, T-number…" className="w-full bg-transparent py-2 outline-none placeholder:text-slate-400" /></span></label>
            <label className="flex flex-col gap-1"><span className="label">Rating</span><select value={f.rating} onChange={setFilter('rating')} className={selectCls}><option value="all">All ratings</option>{RATINGS.map((r) => <option key={r}>{r}</option>)}</select></label>
            <label className="flex flex-col gap-1"><span className="label">Status</span><select value={f.status} onChange={setFilter('status')} className={selectCls}><option value="open">All open</option><option value="all">Any status</option>{STATUSES.map((r) => <option key={r}>{r}</option>)}</select></label>
            <label className="flex flex-col gap-1"><span className="label">Category</span><select value={f.category} onChange={setFilter('category')} className={selectCls}><option value="all">All categories</option>{CATEGORIES.map((r) => <option key={r}>{r}</option>)}</select></label>
            <label className="flex flex-col gap-1"><span className="label">Source bot</span><select value={f.bot} onChange={setFilter('bot')} className={selectCls}><option value="all">All bots</option>{BOTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
            <label className="flex flex-col gap-1"><span className="label">Owner</span><select value={f.owner} onChange={setFilter('owner')} className={selectCls}><option value="all">All owners</option>{OWNERS.map((r) => <option key={r}>{r}</option>)}</select></label>
            <p className="pb-2 text-slate-300" aria-live="polite">{rows.length} risk{rows.length === 1 ? '' : 's'}{cell ? ' · cell L' + cell.l + ' × I' + cell.i : ''}</p>
            {(cell || q || f.rating !== 'all' || f.category !== 'all' || f.bot !== 'all' || f.owner !== 'all' || f.status !== 'open') && <button type="button" className="btn-ghost !py-1.5 text-sm" onClick={clear}>Clear filters</button>}
          </div>
          <p className="mb-2 text-sm text-slate-300">Likelihood scale: {LIKELIHOOD.map((l, i) => (i + 1) + ' ' + l).join(', ')}. Impact scale: {IMPACT.map((l, i) => (i + 1) + ' ' + l).join(', ')}.</p>
        </div>
      </div>

      <div className="glass mt-2 overflow-x-auto" role="region" aria-label="Risk table" tabIndex={0}>
        <table className="w-full min-w-[1080px] text-left">
          <caption className="sr-only">Risks in the {tenant.name} register. Column headers sort the table; the risk title opens its details.</caption>
          <thead>
            <tr className="text-sm text-slate-300">
              {cols.map(([k, l]) => (
                <th key={k} scope="col" aria-sort={sort.key === k ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className="border-b border-white/10 px-4 py-3 font-medium">
                  <button type="button" onClick={() => toggle(k)} className="inline-flex items-center gap-1 hover:text-white">{l}<ArrowUpDown size={14} aria-hidden="true" /></button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const od = r.actions.filter(isOverdue).length
              return (
                <tr key={r.id} className="border-b border-white/5 align-top hover:bg-white/5">
                  <td className="mono whitespace-nowrap px-4 py-3 text-sm text-slate-200">{r.id}</td>
                  <td className="max-w-sm px-4 py-3"><button type="button" onClick={() => openRisk(tid, r.id)} className="text-left font-medium text-white underline decoration-accent-400/40 underline-offset-2 hover:text-accent-100" aria-label={'Open ' + r.id + ' ' + r.title}>{r.title}</button>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-300">{botName(r.bot)}{r.alertId ? ' · ' + r.alertId : ''}</p></td>
                  <td className="px-4 py-3 text-slate-200">{r.category}</td>
                  <td className="px-4 py-3"><RatingBadge score={scoreOf(r.likelihood, r.impact)} /></td>
                  <td className="px-4 py-3"><RatingBadge score={scoreOf(r.resLikelihood, r.resImpact)} /></td>
                  <td className="px-4 py-3 text-slate-200">{r.treatment}</td>
                  <td className="px-4 py-3 text-slate-200">{r.owner}</td>
                  <td className="px-4 py-3"><span className="whitespace-nowrap rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-sm text-slate-100">{r.status}</span></td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-200">{fmtDate(r.reviewDate)}</td>
                  <td className="px-4 py-3 text-sm text-slate-200">{r.actions.length}{od > 0 && <span className="ml-1 font-semibold text-red-200">· {od} overdue</span>}</td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={10}><EmptyState icon={SearchX} title="No risks match these filters" action={<button type="button" className="btn-primary" onClick={clear}>Clear filters</button>}>Try a different search or clear the filters to see all open risks.</EmptyState></td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-300">Sample risks are illustrative demo data, kept in this browser tab. Ratings: 1–4 Low, 5–9 Medium, 10–14 High, 15–25 Critical (likelihood × impact).</p>
      <DemoNote className="mt-1" />
    </>
  )
}
