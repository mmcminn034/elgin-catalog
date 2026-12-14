import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { useReducedMotion } from '../lib/hooks.js'
import { TACTIC_ORDER, techTactic } from '../data/mitre.js'

export const SEV_COLORS = { critical: '#f87171', high: '#fb923c', medium: '#fbbf24', low: '#34d399' }
const tip = { contentStyle: { background: '#0f172a', border: '1px solid rgba(255,255,255,.15)', borderRadius: 12, color: '#e2e8f0' }, labelStyle: { color: '#e2e8f0' } }

export function TrendChart({ data }) {
  const rm = useReducedMotion()
  return (
    <figure aria-label="Alerts over the last 7 days by severity">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
            <defs>{Object.entries(SEV_COLORS).map(([k, c]) => <linearGradient key={k} id={'g-' + k} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c} stopOpacity={0.5} /><stop offset="100%" stopColor={c} stopOpacity={0.03} /></linearGradient>)}</defs>
            <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
            <XAxis dataKey="day" stroke="#94a3b8" tickLine={false} />
            <YAxis stroke="#94a3b8" tickLine={false} allowDecimals={false} />
            <Tooltip {...tip} />
            <Legend wrapperStyle={{ color: '#cbd5e1', fontSize: 13 }} />
            {['low', 'medium', 'high', 'critical'].map((k) => <Area key={k} type="monotone" dataKey={k} stackId="1" stroke={SEV_COLORS[k]} fill={'url(#g-' + k + ')'} isAnimationActive={!rm} />)}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">{data.map((d) => d.day + ': ' + d.total + ' alerts').join(', ')}</figcaption>
    </figure>
  )
}

export function SeverityDonut({ alerts }) {
  const rm = useReducedMotion()
  const data = ['critical', 'high', 'medium', 'low'].map((s) => ({ name: s, value: alerts.filter((a) => a.severity === s && a.status !== 'Closed').length }))
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <figure aria-label="Open alerts by severity" className="flex items-center gap-4">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data.filter((d) => d.value)} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={3} stroke="none" isAnimationActive={!rm}>
              {data.filter((d) => d.value).map((d) => <Cell key={d.name} fill={SEV_COLORS[d.name]} />)}
            </Pie>
            <Tooltip {...tip} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="text-2xl font-semibold text-white">{total}</p><p className="text-sm text-slate-300">open</p></div></div>
      </div>
      <figcaption>
        <ul className="space-y-1.5">{data.map((d) => <li key={d.name} className="flex items-center gap-2 capitalize text-slate-200"><span className="h-3 w-3 rounded-sm" style={{ background: SEV_COLORS[d.name] }} aria-hidden="true" />{d.name}<span className="ml-auto pl-4 tabular-nums text-white">{d.value}</span></li>)}</ul>
      </figcaption>
    </figure>
  )
}

export function TacticBars({ alerts }) {
  const rm = useReducedMotion()
  const counts = Object.fromEntries(TACTIC_ORDER.map((t) => [t, 0]))
  alerts.forEach((a) => a.techniques.forEach((x) => { counts[techTactic(x)] = (counts[techTactic(x)] || 0) + 1 }))
  const data = TACTIC_ORDER.map((t) => ({ tactic: t, count: counts[t] }))
  return (
    <figure aria-label="Alert techniques by MITRE ATT&CK tactic">
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 30, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,.06)" horizontal={false} />
            <XAxis type="number" stroke="#94a3b8" allowDecimals={false} tickLine={false} />
            <YAxis type="category" dataKey="tactic" stroke="#94a3b8" width={110} tickLine={false} />
            <Tooltip {...tip} cursor={{ fill: 'rgba(34,211,238,.06)' }} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]} isAnimationActive={!rm}>
              {data.map((d) => <Cell key={d.tactic} fill={d.count ? '#22d3ee' : '#334155'} fillOpacity={d.count ? 0.4 + Math.min(d.count, 5) * 0.12 : 1} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">{data.map((d) => d.tactic + ': ' + d.count).join(', ')}</figcaption>
    </figure>
  )
}
