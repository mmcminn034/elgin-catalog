import { useState } from 'react'
import { X, UserCheck, ClipboardList } from 'lucide-react'
import { useStore } from '../store.jsx'
import { useRisks } from '../risks-store.jsx'
import { useDialog } from '../lib/hooks.js'
import { BOTS } from '../data/bots.js'
import { Field, RatingBadge, selectCls, inputCls, LIKELIHOOD, IMPACT } from './RiskUI.jsx'
import { Mitre, DemoNote } from './ui.jsx'
import { CATEGORIES, TREATMENTS, OWNERS, FRAMEWORK, scoreOf, suggestFromAlert, botName } from '../data/risks.js'

function Approve({ f, tenantName, onCancel, onConfirm }) {
  const ref = useDialog(true, onCancel)
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4">
      <div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="ra-title" aria-describedby="ra-desc" className="glass w-full max-w-md bg-slate-900/95 p-6">
        <h2 id="ra-title" className="flex items-center gap-2 text-lg font-semibold text-white"><UserCheck size={20} className="text-accent-300" aria-hidden="true" />Approve: add to the Risk Register?</h2>
        <p id="ra-desc" className="mt-2 text-slate-300">
          Compliance &amp; Governance will log <strong className="text-white">{f.title}</strong> in the {tenantName} register as Open, owner {f.owner}, inherent score {scoreOf(f.likelihood, f.impact)}.
          Bots only recommend; a person approves. In this demo nothing outside this browser tab changes.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onCancel} data-autofocus>Back</button>
          <button type="button" className="btn-primary" onClick={onConfirm}>Approve and add</button>
        </div>
      </div>
    </div>
  )
}

export default function RiskDialog() {
  const { dialog } = useRisks()
  return dialog ? <RiskForm key={dialog.key} dialog={dialog} /> : null
}

function RiskForm({ dialog }) {
  const { closeRiskDialog, commitFromDialog } = useRisks()
  const { tenants } = useStore()
  const [f, setF] = useState(() => ({ ...dialog.draft }))
  const [confirm, setConfirm] = useState(false)
  const [err, setErr] = useState('')
  const ref = useDialog(true, closeRiskDialog)
  const tenant = tenants.find((t) => t.id === dialog.tenantId)
  const fromFinding = dialog.source === 'finding'
  const set = (k) => (e) => setF({ ...f, [k]: ['likelihood', 'impact'].includes(k) ? Number(e.target.value) : e.target.value })
  const pickAlert = (e) => {
    const al = tenant.alerts.find((a) => a.id === e.target.value)
    if (!al) { setF({ ...f, alertId: null }); return }
    setF({ ...suggestFromAlert(al, f.bot), alertId: al.id })
  }
  const review = (e) => {
    e.preventDefault()
    if (!f.title.trim()) { setErr('Enter a risk title.'); return }
    setErr(''); setConfirm(true)
  }
  const commit = () => { commitFromDialog(dialog.tenantId, { ...f, title: f.title.trim() }); setConfirm(false); closeRiskDialog() }
  const addMap = (e) => { const v = e.target.value; if (v && !f.frameworks.includes(v)) setF({ ...f, frameworks: [...f.frameworks, v] }) }
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-3 sm:p-4">
      <form ref={ref} onSubmit={review} noValidate role="dialog" aria-modal="true" aria-labelledby="rd-new-title" className="glass flex max-h-[92dvh] w-full max-w-2xl flex-col bg-slate-900/95">
        <div className="flex items-start gap-3 border-b border-white/10 p-5">
          <div className="min-w-0 flex-1">
            <h2 id="rd-new-title" className="flex items-center gap-2 text-lg font-semibold text-white"><ClipboardList size={20} className="text-accent-300" aria-hidden="true" />{fromFinding ? 'Add to Risk Register' : 'New risk'}</h2>
            <p className="mt-1 text-sm text-slate-300">{tenant.name} register{fromFinding ? ' · prefilled from a bot finding. Review and edit, then approve.' : ' · fill in the details, then approve.'}</p>
          </div>
          <button type="button" onClick={closeRiskDialog} className="rounded-lg p-2 text-slate-200 hover:bg-white/10" aria-label="Close dialog"><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <Field label="Risk title" htmlFor="nr-title"><input id="nr-title" value={f.title} onChange={set('title')} className={inputCls} data-autofocus aria-invalid={!!err} aria-describedby={err ? 'nr-err' : undefined} /></Field>
          {err && <p id="nr-err" role="alert" className="text-sm font-medium text-red-200">{err}</p>}
          <Field label="Description" htmlFor="nr-desc"><textarea id="nr-desc" rows={3} value={f.description} onChange={set('description')} className={inputCls} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Category" htmlFor="nr-cat"><select id="nr-cat" value={f.category} onChange={set('category')} className={selectCls}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Source bot" htmlFor="nr-bot"><select id="nr-bot" value={f.bot} onChange={set('bot')} className={selectCls}>{BOTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
            <Field label="Linked alert or finding" htmlFor="nr-alert" className="sm:col-span-2">
              <select id="nr-alert" value={f.alertId || ''} onChange={pickAlert} className={selectCls}><option value="">None (assessment or manual entry)</option>{tenant.alerts.map((a) => <option key={a.id} value={a.id}>{a.id} · {a.title}</option>)}</select>
            </Field>
            <Field label="Likelihood" htmlFor="nr-l"><select id="nr-l" value={f.likelihood} onChange={set('likelihood')} className={selectCls}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} · {LIKELIHOOD[n - 1]}</option>)}</select></Field>
            <Field label="Impact" htmlFor="nr-i"><select id="nr-i" value={f.impact} onChange={set('impact')} className={selectCls}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} · {IMPACT[n - 1]}</option>)}</select></Field>
            <Field label="Treatment" htmlFor="nr-t"><select id="nr-t" value={f.treatment} onChange={set('treatment')} className={selectCls}>{TREATMENTS.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Owner (role)" htmlFor="nr-o"><select id="nr-o" value={f.owner} onChange={set('owner')} className={selectCls}>{OWNERS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          </div>
          <div className="flex flex-wrap items-center gap-3" aria-live="polite"><span className="text-sm text-slate-300">Inherent score</span><RatingBadge score={scoreOf(f.likelihood, f.impact)} /></div>
          <fieldset>
            <legend className="label mb-1">Framework mapping (NIST CSF 2.0, illustrative)</legend>
            <ul className="mb-2 flex flex-wrap gap-2">
              {f.frameworks.map((id) => <li key={id}><span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 py-0.5 pl-2 text-sm text-slate-100"><span className="mono">{id}</span><button type="button" className="rounded p-1 text-slate-300 hover:bg-white/10" aria-label={'Remove mapping ' + id} onClick={() => setF({ ...f, frameworks: f.frameworks.filter((x) => x !== id) })}><X size={13} aria-hidden="true" /></button></span></li>)}
              {!f.frameworks.length && <li className="text-sm text-slate-300">No mapping selected.</li>}
            </ul>
            <label className="sr-only" htmlFor="nr-map">Add a framework mapping</label>
            <select id="nr-map" value="" onChange={addMap} className={selectCls}><option value="">Add a mapping…</option>{Object.entries(FRAMEWORK).filter(([id]) => !f.frameworks.includes(id)).map(([id, n]) => <option key={id} value={id}>{id} · {n}</option>)}</select>
          </fieldset>
          {f.mitre && f.mitre.length > 0 && <div><p className="label mb-1">MITRE ATT&amp;CK</p><ul className="space-y-1">{f.mitre.map((t) => <li key={t}><Mitre id={t} /></li>)}</ul></div>}
        </div>
        <div className="border-t border-white/10 p-4">
          <div className="flex flex-wrap justify-end gap-2"><button type="button" className="btn-ghost" onClick={closeRiskDialog}>Cancel</button><button type="submit" className="btn-primary">Review and add</button></div>
          <DemoNote className="mt-2" />
        </div>
      </form>
      {confirm && <Approve f={f} tenantName={tenant.name} onCancel={() => setConfirm(false)} onConfirm={commit} />}
    </div>
  )
}
