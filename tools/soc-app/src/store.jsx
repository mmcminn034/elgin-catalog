import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { loadAll } from './data/api.js'
import { LIVE, coverageFor, riskLabel } from './data/sample.js'
import { botById } from './data/bots.js'
import { initialView, saveView, readViewFromUrl } from './lib/view.js'
import { Skeleton } from './components/ui.jsx'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
export const CUSTOMER_TENANT = 'acme'
const SEV = { critical: 4, high: 3, medium: 2, low: 1 }

export function StoreProvider({ children }) {
  const [data, setData] = useState(null)
  const [view, setViewState] = useState(initialView)
  const [tenantId, setTenantId] = useState(CUSTOMER_TENANT)
  const [signedIn, setSignedIn] = useState(() => { try { return sessionStorage.getItem('polforge.demo') === '1' } catch (e) { return false } })
  const [toasts, setToasts] = useState([])
  const [selected, setSelected] = useState(null) // { tenantId, id }
  const [chatBot, setChatBot] = useState(null)
  const [chats, setChats] = useState({})
  const [live, setLive] = useState(true)
  const n = useRef(0)

  useEffect(() => { loadAll().then(setData) }, [])
  useEffect(() => {
    const f = () => { const v = readViewFromUrl(); if (v && v !== view) setView(v) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  })

  const setView = useCallback((v) => {
    saveView(v); setViewState(v)
    if (v === 'customer') setTenantId(CUSTOMER_TENANT)
  }, [])

  const toast = useCallback((text, tone = 'info') => {
    const id = ++n.current
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])

  const addActivity = useCallback((tid, bot, text, kind, alertId) => {
    setData((d) => d && ({ ...d, activity: [{ id: 'a' + (++n.current) + '-' + Date.now(), tenantId: tid, bot, text, kind, alertId, ts: Date.now() }, ...d.activity].slice(0, 200) }))
  }, [])

  // live feed: a new simulated event every ~5 seconds
  useEffect(() => {
    if (!data || !live || !signedIn) return
    const iv = setInterval(() => {
      const ids = data.tenants.map((t) => t.id)
      const tid = view === 'owner' && tenantId === 'all' ? ids[Math.floor(Math.random() * ids.length)] : tenantId
      const open = (data.alerts[tid] || []).filter((x) => x.status !== 'Closed' && x.status !== 'Contained')
      if (open.length && Math.random() < 0.3) {
        const al = open[Math.floor(Math.random() * open.length)]
        const opts = [['analyst', 'Added threat-intel enrichment to ' + al.id + ': ' + al.title], ['hunter', 'Linked ' + al.id + ' to ' + al.techniques[0] + ' hunt results'], ['analyst', 'Re-scored ' + al.id + ' with new evidence; recommendation unchanged']]
        const [b2, t2] = opts[Math.floor(Math.random() * opts.length)]
        addActivity(tid, b2, t2, undefined, al.id)
        return
      }
      const pool = [...LIVE.common, ...(LIVE[tid] || [])]
      const [bot, text] = pool[Math.floor(Math.random() * pool.length)]
      addActivity(tid, bot, text.replace('{n}', String(2 + Math.floor(Math.random() * 30))))
    }, 5000)
    return () => clearInterval(iv)
  }, [data, live, signedIn, tenantId, view])

  const updateAlert = useCallback((tid, id, status, note) => {
    setData((d) => {
      const list = d.alerts[tid].map((a) => a.id === id ? { ...a, status, timeline: [...a.timeline, { at: 0, who: 'You (approved)', text: note }] } : a)
      return { ...d, alerts: { ...d.alerts, [tid]: list } }
    })
    addActivity(tid, 'analyst', id + ': ' + note, 'human')
  }, [addActivity])

  const pushChat = useCallback((key, msg) => setChats((c) => ({ ...c, [key]: [...(c[key] || []), msg] })), [])

  const value = useMemo(() => {
    if (!data) return null
    const tenants = data.tenants.map((t) => {
      const alerts = data.alerts[t.id] || []
      const openList = alerts.filter((a) => a.status !== 'Closed')
      return { ...t, riskLabel: riskLabel(t.risk), alerts, openCount: openList.length, critical: openList.filter((a) => a.severity === 'critical').length, coverage: coverageFor(t.id, alerts) }
    })
    const effectiveTenant = view === 'customer' ? CUSTOMER_TENANT : tenantId
    const tenant = tenants.find((t) => t.id === effectiveTenant) || null
    const scopeIds = effectiveTenant === 'all' ? tenants.map((t) => t.id) : [effectiveTenant]
    const alerts = tenants.filter((t) => scopeIds.includes(t.id)).flatMap((t) => t.alerts).sort((a, b) => SEV[b.severity] - SEV[a.severity] || a.ageMin - b.ageMin)
    const activity = data.activity.filter((a) => scopeIds.includes(a.tenantId))
    const selAlert = selected ? (data.alerts[selected.tenantId] || []).find((a) => a.id === selected.id) : null
    return { tenants, tenant, tenantId: effectiveTenant, setTenantId, view, setView, alerts, activity, signedIn, setSignedIn, toast, toasts,
      selAlert, openAlert: (a) => setSelected({ tenantId: a.tenantId, id: a.id }), closeAlert: () => setSelected(null), updateAlert,
      chatBot, setChatBot, chats, pushChat, addActivity, live, setLive, botById }
  }, [data, view, tenantId, signedIn, toasts, selected, chatBot, chats, live])

  if (!value) return <div className="mx-auto grid min-h-screen max-w-5xl content-center gap-4 p-6" role="status" aria-label="Loading PolForge Virtual SOC"><Skeleton className="h-10 w-64" /><Skeleton className="h-28" /><Skeleton className="h-64" /></div>
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
