import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Plug, Radar, Bot, UserCheck, FileText, Check, Mail, Clock, ShieldCheck } from 'lucide-react'
import ContactButton from '../components/Contact.jsx'
import { CONTACT_URL } from '../config.js'
import VeteranBadge from '../components/VeteranBadge.jsx'
import { useStore } from '../store.jsx'
import { Card } from '../components/ui.jsx'
import { MarketingHero, CostComparison, TeamBuilder } from '../components/Marketing.jsx'
import { BOTS } from '../data/bots.js'
import { BotIcon } from '../components/BotIcon.jsx'

const FLOW = [
  { icon: Plug, t: 'Connect', d: 'Read-only connection to your identity, email and endpoint security logs.' },
  { icon: Radar, t: 'Detect', d: 'Signals are correlated and mapped to MITRE ATT&CK.' },
  { icon: Bot, t: 'Triage & hunt', d: 'Specialist agents investigate, gather evidence and score confidence.' },
  { icon: UserCheck, t: 'You approve', d: 'Every containment or change waits for a person to approve it.' },
  { icon: FileText, t: 'Report', d: 'Plain-language summaries for IT, leadership and auditors.' },
]
const PLANS = [
  { name: 'Starter', who: 'Small teams getting 24x7 eyes on alerts', f: ['Cyber Analyst + CISO agents', 'Identity and email alert triage', 'Weekly risk summary', 'ATT&CK mapping on every alert'] },
  { name: 'Pro', who: 'Growing organizations that want proactive defense', f: ['All six agents', 'Threat hunting and detection tuning', 'Red-team simulations (with approval)', 'NIST CSF 2.0 gap mapping', 'Coverage dashboard'], featured: true },
  { name: 'MSSP', who: 'Service providers managing many clients', f: ['Everything in Pro', 'Multi-tenant console with isolated tenants', 'Cross-tenant summary view', 'Per-tenant reporting'] },
]

export default function Value() {
  const { tenant, tenants, tenantId } = useStore()
  const loc = useLocation()
  const cta = useRef(null)
  useEffect(() => { if (loc.state && loc.state.cta && cta.current) { cta.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); cta.current.focus({ preventScroll: true }) } }, [loc.state])
  const t = tenant || tenants[0]
  const v = tenantId === 'all' ? null : t.value
  const [alerts, setAlerts] = useState(1500)
  const [mins, setMins] = useState(12)
  const [auto, setAuto] = useState(80)
  const [hoursPerFte, setHoursPerFte] = useState(1800)
  const hours = Math.round((alerts * 12 * mins * (auto / 100)) / 60)
  const fte = (hours / hoursPerFte).toFixed(1)
  return (
    <>
      <MarketingHero />
      <ul className="mb-6 grid gap-4 md:grid-cols-3" aria-label="Why teams choose PolForge Virtual SOC">
        {[[Clock, 'Always-on triage', 'Agents look at every alert as it arrives and prepare the next step.'], [ShieldCheck, 'Evidence behind every answer', 'Each recommendation shows its confidence, log lines and MITRE ATT&CK mapping.'], [UserCheck, 'People stay in control', 'Containment and changes wait for a human to approve them.']].map(([I, t, d]) => (
          <li key={t} className="glass flex gap-3 p-5"><I size={24} className="mt-0.5 shrink-0 text-accent-300" aria-hidden="true" /><div><h2 className="font-semibold text-white">{t}</h2><p className="mt-1 text-slate-300">{d}</p></div></li>
        ))}
      </ul>

      {v && (
        <Card title={'Example outcomes · ' + t.name} id="val-kpis" action={<span className="rounded-md border border-yellow-300/50 bg-yellow-400/10 px-2 py-0.5 text-sm text-yellow-100">Illustrative example figures</span>}>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[['MTTR reduction', v.mttrReduction + '%'], ['Alerts auto-triaged', v.autoTriaged + '%'], ['Analyst hours saved / month', v.hoursSaved], ['False positives suppressed', v.fpSuppressed.toLocaleString()], ['Mean time to detect', v.mttd + ' min']].map(([k, x]) => (
              <div key={k} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><dt className="text-sm text-slate-300">{k}</dt><dd className="mt-1 text-3xl font-semibold text-white">{x}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-slate-300">Sample data for this demo tenant. These are not real customer results.</p>
        </Card>
      )}

      <CostComparison />
      <TeamBuilder />

      <Card title="Your virtual SOC team" id="val-team" className="mt-6">
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {BOTS.map((b) => (
            <li key={b.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-3"><BotIcon bot={b} size={38} /><h3 className="font-semibold text-white">{b.name}</h3></div>
              <p className="mt-2 text-slate-200">{b.does}</p>
              <ul className="mt-2 space-y-1">{b.outcomes.map((o) => <li key={o} className="flex items-center gap-2 text-slate-300"><Check size={15} className="text-accent-300" aria-hidden="true" />{o}</li>)}</ul>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="How it works" id="val-flow" className="mt-6">
        <ol className="grid gap-4 md:grid-cols-5">
          {FLOW.map((s, i) => {
            const I = s.icon
            return <li key={s.t} className="relative rounded-xl border border-white/10 bg-white/[0.03] p-4"><span className="text-sm text-accent-200">Step {i + 1}</span><I size={24} className="mt-2 text-accent-300" aria-hidden="true" /><h3 className="mt-2 font-semibold text-white">{s.t}</h3><p className="mt-1 text-slate-300">{s.d}</p></li>
          })}
        </ol>
      </Card>

      <Card title="Hours-saved estimator" id="val-calc" className="mt-6" action={<span className="rounded-md border border-yellow-300/50 bg-yellow-400/10 px-2 py-0.5 text-sm text-yellow-100">Illustrative — enter your own numbers</span>}>
        <div className="grid gap-6 lg:grid-cols-2">
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            {[['calc-a', 'Alerts per month', alerts, setAlerts, 100, 10000, 100], ['calc-m', 'Minutes of manual triage per alert', mins, setMins, 2, 60, 1], ['calc-p', 'Share auto-triaged by agents (%)', auto, setAuto, 10, 95, 5], ['calc-h', 'Working hours per analyst per year', hoursPerFte, setHoursPerFte, 1200, 2200, 50]].map(([id, l, val, set, min, max, step]) => (
              <div key={id}><label htmlFor={id} className="label flex justify-between"><span>{l}</span><span className="tabular-nums text-white">{val.toLocaleString()}</span></label>
                <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={(e) => set(Number(e.target.value))} className="mt-1 w-full accent-accent-400" /></div>
            ))}
          </form>
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-accent-400/30 bg-accent-400/10 p-5"><p className="text-slate-200">Analyst hours saved per year</p><p className="mt-1 text-4xl font-semibold text-white tabular-nums" aria-live="polite">{hours.toLocaleString()}</p></div>
            <div className="rounded-xl border border-accent-400/30 bg-accent-400/10 p-5"><p className="text-slate-200">Equivalent analyst capacity</p><p className="mt-1 text-4xl font-semibold text-white tabular-nums" aria-live="polite">{fte} FTE</p></div>
            <p className="text-sm text-slate-300 sm:col-span-2">Formula: alerts × 12 months × minutes × share auto-triaged ÷ 60. Compare the FTE figure with what hiring that capacity would cost you. An estimate only, not a quote or a promised result.</p>
          </div>
        </div>
      </Card>

      <section aria-labelledby="plans" className="mt-6">
        <h2 id="plans" className="mb-4 text-xl font-semibold text-white">Plans</h2>
        <ul className="grid gap-5 lg:grid-cols-3">
          {PLANS.map((p) => (
            <li key={p.name} className={'glass flex flex-col p-6 ' + (p.featured ? 'border-accent-400/50 ring-1 ring-accent-400/40' : '')}>
              {p.featured && <span className="mb-2 self-start rounded-md bg-accent-400 px-2 py-0.5 text-sm font-semibold text-slate-950">Most popular</span>}
              <h3 className="text-xl font-semibold text-white">{p.name}</h3>
              <p className="mt-1 text-slate-300">{p.who}</p>
              <ul className="mt-4 flex-1 space-y-2">{p.f.map((f) => <li key={f} className="flex items-start gap-2 text-slate-200"><Check size={17} className="mt-0.5 shrink-0 text-accent-300" aria-hidden="true" />{f}</li>)}</ul>
              <p className="mt-5 font-medium text-accent-100">Contact PolForge LLC for pricing</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cta" ref={cta} tabIndex={-1} className="glass mt-6 flex flex-col items-start gap-4 bg-gradient-to-r from-accent-500/15 to-transparent p-8 outline-none md:flex-row md:items-center">
        <div className="flex-1">
          <VeteranBadge className="mb-3" />
          <h2 id="cta" className="text-2xl font-semibold text-white">Request a demo</h2>
          <p className="mt-1 text-slate-200">Contact PolForge LLC to see the agents working on your own environment and to discuss pricing. This page collects no personal data.</p>
        </div>
        {CONTACT_URL ? <ContactButton size="lg" label="Contact PolForge LLC" /> : <p className="inline-flex items-center gap-2 rounded-xl border border-accent-400/40 bg-accent-400/10 px-5 py-3 text-lg font-semibold text-accent-100"><Mail size={19} aria-hidden="true" />Contact PolForge LLC</p>}
      </section>
    </>
  )
}
