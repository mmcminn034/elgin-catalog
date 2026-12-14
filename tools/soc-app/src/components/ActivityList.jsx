import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRightLeft, UserCheck } from 'lucide-react'
import { useStore } from '../store.jsx'
import { botById } from '../data/bots.js'
import { BotIcon } from './BotIcon.jsx'
import { TenantBadge } from './TenantSwitcher.jsx'

const ago = (ts) => { const s = Math.max(0, Math.round((Date.now() - ts) / 1000)); return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : Math.round(s / 3600) + ' h ago' }

export default function ActivityList({ limit = 50, filter }) {
  const { activity, tenantId, tenants } = useStore()
  const items = activity.filter((a) => !filter || filter === 'all' || a.bot === filter).slice(0, limit)
  return (
    <ol className="space-y-1" aria-label="Activity feed">
      <AnimatePresence initial={false}>
        {items.map((a) => {
          const b = botById(a.bot) || botById('analyst')
          const t = tenants.find((x) => x.id === a.tenantId)
          return (
            <motion.li key={a.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-3 rounded-lg px-1 py-2">
              <BotIcon bot={b} size={30} />
              <div className="min-w-0 flex-1">
                <p className="text-slate-100">
                  {a.kind === 'handoff' && <ArrowRightLeft size={14} className="mr-1 inline text-violet-300" aria-label="Hand-off" />}
                  {a.kind === 'human' && <UserCheck size={14} className="mr-1 inline text-emerald-300" aria-label="Human approval" />}
                  {a.text}
                </p>
                <p className="flex items-center gap-1.5 text-sm text-slate-300">{b.name} · {ago(a.ts)}{tenantId === 'all' && t && <><span aria-hidden="true">·</span><TenantBadge t={t} size={16} />{t.name}</>}</p>
              </div>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ol>
  )
}
