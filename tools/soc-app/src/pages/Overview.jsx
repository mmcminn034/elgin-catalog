import { Link } from 'react-router-dom'
import { Siren, Timer, Wrench, Gauge, Bot, ShieldBan, ChevronRight, Lock, Clock, UserCheck, CheckCircle2 } from 'lucide-react'
import { useStore } from '../store.jsx'
import Kpi from '../components/Kpi.jsx'
import { TrendChart, SeverityDonut, TacticBars } from '../components/ChartsLazy.jsx'
import { Card, PageHeader, Severity, Status, EmptyState, CtaBand } from '../components/ui.jsx'
import { trendSeries, riskColor } from '../data/sample.js'
import { BOTS } from '../data/bots.js'
import { botState, STATUS_LABEL, STATUS_CLS } from '../data/botstate.js'
import { BotIcon } from '../components/BotIcon.jsx'
import { TenantBadge, PlanBadge } from '../components/TenantSwitcher.jsx'
import { fmtAge } from '../lib/hooks.js'
import ActivityList from '../components/ActivityList.jsx'
import { OverviewValueStrip } from '../components/Marketing.jsx'
import { useRisks } from '../risks-store.jsx'
import { RatingBadge } from '../components/RiskUI.jsx'
import { scoreOf, isOpen } from '../data/risks.js'

function TopRisks({ tid }) {
  const { getRisks, openRisk } = useRisks()
  const top = getRisks(tid).filter(isOpen).sort((a, b) => scoreOf(b.likelihood, b.impact) - scoreOf(a.likelihood, a.impact) || a.id.localeCompare(b.id)).slice(0, 4)
  return (
    <Card title="Top risks" id="ov-risks" action={<Link to="/risks" className="text-sm text-accent-200 hover:text-accent-100">Open Risk Register →</Link>}>
      {!top.length && <EmptyState icon={CheckCircle2} title="No open risks" action={<Link to="/risks" className="btn-ghost">Open Risk Register</Link>}>Findings your bots log will appear here.</EmptyState>}
      <ul className="grid gap-2 md:grid-cols-2">
        {top.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => openRisk(tid, r.id)} className="flex w-full flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-3 text-left hover:border-accent-400/40">
              <span className="min-w-0 flex-1"><span className="block truncate font-medium text-white">{r.title}</span><span className="text-sm text-slate-300">{r.id} · {r.owner} · {r.status}</span></span>
              <RatingBadge score={scoreOf(r.likelihood, r.impact)} />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function ValueStrip() {
  const items = [[Bot, '6 AI agents'], [Clock, '24/7 triage'], [UserCheck, 'Human-approved actions']]
  return (
    <ul aria-label="What PolForge Virtual SOC delivers" className="mb-6 flex flex-wrap gap-2 sm:gap-3">
      {items.map(([I, t]) => <li key={t} className="inline-flex items-center gap-2 rounded-full border border-accent-400/30 bg-accent-400/10 px-4 py-1.5 font-medium text-accent-100"><I size={17} aria-hidden="true" />{t}</li>)}
    </ul>
  )
}

function KpiRow({ k }) {
  return (
    <section aria-labelledby="kpi-h" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      <h2 id="kpi-h" className="sr-only">Key metrics</h2>
      <Kpi label="Open alerts" value={k.open} prev={k.prev.open} lowerIsBetter icon={Siren} spark={k.sparkOpen} />
      <Kpi label="Mean time to detect" value={k.mttd} prev={k.prev.mttd} unit=" min" lowerIsBetter icon={Timer} spark={k.sparkMttd} />
      <Kpi label="Mean time to respond" value={k.mttr} prev={k.prev.mttr} unit=" min" lowerIsBetter icon={Wrench} spark={k.sparkMttr} />
      <Kpi label="Risk score" value={k.risk} prev={k.prev.risk} lowerIsBetter icon={Gauge} display={(v) => Math.round(v) + '/100'} spark={k.sparkRisk} />
      <Kpi label="Bots active" value={k.bots} icon={Bot} display={(v) => Math.round(v) + ' / 6'} />
      <Kpi label="Threats blocked (7d)" value={k.blocked} prev={k.prev.blocked} icon={ShieldBan} spark={k.sparkBlocked} />
    </section>
  )
}

const kpisFor = (t) => {
  const tr = t.trend.map((d) => d[0] + d[1] + d[2] + d[3])
  return { open: t.openCount, mttd: t.kpis.mttd, mttr: t.kpis.mttr, risk: t.risk, bots: t.kpis.botsActive, blocked: t.kpis.blocked, prev: t.prev,
    sparkOpen: tr, sparkMttd: [t.prev.mttd, t.prev.mttd - 1, t.kpis.mttd + 3, t.kpis.mttd + 1, t.kpis.mttd + 2, t.kpis.mttd], sparkMttr: [t.prev.mttr, t.prev.mttr - 6, t.kpis.mttr + 9, t.kpis.mttr + 4, t.kpis.mttr],
    sparkRisk: [t.prev.risk, t.prev.risk + 2, t.risk - 3, t.risk + 1, t.risk], sparkBlocked: tr.map((x, i) => x * 9 + i * 4) }
}

function MsspView() {
  const { tenants, setTenantId } = useStore()
  const sum = (f) => tenants.reduce((s, t) => s + f(t), 0)
  const all = { open: sum((t) => t.openCount), mttd: Math.round(sum((t) => t.kpis.mttd) / tenants.length), mttr: Math.round(sum((t) => t.kpis.mttr) / tenants.length), risk: Math.round(sum((t) => t.risk) / tenants.length), bots: 6, blocked: sum((t) => t.kpis.blocked),
    prev: { open: sum((t) => t.prev.open), mttd: Math.round(sum((t) => t.prev.mttd) / tenants.length), mttr: Math.round(sum((t) => t.prev.mttr) / tenants.length), risk: Math.round(sum((t) => t.prev.risk) / tenants.length), blocked: sum((t) => t.prev.blocked) } }
  const alerts = tenants.flatMap((t) => t.alerts)
  return (
    <>
      <PageHeader title="All tenants" subtitle="MSSP view: a cross-tenant summary. Open a tenant to work inside its isolated scope." />
      <OverviewValueStrip />
      <KpiRow k={all} />
      <Card title="Tenant summary" id="mssp-title" className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <caption className="sr-only">Summary of each tenant</caption>
            <thead className="text-sm text-slate-300"><tr>{['Tenant', 'Plan', 'Risk', 'Open alerts', 'Critical', 'MTTD', 'MTTR', 'Coverage gaps', ''].map((h, i) => <th key={i} scope="col" className="border-b border-white/10 py-2 pr-3 font-medium">{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
            <tbody>
              {tenants.map((t) => (
                <tr key={t.id} className="border-b border-white/5">
                  <th scope="row" className="py-3 pr-3 font-medium text-white"><span className="flex items-center gap-2"><TenantBadge t={t} size={28} />{t.name}<Lock size={13} className="text-slate-300" aria-label="isolated" /></span></th>
                  <td className="pr-3"><PlanBadge plan={t.plan} /></td>
                  <td className="pr-3"><span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: riskColor(t.risk) }} aria-hidden="true" />{t.risk} · {t.riskLabel}</span></td>
                  <td className="pr-3 tabular-nums">{t.openCount}</td>
                  <td className="pr-3 tabular-nums">{t.critical}</td>
                  <td className="pr-3 tabular-nums">{t.kpis.mttd} min</td>
                  <td className="pr-3 tabular-nums">{t.kpis.mttr} min</td>
                  <td className="pr-3 tabular-nums">{Object.values(t.coverage).filter((v) => v === 'gap').length}</td>
                  <td><button type="button" className="btn-ghost px-3 py-1 text-sm" onClick={() => setTenantId(t.id)} aria-label={'Open ' + t.name}>Open <ChevronRight size={15} aria-hidden="true" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-300"><Lock size={14} aria-hidden="true" />Each tenant's records are separated by row-level security; this summary shows aggregates only.</p>
      </Card>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Open alerts by severity (all tenants)" id="mssp-sev"><SeverityDonut alerts={alerts} /></Card>
        <Card title="ATT&CK tactics seen (all tenants)" id="mssp-tac"><TacticBars alerts={alerts} /></Card>
      </div>
    </>
  )
}

export default function Overview() {
  const { tenant, tenantId, openAlert, setChatBot } = useStore()
  if (tenantId === 'all') return <MsspView />
  const t = tenant
  const top = t.alerts.filter((a) => a.status !== 'Closed').slice(0, 5)
  return (
    <>
      <PageHeader title={'Good evening, ' + t.name} subtitle="AI SOC Agents That Work Like Your Best Analysts — here is your security posture right now.">
        <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-200"><span className="live-dot h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />6 agents on watch · sample data</span>
      </PageHeader>
      <ValueStrip />
      <OverviewValueStrip />
      <KpiRow k={kpisFor(t)} />
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Alert trend · last 7 days" id="ov-trend" className="xl:col-span-2"><TrendChart data={trendSeries(t)} /></Card>
        <Card title="Open alerts by severity" id="ov-sev"><SeverityDonut alerts={t.alerts} /></Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Priority alerts" id="ov-pri" className="xl:col-span-2" action={<Link to="/alerts" className="text-sm text-accent-200 hover:text-accent-100">View all alerts →</Link>}>
          {!top.length && <EmptyState icon={CheckCircle2} title="All clear" action={<Link to="/alerts" className="btn-ghost">Review alert history</Link>}>No open alerts right now. Your agents keep watching and will list new ones here.</EmptyState>}
          <ul className="divide-y divide-white/5">
            {top.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => openAlert(a)} className="flex w-full flex-wrap items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-white/5">
                  <Severity s={a.severity} />
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium text-white">{a.title}</span><span className="text-sm text-slate-300">{a.id} · {a.techniques[0]} · {fmtAge(a.ageMin)} ago</span></span>
                  <Status s={a.status} />
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="ATT&CK tactics in open alerts" id="ov-tac"><TacticBars alerts={t.alerts.filter((a) => a.status !== 'Closed')} /></Card>
      </div>
      <div className="mt-6"><TopRisks tid={t.id} /></div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Your bot team" id="ov-bots" className="xl:col-span-2" action={<Link to="/bots" className="text-sm text-accent-200 hover:text-accent-100">Open Bot Team →</Link>}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {BOTS.map((b) => {
              const s = botState(b, t)
              return (
                <li key={b.id}>
                  <button type="button" onClick={() => setChatBot(b.id)} className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left hover:border-accent-400/40">
                    <BotIcon bot={b} size={38} />
                    <span className="min-w-0 flex-1"><span className="block font-medium text-white"><span className="sr-only">Chat with </span>{b.name}</span><span className="block truncate text-sm text-slate-300">{s.task}</span></span>
                    <span className={'rounded-md border px-2 py-0.5 text-sm ' + STATUS_CLS[s.status]}>{STATUS_LABEL[s.status]}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
        <Card title="Live activity" id="ov-live" action={<Link to="/activity" className="text-sm text-accent-200 hover:text-accent-100">All activity →</Link>}><ActivityList limit={7} /></Card>
      </div>
      <CtaBand id="ov-cta" className="mt-6" />
    </>
  )
}
