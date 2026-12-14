import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRightLeft, UserCheck, Radio, PauseCircle, Filter, Pause, Play, ArrowUp } from 'lucide-react'
import { EmptyState, Severity } from './ui.jsx'
import { useStore } from '../store.jsx'
import { botById } from '../data/bots.js'
import { BotIcon } from './BotIcon.jsx'
import { TenantBadge } from './TenantSwitcher.jsx'
import { eventType, relativeTime, absoluteTime, relatedAlert } from '../lib/feed.js'

const NEW_MS = 6000

function useNow(active) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const iv = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(iv)
  }, [active])
  return now
}

export function LiveControls({ live, setLive }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <span className={'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold tracking-widest ' + (live ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200' : 'border-white/20 bg-white/5 text-slate-200')}>
        <span className={'h-2 w-2 rounded-full ' + (live ? 'live-dot bg-emerald-400' : 'bg-slate-400')} aria-hidden="true" />{live ? 'LIVE' : 'PAUSED'}
      </span>
      <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" onClick={() => setLive(!live)}>
        {live ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}{live ? 'Pause live feed' : 'Resume live feed'}
      </button>
    </div>
  )
}

export default function ActivityList({ limit = 50, filter, onClearFilter, controls = true }) {
  const { activity, alerts, view, tenants, live, setLive, openAlert, setChatBot } = useStore()
  const items = activity.filter((a) => !filter || filter === 'all' || a.bot === filter).slice(0, limit)
  const now = useNow(items.length > 0)
  const box = useRef(null)
  const [anchor, setAnchor] = useState(null) // id of the newest item when the reader scrolled away
  const scrollable = limit > 10

  const onScroll = () => {
    const away = box.current && box.current.scrollTop > 48
    if (away && !anchor && items[0]) setAnchor(items[0].id)
    if (!away && anchor) setAnchor(null)
  }
  const unseen = anchor ? Math.max(0, items.findIndex((x) => x.id === anchor)) : 0
  const jump = () => { if (box.current) box.current.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); setAnchor(null) }

  const head = controls && <LiveControls live={live} setLive={setLive} />
  if (!items.length) {
    let body
    if (filter && filter !== 'all') body = <EmptyState icon={Filter} title="No activity from this agent yet" action={onClearFilter && <button type="button" className="btn-primary" onClick={onClearFilter}>Show all agents</button>}>Switch the agent filter to see everything your team has done.</EmptyState>
    else if (!live) body = <EmptyState icon={PauseCircle} title="The live feed is paused" action={<button type="button" className="btn-primary" onClick={() => setLive(true)}>Resume live feed</button>}>New events will appear here when you resume.</EmptyState>
    else body = <EmptyState icon={Radio} title="No activity yet">Events appear here as your agents work.</EmptyState>
    return <div>{head}{body}</div>
  }

  const open = (a, b, al) => { if (al) openAlert(al); else setChatBot(b.id) }

  return (
    <div>
      {head}
      <div className="relative">
        {unseen > 0 && (
          <button type="button" onClick={jump} className="absolute left-1/2 top-2 z-10 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-accent-400 px-3.5 py-1.5 text-sm font-semibold text-slate-950 shadow-lg hover:bg-accent-300">
            <ArrowUp size={14} aria-hidden="true" />{unseen} new {unseen === 1 ? 'event' : 'events'}
          </button>
        )}
        <div ref={box} onScroll={onScroll} {...(scrollable ? { tabIndex: 0, role: 'region', 'aria-label': 'Activity feed, scrollable', className: 'max-h-[min(68vh,44rem)] overflow-y-auto pr-1' } : {})}>
          <ol className="space-y-1" aria-label="Activity feed">
            <AnimatePresence initial={false}>
              {items.map((a) => {
                const b = botById(a.bot) || botById('analyst')
                const t = tenants.find((x) => x.id === a.tenantId)
                const al = relatedAlert(a, alerts)
                const type = eventType(a)
                const isNew = now - a.ts < NEW_MS && !String(a.id).includes('seed')
                return (
                  <motion.li key={a.id} layout="position" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <button type="button" onClick={() => open(a, b, al)} className={'feed-row flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-white/5 ' + (isNew ? 'feed-new' : '')}>
                      <BotIcon bot={b} size={34} />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-semibold text-white">{b.name}</span>
                          <span className="text-sm text-slate-300">{b.title}</span>
                          <span className={'rounded-md border px-1.5 py-0.5 text-xs font-medium ' + type.cls}>{type.label}</span>
                          {al && <Severity s={al.severity} />}
                          {isNew && <span className="rounded-md bg-accent-400 px-1.5 py-0.5 text-xs font-bold tracking-wider text-slate-950">NEW</span>}
                        </span>
                        <span className="mt-0.5 block text-slate-100">
                          {a.kind === 'handoff' && <ArrowRightLeft size={14} className="mr-1 inline text-violet-300" aria-hidden="true" />}
                          {a.kind === 'human' && <UserCheck size={14} className="mr-1 inline text-emerald-300" aria-hidden="true" />}
                          {a.text}
                        </span>
                        {view === 'owner' && t && <span className="mt-1 flex items-center gap-1.5 text-sm text-slate-300"><TenantBadge t={t} size={16} />{t.name}</span>}
                      </span>
                      <time dateTime={new Date(a.ts).toISOString()} title={absoluteTime(a.ts)} className="shrink-0 whitespace-nowrap pt-0.5 text-sm text-slate-300">
                        <span aria-hidden="true">{relativeTime(a.ts, now)}</span><span className="sr-only">{absoluteTime(a.ts)}</span>
                      </time>
                      <span className="sr-only">{al ? '. Opens alert ' + al.id : '. Opens chat with ' + b.name}</span>
                    </button>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ol>
        </div>
      </div>
    </div>
  )
}
