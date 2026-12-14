import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, UserCheck, Plus, ExternalLink, AlertTriangle } from 'lucide-react'
import { useStore } from '../store.jsx'
import { useRisks } from '../risks-store.jsx'
import { useDialog } from '../lib/hooks.js'
import { Severity, Status, Mitre, DemoNote } from './ui.jsx'
import { TenantBadge } from './TenantSwitcher.jsx'
import { BotIcon } from './BotIcon.jsx'
import { botById } from '../data/bots.js'
import { RatingBadge, Field, Tabs, selectCls, inputCls, LIKELIHOOD, IMPACT } from './RiskUI.jsx'
import { STATUSES, TREATMENTS, OWNERS, ACTION_STATUSES, FRAMEWORK, scoreOf, ratingOf, isOverdue, fmtDate, fmtStamp, todayISO, isoDay, botName } from '../data/risks.js'

const TABS = [{ id: 'overview', label: 'Overview' }, { id: 'actions', label: 'Action plan' }, { id: 'findings', label: 'Linked findings' }, { id: 'history', label: 'History' }]

function ConfirmChange({ risk, changes, onCancel, onConfirm }) {
  const ref = useDialog(true, onCancel)
  const closing = changes.status === 'Closed' && risk.status !== 'Closed'
  const accepting = changes.treatment === 'Accept' && risk.treatment !== 'Accept'
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/60 p-4">
      <div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="rc-title" aria-describedby="rc-desc" className="glass w-full max-w-md bg-slate-900/95 p-6">
        <h2 id="rc-title" className="flex items-center gap-2 text-lg font-semibold text-white"><UserCheck size={20} className="text-accent-300" aria-hidden="true" />Approve this change to {risk.id}?</h2>
        <p id="rc-desc" className="mt-2 text-slate-300">
          {closing && 'You are closing this risk. It will drop out of the open totals and heat map. '}
          {accepting && 'You are accepting this risk: the organization decides to live with it and review it later. '}
          Closing or accepting a risk needs a person to approve it. In this demo the change only affects this browser tab.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onCancel} data-autofocus>Cancel</button>
          <button type="button" className="btn-primary" onClick={onConfirm}>Approve change</button>
        </div>
      </div>
    </div>
  )
}

function Overview({ risk, tenantId }) {
  const { updateRisk } = useRisks()
  const { toast } = useStore()
  const [f, setF] = useState(() => pick(risk))
  const [pending, setPending] = useState(null)
  useEffect(() => { setF(pick(risk)) }, [risk.id, risk.history.length]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k) => (e) => setF({ ...f, [k]: ['likelihood', 'impact', 'resLikelihood', 'resImpact'].includes(k) ? Number(e.target.value) : e.target.value })
  const dirty = Object.keys(f).some((k) => f[k] !== risk[k])
  const inh = scoreOf(f.likelihood, f.impact), res = scoreOf(f.resLikelihood, f.resImpact)
  const apply = () => { updateRisk(tenantId, risk.id, f); toast(risk.id + ' updated', 'success'); setPending(null); setTimeout(() => { const el = document.getElementById('rf-status'); if (el) el.focus() }, 80) }
  const save = (e) => {
    e.preventDefault()
    if ((f.status === 'Closed' && risk.status !== 'Closed') || (f.treatment === 'Accept' && risk.treatment !== 'Accept')) setPending(f)
    else apply()
  }
  const nums = (id, k, names) => <select id={id} value={f[k]} onChange={set(k)} className={selectCls}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} · {names[n - 1]}</option>)}</select>
  return (
    <div className="space-y-6">
      <section aria-labelledby="ro-desc">
        <h3 id="ro-desc" className="mb-1 font-semibold text-accent-100">Description</h3>
        <p className="text-slate-200">{risk.description}</p>
      </section>
      <dl className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"><dt className="text-sm text-slate-300">Inherent risk (L × I = {risk.likelihood} × {risk.impact})</dt><dd className="mt-1"><RatingBadge score={scoreOf(risk.likelihood, risk.impact)} /></dd></div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"><dt className="text-sm text-slate-300">Residual risk ({risk.resLikelihood} × {risk.resImpact})</dt><dd className="mt-1"><RatingBadge score={scoreOf(risk.resLikelihood, risk.resImpact)} /></dd></div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"><dt className="text-sm text-slate-300">Category</dt><dd className="text-slate-100">{risk.category}</dd></div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"><dt className="text-sm text-slate-300">Source bot</dt><dd className="flex items-center gap-2 text-slate-100"><BotIcon bot={botById(risk.bot)} size={22} />{botName(risk.bot)}</dd></div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"><dt className="text-sm text-slate-300">Register steward and default reviewer</dt><dd className="text-slate-100">Compliance &amp; Governance (bot)</dd></div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"><dt className="text-sm text-slate-300">Next review</dt><dd className="text-slate-100">{fmtDate(risk.reviewDate)}</dd></div>
      </dl>
      <section aria-labelledby="ro-map">
        <h3 id="ro-map" className="mb-2 font-semibold text-accent-100">Framework mapping <span className="text-sm font-normal text-slate-300">· NIST CSF 2.0 (illustrative)</span></h3>
        <ul className="space-y-1">{risk.frameworks.map((id) => <li key={id} className="text-sm"><span className="mono font-semibold text-slate-100">{id}</span> <span className="text-slate-300">{FRAMEWORK[id] || ''}</span></li>)}{!risk.frameworks.length && <li className="text-sm text-slate-300">No mapping yet.</li>}</ul>
        {risk.mitre.length > 0 && <ul className="mt-2 space-y-1">{risk.mitre.map((t) => <li key={t}><Mitre id={t} /></li>)}</ul>}
      </section>
      <form onSubmit={save} aria-labelledby="ro-edit" className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <h3 id="ro-edit" className="mb-3 font-semibold text-accent-100">Update this risk</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Status" htmlFor="rf-status"><select id="rf-status" value={f.status} onChange={set('status')} className={selectCls}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Owner (role)" htmlFor="rf-owner"><select id="rf-owner" value={f.owner} onChange={set('owner')} className={selectCls}>{OWNERS.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Treatment" htmlFor="rf-treat"><select id="rf-treat" value={f.treatment} onChange={set('treatment')} className={selectCls}>{TREATMENTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Next review date" htmlFor="rf-review"><input id="rf-review" type="date" value={f.reviewDate} onChange={set('reviewDate')} className={inputCls} /></Field>
          <Field label="Likelihood" htmlFor="rf-l">{nums('rf-l', 'likelihood', LIKELIHOOD)}</Field>
          <Field label="Impact" htmlFor="rf-i">{nums('rf-i', 'impact', IMPACT)}</Field>
          <Field label="Residual likelihood" htmlFor="rf-rl">{nums('rf-rl', 'resLikelihood', LIKELIHOOD)}</Field>
          <Field label="Residual impact" htmlFor="rf-ri">{nums('rf-ri', 'resImpact', IMPACT)}</Field>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3" aria-live="polite">
          <span className="text-sm text-slate-300">New inherent</span><RatingBadge score={inh} /><span className="text-sm text-slate-300">New residual</span><RatingBadge score={res} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary" disabled={!dirty}>Save changes</button>
          <button type="button" className="btn-ghost" disabled={!dirty} onClick={() => setF(pick(risk))}>Discard</button>
        </div>
        <p className="mt-2 text-sm text-slate-300">Closing a risk or accepting it needs your approval. Changes are kept in this browser tab only (demo).</p>
      </form>
      {pending && <ConfirmChange risk={risk} changes={pending} onCancel={() => setPending(null)} onConfirm={apply} />}
    </div>
  )
}
const pick = (r) => ({ status: r.status, owner: r.owner, treatment: r.treatment, reviewDate: r.reviewDate, likelihood: r.likelihood, impact: r.impact, resLikelihood: r.resLikelihood, resImpact: r.resImpact })

function ActionCard({ a, risk, tenantId }) {
  const { updateAction } = useRisks()
  const { toast } = useStore()
  const [notes, setNotes] = useState(a.notes)
  useEffect(() => { setNotes(a.notes) }, [a.notes])
  const od = isOverdue(a)
  const barCls = a.status === 'Blocked' ? 'bg-red-400' : a.status === 'Done' ? 'bg-emerald-400' : 'bg-accent-400'
  return (
    <li className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="min-w-0 flex-1 font-medium text-slate-100">{a.title}</h4>
        {od && <span className="inline-flex items-center gap-1 rounded-md border border-red-400/40 bg-red-500/15 px-2 py-0.5 text-sm font-semibold text-red-200"><AlertTriangle size={14} aria-hidden="true" />Overdue</span>}
      </div>
      <p className="mt-1 text-sm text-slate-300">Owner: {a.owner} · Due: <span className={od ? 'font-semibold text-red-200' : ''}>{fmtDate(a.due)}</span></p>
      <div className="mt-2 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label={'Progress for ' + a.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={a.progress}><div className={'h-full rounded-full ' + barCls} style={{ width: a.progress + '%' }} /></div>
        <span className="w-10 text-right text-sm tabular-nums text-slate-200">{a.progress}%</span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Status" htmlFor={'as-' + a.id}>
          <select id={'as-' + a.id} value={a.status} className={selectCls} onChange={(e) => { updateAction(tenantId, risk.id, a.id, { status: e.target.value }); toast(a.title + ': ' + e.target.value, 'info') }}>{ACTION_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field label={'Progress ' + a.progress + '%'} htmlFor={'ap-' + a.id}>
          <input id={'ap-' + a.id} type="range" min="0" max="100" step="10" value={a.progress} disabled={a.status === 'Done' || a.status === 'Not started'} onChange={(e) => updateAction(tenantId, risk.id, a.id, { progress: Number(e.target.value) })} className="h-10 w-full accent-accent-400" />
        </Field>
      </div>
      <Field label="Notes" htmlFor={'an-' + a.id} className="mt-3">
        <textarea id={'an-' + a.id} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
      </Field>
      <button type="button" className="btn-ghost mt-2 !px-3 !py-1.5 text-sm" disabled={notes === a.notes} onClick={() => { updateAction(tenantId, risk.id, a.id, { notes }); toast('Notes saved', 'success') }}>Save notes</button>
    </li>
  )
}

function Actions({ risk, tenantId }) {
  const { addAction } = useRisks()
  const { toast } = useStore()
  const [t, setT] = useState('')
  const [owner, setOwner] = useState(risk.owner)
  const [due, setDue] = useState(isoDay(14))
  const [err, setErr] = useState('')
  const done = risk.actions.filter((a) => a.status === 'Done').length
  const add = (e) => {
    e.preventDefault()
    if (!t.trim()) { setErr('Enter a title for the action.'); return }
    if (!due) { setErr('Choose a due date.'); return }
    addAction(tenantId, risk.id, { title: t.trim(), owner, due })
    toast('Action added to ' + risk.id, 'success'); setT(''); setErr('')
  }
  return (
    <div className="space-y-5">
      <p className="text-slate-300">{risk.actions.length ? done + ' of ' + risk.actions.length + ' actions done.' : 'No actions yet. Add the first step below.'}</p>
      <ul className="space-y-3">{risk.actions.map((a) => <ActionCard key={a.id} a={a} risk={risk} tenantId={tenantId} />)}</ul>
      <form onSubmit={add} aria-labelledby="na-h" className="rounded-xl border border-dashed border-accent-400/30 p-4" noValidate>
        <h3 id="na-h" className="mb-3 font-semibold text-accent-100">Add an action</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Action title" htmlFor="na-title" className="sm:col-span-2"><input id="na-title" value={t} onChange={(e) => setT(e.target.value)} className={inputCls} aria-invalid={!!err && !t.trim()} aria-describedby={err ? 'na-err' : undefined} /></Field>
          <Field label="Owner (role)" htmlFor="na-owner"><select id="na-owner" value={owner} onChange={(e) => setOwner(e.target.value)} className={selectCls}>{OWNERS.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Due date" htmlFor="na-due"><input id="na-due" type="date" value={due} min={todayISO()} onChange={(e) => setDue(e.target.value)} className={inputCls} /></Field>
        </div>
        {err && <p id="na-err" role="alert" className="mt-2 text-sm font-medium text-red-200">{err}</p>}
        <button type="submit" className="btn-primary mt-3"><Plus size={17} aria-hidden="true" />Add action</button>
      </form>
    </div>
  )
}

function Findings({ risk, tenant, goAlert }) {
  const alert = risk.alertId ? tenant.alerts.find((a) => a.id === risk.alertId) : null
  const related = tenant.alerts.filter((a) => a.id !== risk.alertId && a.techniques.some((t) => risk.mitre.includes(t))).slice(0, 4)
  const Row = ({ a }) => (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2 text-sm text-slate-300"><span className="mono">{a.id}</span><Severity s={a.severity} /><Status s={a.status} /></p><p className="mt-1 text-slate-100">{a.title}</p></div>
      <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" onClick={() => goAlert(a)} aria-label={'Open alert ' + a.id + ' ' + a.title}><ExternalLink size={15} aria-hidden="true" />Open alert</button>
    </li>
  )
  return (
    <div className="space-y-5">
      <section aria-labelledby="lf-orig"><h3 id="lf-orig" className="mb-2 font-semibold text-accent-100">Originating finding</h3>
        {alert ? <ul><Row a={alert} /></ul> : <p className="text-slate-300">This risk was logged by {botName(risk.bot)} from an assessment, not from a single alert.</p>}
      </section>
      <section aria-labelledby="lf-rel"><h3 id="lf-rel" className="mb-2 font-semibold text-accent-100">Related findings <span className="text-sm font-normal text-slate-300">· same ATT&CK techniques</span></h3>
        {related.length ? <ul className="space-y-2">{related.map((a) => <Row key={a.id} a={a} />)}</ul> : <p className="text-slate-300">No other findings share these techniques.</p>}
      </section>
    </div>
  )
}

function History({ risk }) {
  const items = [...risk.history].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <div>
      <p className="mb-3 text-sm text-slate-300">Audit trail for {risk.id}. Entries are written when the bot or you (demo) change something.</p>
      <ol className="relative space-y-3 border-l border-accent-400/30 pl-5">
        {items.map((h, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-[26px] top-1.5 h-3 w-3 rounded-full border-2 border-accent-300 bg-slate-950" aria-hidden="true" />
            <p className="text-slate-100">{h.text}</p>
            <p className="text-sm text-slate-300"><time dateTime={h.at}>{fmtStamp(h.at)}</time> · {h.who}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function RiskDrawer() {
  const { selRisk, closeRisk, getRisks } = useRisks()
  const { tenants, view, openAlert } = useStore()
  const [tab, setTab] = useState('overview')
  const tenant = selRisk ? tenants.find((t) => t.id === selRisk.tenantId) : null
  const risk = selRisk ? getRisks(selRisk.tenantId).find((r) => r.id === selRisk.id) : null
  const ref = useDialog(!!risk, closeRisk)
  useEffect(() => { setTab('overview') }, [selRisk && selRisk.id])
  const goAlert = (a) => { closeRisk(); openAlert(a) }
  return (
    <AnimatePresence>
      {risk && tenant && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeRisk} />
          <motion.aside ref={ref} role="dialog" aria-modal="true" aria-labelledby="risk-title"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 260 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col border-l border-white/10 bg-slate-950/95 backdrop-blur-xl">
            <div className="flex items-start gap-3 p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300"><span className="mono">{risk.id}</span><RatingBadge score={scoreOf(risk.likelihood, risk.impact)} label="Inherent" /><span className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-medium text-slate-100">{risk.status}</span></div>
                <h2 id="risk-title" className="mt-2 text-xl font-semibold text-white">{risk.title}</h2>
                {view === 'owner' && <p className="mt-1 flex items-center gap-2 text-sm text-slate-300"><TenantBadge t={tenant} size={20} /> {tenant.name} tenant register</p>}
              </div>
              <button type="button" onClick={closeRisk} className="rounded-lg p-2 text-slate-200 hover:bg-white/10" aria-label="Close risk details"><X size={20} aria-hidden="true" /></button>
            </div>
            <Tabs tabs={TABS} value={tab} onChange={setTab} idBase="rd" />
            <div role="tabpanel" id={'rd-panel-' + tab} aria-labelledby={'rd-tab-' + tab} tabIndex={0} className="flex-1 overflow-y-auto p-5">
              {tab === 'overview' && <Overview risk={risk} tenantId={tenant.id} />}
              {tab === 'actions' && <Actions risk={risk} tenantId={tenant.id} />}
              {tab === 'findings' && <Findings risk={risk} tenant={tenant} goAlert={goAlert} />}
              {tab === 'history' && <History risk={risk} />}
            </div>
            <div className="border-t border-white/10 p-4"><DemoNote /></div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
