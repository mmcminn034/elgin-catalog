import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, ShieldCheck, ArrowUpRight, CheckCircle2, UserCheck, ClipboardPlus, ClipboardCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { useRisks } from '../risks-store.jsx'
import { suggestFromAlert } from '../data/risks.js'
import { useDialog, fmtAge } from '../lib/hooks.js'
import { Severity, Status, Mitre, Confidence, WhyTrail, DemoNote } from './ui.jsx'
import { botById } from '../data/bots.js'
import { TenantBadge } from './TenantSwitcher.jsx'

const ACTIONS = {
  contain: { label: 'Contain', status: 'Contained', icon: ShieldCheck, cls: 'btn-primary', note: 'Containment approved', tone: 'success' },
  escalate: { label: 'Escalate', status: 'Escalated', icon: ArrowUpRight, cls: 'btn-ghost', note: 'Escalated to the CISO bot and on-call human', tone: 'warn' },
  close: { label: 'Close', status: 'Closed', icon: CheckCircle2, cls: 'btn-ghost', note: 'Closed after review', tone: 'info' },
}

function Confirm({ action, alert, onCancel, onConfirm }) {
  const ref = useDialog(true, onCancel)
  const a = ACTIONS[action]
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/60 p-4">
      <div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-desc" className="glass w-full max-w-md bg-slate-900/95 p-6">
        <h2 id="confirm-title" className="flex items-center gap-2 text-lg font-semibold text-white"><UserCheck size={20} className="text-accent-300" aria-hidden="true" />Approve: {a.label} {alert.id}?</h2>
        <p id="confirm-desc" className="mt-2 text-slate-300">
          {action === 'contain' ? 'Suggested action: ' + alert.recs[0].text + '. ' : ''}
          The bots only recommend. Nothing changes until a person approves. In this demo no real system is touched; the alert status changes to <strong className="text-white">{a.status}</strong>.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onCancel} data-autofocus>Cancel</button>
          <button type="button" className="btn-primary" onClick={onConfirm}>Approve {a.label.toLowerCase()}</button>
        </div>
      </div>
    </div>
  )
}

export default function AlertDrawer() {
  const { selAlert: a, closeAlert, updateAlert, toast, tenants, view } = useStore()
  const [pending, setPending] = useState(null)
  const risksApi = useRisks()
  const navigate = useNavigate()
  const existing = a ? risksApi.riskForAlert(a.tenantId, a.id) : null
  const ref = useDialog(!!a && !pending, () => { if (!pending) closeAlert() })
  const tenant = a ? tenants.find((t) => t.id === a.tenantId) : null

  const confirm = () => {
    const act = ACTIONS[pending]
    updateAlert(a.tenantId, a.id, act.status, act.note)
    toast(a.id + ': ' + act.note + ' — status ' + act.status, act.tone)
    setPending(null)
  }

  return (
    <AnimatePresence>
      {a && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeAlert} />
          <motion.aside ref={ref} role="dialog" aria-modal="true" aria-labelledby="drawer-title"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 260 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col border-l border-white/10 bg-slate-950/95 backdrop-blur-xl">
            <div className="flex items-start gap-3 border-b border-white/10 p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
                  <span className="mono">{a.id}</span><Severity s={a.severity} /><Status s={a.status} /><span>· {fmtAge(a.ageMin)} ago · {a.source}</span>
                </div>
                <h2 id="drawer-title" className="mt-2 text-xl font-semibold text-white">{a.title}</h2>
                {view === 'owner' && tenant && <p className="mt-1 flex items-center gap-2 text-sm text-slate-300"><TenantBadge t={tenant} size={20} /> {tenant.name} tenant</p>}
              </div>
              <button type="button" onClick={closeAlert} className="rounded-lg p-2 text-slate-200 hover:bg-white/10" aria-label="Close alert details"><X size={20} aria-hidden="true" /></button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              <section aria-labelledby="sec-analysis">
                <h3 id="sec-analysis" className="mb-2 font-semibold text-accent-100">Bot analysis <span className="text-sm font-normal text-slate-300">· {botById(a.assignee).name} · AI-suggested, analyst review required</span></h3>
                <p className="text-slate-200">{a.analysis}</p>
              </section>

              <section aria-labelledby="sec-mitre">
                <h3 id="sec-mitre" className="mb-2 font-semibold text-accent-100">MITRE ATT&CK techniques</h3>
                <ul className="space-y-1">{a.techniques.map((t) => <li key={t}><Mitre id={t} /></li>)}</ul>
              </section>

              <section aria-labelledby="sec-recs">
                <h3 id="sec-recs" className="mb-2 font-semibold text-accent-100">Recommended actions</h3>
                <ol className="space-y-3">
                  {a.recs.map((r, i) => (
                    <li key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2"><span className="text-slate-100">{i + 1}. {r.text}</span><Confidence value={r.confidence} /></div>
                      <WhyTrail why={r.why} id={a.id + '-' + i} />
                    </li>
                  ))}
                </ol>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {existing
                    ? <><span className="inline-flex items-center gap-1.5 text-slate-200"><ClipboardCheck size={17} className="text-emerald-300" aria-hidden="true" />Logged as <span className="mono font-semibold">{existing.id}</span></span>
                      <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" onClick={() => { const tid = a.tenantId, rid = existing.id; closeAlert(); navigate('/risks'); setTimeout(() => risksApi.openRisk(tid, rid), 250) }}>View in Risk Register</button></>
                    : <button type="button" className="btn-ghost" onClick={() => risksApi.openRiskDialog(a.tenantId, suggestFromAlert(a, a.assignee), 'finding')}><ClipboardPlus size={17} aria-hidden="true" />Add to Risk Register</button>}
                  <span className="text-sm text-slate-300">A person approves before anything is logged.</span>
                </div>
              </section>

              <section aria-labelledby="sec-ent">
                <h3 id="sec-ent" className="mb-2 font-semibold text-accent-100">Affected entities</h3>
                <dl className="grid gap-2 sm:grid-cols-2">
                  {a.entities.map((e, i) => <div key={i} className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"><dt className="text-sm text-slate-300">{e.type}</dt><dd className="mono break-all text-slate-100">{e.value}</dd></div>)}
                </dl>
              </section>

              <section aria-labelledby="sec-ev">
                <h3 id="sec-ev" className="mb-2 font-semibold text-accent-100">Evidence</h3>
                <ul className="space-y-2">
                  {a.evidence.map((e, i) => (
                    <li key={i}><span className="text-sm uppercase tracking-wide text-slate-300">{e.kind === 'kql' ? 'KQL query' : 'Log line'}</span>
                      <pre className="mono mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-white/10 code-block p-3 text-sm text-accent-50">{e.text}</pre></li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="sec-tl">
                <h3 id="sec-tl" className="mb-2 font-semibold text-accent-100">Timeline</h3>
                <ol className="relative space-y-3 border-l border-accent-400/30 pl-5">
                  {a.timeline.map((s, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -left-[26px] top-1.5 h-3 w-3 rounded-full border-2 border-accent-300 bg-slate-950" aria-hidden="true" />
                      <p className="text-slate-100">{s.text}</p>
                      <p className="text-sm text-slate-300">{s.who} · {s.at === 0 ? 'just now' : fmtAge(s.at) + ' ago'}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <div className="border-t border-white/10 p-4">
              <div className="flex flex-wrap gap-2">
                {Object.entries(ACTIONS).map(([k, v]) => {
                  const I = v.icon
                  return <button key={k} type="button" className={v.cls} disabled={a.status === v.status} onClick={() => setPending(k)}><I size={17} aria-hidden="true" />{v.label}</button>
                })}
              </div>
              <DemoNote className="mt-2" />
            </div>
          </motion.aside>
          {pending && <Confirm action={pending} alert={a} onCancel={() => setPending(null)} onConfirm={confirm} />}
        </div>
      )}
    </AnimatePresence>
  )
}
