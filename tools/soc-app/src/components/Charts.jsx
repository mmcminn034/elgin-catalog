import { useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { useReducedMotion } from '../lib/hooks.js'
import { useChartColors } from '../lib/theme.jsx'
import { TACTIC_ORDER, techTactic } from '../data/mitre.js'

// Every chart: aria-label + a text summary for screen readers, and a "View as table" button as the accessible data alternative.
function Shell({ label, summary, head, rows, children }) {
  const [tbl, setTbl] = useState(false)
  return (
    <figure aria-label={label}>
      <div className="mb-2 flex justify-end">
        <button type="button" aria-pressed={tbl} onClick={() => setTbl(!tbl)} className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-sm text-slate-100 hover:bg-white/10">{tbl ? 'View as chart' : 'View as table'}</button>
      </div>
      <p className="sr-only">{summary}</p>
      {tbl ? (
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-left">
            <caption className="sr-only">{label}</caption>
            <thead className="text-sm text-slate-300"><tr>{head.map((h, i) => <th key={h} scope="col" className={'border-b border-white/10 py-1.5 pr-3 font-medium ' + (i ? 'text-right' : '')}>{h}</th>)}</tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-white/5">{r.map((c, i) => i === 0 ? <th key={i} scope="row" className="py-1.5 pr-3 font-medium text-white">{c}</th> : <td key={i} className="py-1.5 pr-3 text-right tabular-nums">{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : <div aria-hidden="true">{children}</div>}
    </figure>
  )
}

export function TrendChart({ data }) {
  const rm = useReducedMotion(); const c = useChartColors()
  const tip = { contentStyle: { background: c.tipBg, border: '1px solid ' + c.tipBorder, borderRadius: 12, color: c.tipText }, labelStyle: { color: c.tipText } }
  const total = data.reduce((s, d) => s + d.total, 0)
  const peak = data.reduce((a, d) => (d.total > a.total ? d : a), data[0])
  return (
    <Shell label="Alerts over the last 7 days by severity" summary={'Alerts over the last 7 days: ' + total + ' in total, peaking on ' + peak.day + ' with ' + peak.total + '. ' + data.map((d) => d.day + ' ' + d.total).join(', ') + '.'}
      head={['Day', 'Critical', 'High', 'Medium', 'Low', 'Total']} rows={data.map((d) => [d.day, d.critical, d.high, d.medium, d.low, d.total])}>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -18, bottom: 0 }} accessibilityLayer={false}>
            <defs>{Object.entries(c.sev).map(([k, col]) => <linearGradient key={k} id={'g-' + k} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={col} stopOpacity={0.5} /><stop offset="100%" stopColor={col} stopOpacity={0.05} /></linearGradient>)}</defs>
            <CartesianGrid stroke={c.grid} vertical={false} />
            <XAxis dataKey="day" stroke={c.axis} tick={{ fill: c.axis, fontSize: 13 }} tickLine={false} />
            <YAxis stroke={c.axis} tick={{ fill: c.axis, fontSize: 13 }} tickLine={false} allowDecimals={false} />
            <Tooltip {...tip} />
            <Legend wrapperStyle={{ color: c.axis, fontSize: 13 }} />
            {['low', 'medium', 'high', 'critical'].map((k) => <Area key={k} type="monotone" dataKey={k} stackId="1" stroke={c.sev[k]} strokeWidth={2} fill={'url(#g-' + k + ')'} isAnimationActive={!rm} />)}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Shell>
  )
}

export function SeverityDonut({ alerts }) {
  const rm = useReducedMotion(); const c = useChartColors()
  const tip = { contentStyle: { background: c.tipBg, border: '1px solid ' + c.tipBorder, borderRadius: 12, color: c.tipText }, labelStyle: { color: c.tipText } }
  const data = ['critical', 'high', 'medium', 'low'].map((s) => ({ name: s, value: alerts.filter((a) => a.severity === s && a.status !== 'Closed').length }))
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <figure aria-label="Open alerts by severity" className="flex flex-wrap items-center gap-4">
      <p className="sr-only">{total + ' open alerts: ' + data.map((d) => d.value + ' ' + d.name).join(', ') + '.'}</p>
      <div className="relative h-44 w-44 shrink-0" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer={false}>
            <Pie rootTabIndex={-1} data={data.filter((d) => d.value)} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={3} stroke="none" isAnimationActive={!rm}>
              {data.filter((d) => d.value).map((d) => <Cell key={d.name} fill={c.sev[d.name]} />)}
            </Pie>
            <Tooltip {...tip} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="text-2xl font-semibold text-white">{total}</p><p className="text-sm text-slate-300">open</p></div></div>
      </div>
      <figcaption>
        <p className="sr-only">Legend with counts</p>
        <ul className="space-y-1.5">{data.map((d) => <li key={d.name} className="flex items-center gap-2 capitalize text-slate-200"><span className="h-3 w-3 rounded-sm" style={{ background: c.sev[d.name] }} aria-hidden="true" />{d.name}<span className="ml-auto pl-4 tabular-nums text-white">{d.value}</span></li>)}</ul>
      </figcaption>
    </figure>
  )
}

export function TacticBars({ alerts }) {
  const rm = useReducedMotion(); const c = useChartColors()
  const tip = { contentStyle: { background: c.tipBg, border: '1px solid ' + c.tipBorder, borderRadius: 12, color: c.tipText }, labelStyle: { color: c.tipText } }
  const counts = Object.fromEntries(TACTIC_ORDER.map((t) => [t, 0]))
  alerts.forEach((a) => a.techniques.forEach((x) => { counts[techTactic(x)] = (counts[techTactic(x)] || 0) + 1 }))
  const data = TACTIC_ORDER.map((t) => ({ tactic: t, count: counts[t] }))
  const withHits = data.filter((d) => d.count)
  return (
    <Shell label="Alert techniques by MITRE ATT&CK tactic" summary={withHits.length ? 'Techniques seen by tactic: ' + withHits.map((d) => d.tactic + ' ' + d.count).join(', ') + '.' : 'No techniques seen.'}
      head={['Tactic', 'Techniques seen']} rows={data.map((d) => [d.tactic, d.count])}>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 30, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid stroke={c.grid} horizontal={false} />
            <XAxis type="number" stroke={c.axis} tick={{ fill: c.axis, fontSize: 13 }} allowDecimals={false} tickLine={false} />
            <YAxis type="category" dataKey="tactic" stroke={c.axis} tick={{ fill: c.axis, fontSize: 13 }} width={110} tickLine={false} />
            <Tooltip {...tip} cursor={{ fill: c.cursor }} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]} isAnimationActive={!rm}>
              {data.map((d) => <Cell key={d.tactic} fill={d.count ? c.accent : c.empty} fillOpacity={d.count ? 0.45 + Math.min(d.count, 5) * 0.11 : 1} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Shell>
  )
}
