import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react'
import { useStore } from '../store.jsx'

const ICON = { success: CheckCircle2, info: Info, warn: AlertTriangle }
export default function Toasts() {
  const { toasts } = useStore()
  return (
    <div className="pointer-events-none fixed right-4 top-20 z-[90] flex w-[min(92vw,380px)] flex-col gap-2" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => {
          const I = ICON[t.tone] || Info
          return (
            <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
              className="glass pointer-events-auto flex items-start gap-3 border-accent-400/30 p-3 text-slate-100" data-testid="toast">
              <I size={18} className={t.tone === 'success' ? 'text-emerald-300' : t.tone === 'warn' ? 'text-yellow-300' : 'text-accent-300'} aria-hidden="true" />
              <span>{t.text}</span>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
