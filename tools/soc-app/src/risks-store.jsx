import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from './store.jsx'
import { buildRisks, scoreOf, ratingOf, botName, isoDay } from './data/risks.js'

// Per-tenant risk registers. Each tenant has its own list under its own sessionStorage key, so one tenant's
// register is never read while another tenant is in scope. Demo state only: it lives in this browser tab.
const Ctx = createContext(null)
export const useRisks = () => useContext(Ctx)
const KEY = (tid) => 'polforge.risks.v1.' + tid
const YOU = 'you (demo)'

function load(tid) {
  try { const raw = sessionStorage.getItem(KEY(tid)); if (raw) return JSON.parse(raw) } catch (e) { /* ignore */ }
  return buildRisks(tid)
}

const now = () => new Date().toISOString()
const diffText = (before, after) => {
  const out = []
  const f = [['status', 'status'], ['owner', 'owner'], ['treatment', 'treatment'], ['likelihood', 'likelihood'], ['impact', 'impact'], ['resLikelihood', 'residual likelihood'], ['resImpact', 'residual impact'], ['reviewDate', 'review date'], ['category', 'category'], ['title', 'title']]
  for (const [k, label] of f) if (before[k] !== after[k]) out.push(label + ': ' + before[k] + ' → ' + after[k])
  return out
}

export function RiskProvider({ children }) {
  const { tenants, addActivity, toast } = useStore()
  const ids = tenants.map((t) => t.id)
  const [reg, setReg] = useState(() => Object.fromEntries(ids.map((id) => [id, load(id)])))
  const [selRisk, setSelRisk] = useState(null) // { tenantId, id }
  const [dialog, setDialog] = useState(null) // { tenantId, draft, source }
  const seq = useRef(100)

  useEffect(() => { for (const id of Object.keys(reg)) { try { sessionStorage.setItem(KEY(id), JSON.stringify(reg[id])) } catch (e) { /* ignore */ } } }, [reg])

  const getRisks = useCallback((tid) => reg[tid] || [], [reg])
  const patch = useCallback((tid, id, fn) => setReg((r) => ({ ...r, [tid]: (r[tid] || []).map((x) => (x.id === id ? fn(x) : x)) })), [])

  const addRisk = useCallback((tid, f, who = YOU) => {
    let created = null
    setReg((r) => {
      const list = r[tid] || []
      const next = list.reduce((m, x) => Math.max(m, Number(x.id.split('-').pop()) || 0), 0) + 1
      const rid = 'RSK-' + tid.toUpperCase() + '-' + String(next).padStart(3, '0')
      created = {
        id: rid, title: f.title, description: f.description || '', category: f.category, bot: f.bot, alertId: f.alertId || null,
        likelihood: f.likelihood, impact: f.impact, resLikelihood: f.resLikelihood || f.likelihood, resImpact: f.resImpact || f.impact,
        treatment: f.treatment, owner: f.owner, status: 'Open', reviewDate: f.reviewDate || isoDay(30), frameworks: f.frameworks || [], mitre: f.mitre || [], actions: [],
        history: [{ at: now(), who, text: 'Risk created' + (f.alertId ? ' from ' + f.alertId : '') + ' (approved by you in this demo)' }],
      }
      return { ...r, [tid]: [created, ...list] }
    })
    return created
  }, [])

  const updateRisk = useCallback((tid, id, changes, extraNote) => {
    patch(tid, id, (x) => {
      const after = { ...x, ...changes }
      const d = diffText(x, after)
      const text = (extraNote ? extraNote + (d.length ? '. ' : '') : '') + (d.length ? 'Updated ' + d.join('; ') : '')
      return d.length || extraNote ? { ...after, history: [...x.history, { at: now(), who: YOU, text }] } : after
    })
  }, [patch])

  const addAction = useCallback((tid, id, a) => {
    const aid = 'ACT-U' + (++seq.current)
    patch(tid, id, (x) => ({ ...x, actions: [...x.actions, { id: aid, title: a.title, owner: a.owner, due: a.due, status: 'Not started', progress: 0, notes: a.notes || '' }], history: [...x.history, { at: now(), who: YOU, text: 'Added action "' + a.title + '" (owner ' + a.owner + ', due ' + a.due + ')' }] }))
    return aid
  }, [patch])

  const updateAction = useCallback((tid, id, aid, changes) => {
    patch(tid, id, (x) => {
      const old = x.actions.find((a) => a.id === aid)
      if (!old) return x
      const next = { ...old, ...changes }
      if (changes.status === 'Done') next.progress = 100
      if (changes.status === 'Not started') next.progress = 0
      const notes = []
      if (changes.status && changes.status !== old.status) notes.push('Action "' + old.title + '" status: ' + old.status + ' → ' + changes.status)
      if (changes.notes !== undefined && changes.notes !== old.notes) notes.push('Edited notes on action "' + old.title + '"')
      if (changes.progress !== undefined && changes.progress !== old.progress && !changes.status) notes.push('Action "' + old.title + '" progress set to ' + changes.progress + '%')
      if (changes.due && changes.due !== old.due) notes.push('Action "' + old.title + '" due date: ' + old.due + ' → ' + changes.due)
      return { ...x, actions: x.actions.map((a) => (a.id === aid ? next : a)), history: notes.length ? [...x.history, ...notes.map((t) => ({ at: now(), who: YOU, text: t }))] : x.history }
    })
  }, [patch])

  const reset = useCallback((tid) => {
    try { sessionStorage.removeItem(KEY(tid)) } catch (e) { /* ignore */ }
    setReg((r) => ({ ...r, [tid]: buildRisks(tid) }))
    setSelRisk(null)
    toast('Risk register reset to the demo data', 'info')
  }, [toast])

  // Confirmed add from the dialog: creates the risk, logs the feed event and shows a toast.
  const commitFromDialog = useCallback((tid, f) => {
    const r = addRisk(tid, f)
    const botLabel = 'Compliance & Governance'
    addActivity(tid, 'compliance', botLabel + ' logged ' + r.id + (f.alertId ? ' from ' + f.alertId : ' (' + f.title.slice(0, 50) + ')'), 'human', f.alertId || undefined)
    toast(r.id + ' added to the Risk Register', 'success')
    return r
  }, [addRisk, addActivity, toast])

  const value = useMemo(() => ({
    reg, getRisks, addRisk, updateRisk, addAction, updateAction, reset, commitFromDialog,
    selRisk, openRisk: (tid, id) => setSelRisk({ tenantId: tid, id }), closeRisk: () => setSelRisk(null),
    dialog, openRiskDialog: (tid, draft, source) => setDialog({ tenantId: tid, draft, source, key: Date.now() + Math.random() }), closeRiskDialog: () => setDialog(null),
    riskForAlert: (tid, alertId) => (reg[tid] || []).find((x) => x.alertId === alertId) || null,
  }), [reg, getRisks, addRisk, updateRisk, addAction, updateAction, reset, commitFromDialog, selRisk, dialog])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export { scoreOf, ratingOf, botName }
