import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useCountUp } from '../lib/hooks.js'
import { useTheme } from '../lib/theme.jsx'

function Spark({ points, color }) {
  const w = 96, h = 30, max = Math.max(...points), min = Math.min(...points)
  const d = points.map((p, i) => (i * w / (points.length - 1)).toFixed(1) + ',' + (h - 3 - ((p - min) / (max - min || 1)) * (h - 6)).toFixed(1)).join(' ')
  return (
    <svg width={w} height={h} viewBox={'0 0 ' + w + ' ' + h} aria-hidden="true" className="shrink-0 overflow-visible">
      <polyline points={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// lowerIsBetter: a drop is shown as an improvement (green). Change is described in text, not only by colour.
export default function Kpi({ label, value, prev, unit = '', decimals = 0, lowerIsBetter = false, spark, display, icon: Icon }) {
  const { isDark } = useTheme()
  const v = useCountUp(value)
  const pct = prev ? Math.round(((value - prev) / prev) * 100) : 0
  const good = lowerIsBetter ? pct <= 0 : pct >= 0
  const Arrow = pct >= 0 ? ArrowUpRight : ArrowDownRight
  const shown = display ? display(v) : (decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString()) + unit
  const col = good ? (isDark ? '#34d399' : '#059669') : (isDark ? '#f87171' : '#dc2626')
  return (
    <div className="glass glass-hover relative min-w-0 overflow-hidden p-4" data-testid="kpi">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-slate-300">{label}</h3>
        {Icon && <Icon size={17} className="shrink-0 text-accent-300" aria-hidden="true" />}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-white tabular-nums" aria-label={label + ': ' + (display ? display(value) : value.toLocaleString() + unit)}>{shown}</p>
      <div className="mt-2 flex items-end justify-between gap-2">
        {prev != null ? (
          <p className={'inline-flex items-center gap-1 text-sm ' + (good ? 'text-emerald-300' : 'text-red-300')}>
            <Arrow size={15} aria-hidden="true" />{Math.abs(pct)}% {pct >= 0 ? 'up' : 'down'} <span className="text-slate-300">vs last week</span>
          </p>
        ) : <span />}
        {spark && <Spark points={spark} color={col} />}
      </div>
    </div>
  )
}
