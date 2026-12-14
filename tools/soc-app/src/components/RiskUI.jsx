import { useRef, useState } from 'react'
import { Table2, LayoutGrid } from 'lucide-react'
import { SEV_STYLE } from './ui.jsx'
import { scoreOf, ratingOf, ratingKey, isOpen } from '../data/risks.js'

export const LIKELIHOOD = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost certain']
export const IMPACT = ['Negligible', 'Minor', 'Moderate', 'Major', 'Severe']
export const selectCls = 'rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-slate-100'
export const inputCls = 'w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-slate-100 placeholder:text-slate-400'

export function RatingBadge({ score, label }) {
  const k = ratingKey(score)
  return (
    <span className={'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-sm font-semibold ' + SEV_STYLE[k]}>
      {label && <span className="sr-only">{label} </span>}
      <span className="tabular-nums">{score}</span><span aria-hidden="true">·</span>{ratingOf(score)}
    </span>
  )
}

export function Field({ label, htmlFor, children, hint, className = '' }) {
  return <div className={'flex flex-col gap-1 ' + className}><label htmlFor={htmlFor} className="label">{label}</label>{children}{hint && <p className="text-sm text-slate-300">{hint}</p>}</div>
}

// Tabs with roving focus and arrow-key support.
export function Tabs({ tabs, value, onChange, idBase }) {
  const refs = useRef({})
  const onKey = (e, i) => {
    let n = null
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = tabs.length - 1
    if (n != null) { e.preventDefault(); onChange(tabs[n].id); refs.current[tabs[n].id] && refs.current[tabs[n].id].focus() }
  }
  return (
    <div role="tablist" aria-label="Risk sections" className="flex gap-1 overflow-x-auto border-b border-white/10 px-5">
      {tabs.map((t, i) => (
        <button key={t.id} ref={(el) => { refs.current[t.id] = el }} type="button" role="tab" id={idBase + '-tab-' + t.id} aria-selected={value === t.id} aria-controls={idBase + '-panel-' + t.id}
          tabIndex={value === t.id ? 0 : -1} onClick={() => onChange(t.id)} onKeyDown={(e) => onKey(e, i)}
          className={'whitespace-nowrap rounded-t-lg border-b-2 px-3 py-2.5 font-medium ' + (value === t.id ? 'border-accent-300 text-accent-100' : 'border-transparent text-slate-300 hover:text-white')}>{t.label}</button>
      ))}
    </div>
  )
}

// 5x5 likelihood / impact heat map. Each cell is a button with a count and a full label; arrow keys move between cells.
export function HeatMap({ risks, mode, cell, onCell, onMode }) {
  const [asTable, setAsTable] = useState(false)
  const [focus, setFocus] = useState({ l: 1, i: 5 })
  const refs = useRef({})
  const open = risks.filter(isOpen)
  const L = (r) => (mode === 'residual' ? r.resLikelihood : r.likelihood)
  const I = (r) => (mode === 'residual' ? r.resImpact : r.impact)
  const count = (l, i) => open.filter((r) => L(r) === l && I(r) === i).length
  const move = (l, i) => { const nl = Math.min(5, Math.max(1, l)), ni = Math.min(5, Math.max(1, i)); setFocus({ l: nl, i: ni }); refs.current[nl + '-' + ni] && refs.current[nl + '-' + ni].focus() }
  const onKey = (e, l, i) => {
    const m = { ArrowRight: [l + 1, i], ArrowLeft: [l - 1, i], ArrowUp: [l, i + 1], ArrowDown: [l, i - 1], Home: [1, i], End: [5, i] }[e.key]
    if (m) { e.preventDefault(); move(m[0], m[1]) }
  }
  const impacts = [5, 4, 3, 2, 1], likes = [1, 2, 3, 4, 5]
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Score basis" className="inline-flex rounded-lg border border-white/10 bg-white/5 p-0.5 text-sm">
          {['inherent', 'residual'].map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => onMode(m)} className={'rounded-md px-3 py-1 capitalize ' + (mode === m ? 'bg-accent-400 font-semibold text-slate-950' : 'text-slate-200 hover:bg-white/10')}>{m}</button>
          ))}
        </div>
        <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>{asTable ? <LayoutGrid size={15} aria-hidden="true" /> : <Table2 size={15} aria-hidden="true" />}{asTable ? 'View as heat map' : 'View as table'}</button>
      </div>
      {asTable ? (
        <div className="overflow-x-auto" role="region" aria-label="Heat map as a table" tabIndex={0}>
          <table className="w-full text-left">
            <caption className="sr-only">Count of open risks by {mode} likelihood (columns) and impact (rows)</caption>
            <thead><tr><th scope="col" className="py-1.5 pr-2 text-sm font-medium text-slate-300">Impact \ Likelihood</th>{likes.map((l) => <th key={l} scope="col" className="px-2 py-1.5 text-center text-sm font-medium text-slate-300">{l} {LIKELIHOOD[l - 1]}</th>)}</tr></thead>
            <tbody>{impacts.map((i) => <tr key={i} className="border-t border-white/5"><th scope="row" className="py-1.5 pr-2 text-sm font-medium text-slate-200">{i} {IMPACT[i - 1]}</th>{likes.map((l) => <td key={l} className="px-2 py-1.5 text-center tabular-nums text-slate-100">{count(l, i)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-[2.25rem_repeat(5,minmax(0,1fr))] gap-1.5 sm:grid-cols-[4.5rem_repeat(5,minmax(0,1fr))]" role="group" aria-label={'Risk heat map, ' + mode + ' score. Rows are impact, columns are likelihood. Arrow keys move between cells.'}>
            {impacts.map((i) => (
              <div key={i} className="contents">
                <div className="flex items-center justify-end pr-1 text-right text-xs leading-tight text-slate-300 sm:text-sm"><span><span className="font-semibold text-slate-100">{i}</span><span className="hidden sm:block">{IMPACT[i - 1]}</span></span></div>
                {likes.map((l) => {
                  const c = count(l, i), sc = scoreOf(l, i), k = ratingKey(sc)
                  const sel = cell && cell.l === l && cell.i === i
                  return (
                    <button key={l} ref={(el) => { refs.current[l + '-' + i] = el }} type="button" tabIndex={focus.l === l && focus.i === i ? 0 : -1} aria-pressed={sel}
                      aria-label={c + (c === 1 ? ' open risk' : ' open risks') + ', likelihood ' + l + ' ' + LIKELIHOOD[l - 1] + ', impact ' + i + ' ' + IMPACT[i - 1] + ', rating ' + ratingOf(sc) + ', score ' + sc}
                      onFocus={() => setFocus({ l, i })} onKeyDown={(e) => onKey(e, l, i)} onClick={() => onCell(sel ? null : { l, i })}
                      data-score={sc} className={'relative grid h-11 min-w-0 place-items-center after:absolute after:bottom-0.5 after:right-1 after:text-[10px] after:font-medium after:leading-none after:content-[attr(data-score)]  rounded-lg border text-base font-bold tabular-nums transition-shadow sm:h-14 ' + (c ? SEV_STYLE[k] : 'border-white/10 bg-white/[0.03] text-slate-300') + (sel ? ' ring-2 ring-accent-300' : '')}>
                      <span className="leading-none">{c}</span>
                    </button>
                  )
                })}
              </div>
            ))}
            <div />
            {likes.map((l) => <div key={l} className="pt-1 text-center text-xs leading-tight text-slate-300 sm:text-sm"><span className="font-semibold text-slate-100">{l}</span><span className="hidden text-[11px] sm:block">{LIKELIHOOD[l - 1]}</span></div>)}
          </div>
          <p className="mt-2 text-sm text-slate-300">Rows: impact (5 = severe). Columns: likelihood (5 = almost certain). Big number: open risks in the cell; small number: L × I score. Select a cell to filter the table.</p>
        </div>
      )}
    </div>
  )
}
