import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Layers, Lock, Search } from 'lucide-react'
import { useStore } from '../store.jsx'
import { riskColor } from '../data/sample.js'

export function TenantBadge({ t, size = 32 }) {
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-lg font-bold" style={{ width: size, height: size, background: t.color, color: '#0f1115', fontSize: size * 0.4 }}>{t.initials}</span>
  )
}

const PLAN = { Starter: 'border-slate-300/40 text-slate-200', Pro: 'border-accent-300/50 text-accent-200', Enterprise: 'border-violet-300/50 text-violet-200' }
export const PlanBadge = ({ plan }) => <span className={'rounded-md border px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide ' + PLAN[plan]}>{plan}</span>

// Owner view only: searchable listbox with tenant initials, plan badge, risk colour + label, and an "All tenants (MSSP)" option.
export default function TenantSwitcher() {
  const { tenants, tenantId, setTenantId, toast } = useStore()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const box = useRef(null), input = useRef(null)
  const options = [{ id: 'all', name: 'All tenants (MSSP view)' }, ...tenants].filter((o) => o.name.toLowerCase().includes(q.toLowerCase()))
  const cur = tenantId === 'all' ? null : tenants.find((t) => t.id === tenantId)

  useEffect(() => {
    if (!open) return
    setTimeout(() => input.current && input.current.focus(), 10)
    const f = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', f)
    return () => document.removeEventListener('mousedown', f)
  }, [open])

  const choose = (o) => {
    setTenantId(o.id); setOpen(false); setQ('')
    toast(o.id === 'all' ? 'MSSP view: cross-tenant summary' : 'Switched to ' + o.name + ' — data isolated to this tenant', 'info')
  }
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, options.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    if (e.key === 'Enter' && options[active]) { e.preventDefault(); choose(options[active]) }
    if (e.key === 'Escape') { setOpen(false) }
  }

  return (
    <div className="sm:relative" ref={box}>
      <button type="button" className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 p-1 text-left hover:bg-white/10 sm:min-w-[14rem] sm:px-2.5 sm:py-1.5"
        aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        {cur ? <TenantBadge t={cur} size={28} /> : <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent-400/20 text-accent-200"><Layers size={16} aria-hidden="true" /></span>}
        <span className="sr-only">Tenant: </span><span className="sr-only flex-1 truncate font-medium sm:not-sr-only sm:inline">{cur ? cur.name : 'All tenants'}</span>
        {cur && <span className="hidden sm:inline"><PlanBadge plan={cur.plan} /></span>}
        <ChevronDown size={16} aria-hidden="true" className="hidden sm:block" />
      </button>
      {open && (
        <div className="glass absolute right-3 top-full z-50 mt-2 w-[min(20rem,calc(100vw-1.5rem))] bg-slate-950/95 p-2 sm:right-0" onKeyDown={onKey}>
          <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/60 px-2">
            <Search size={16} aria-hidden="true" className="text-slate-300" />
            <span className="sr-only">Search tenants</span>
            <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setActive(0) }} placeholder="Search tenants…" className="w-full bg-transparent py-2 text-slate-100 outline-none placeholder:text-slate-400"
              role="combobox" aria-expanded="true" aria-controls="tenant-list" aria-activedescendant={options[active] ? 'opt-' + options[active].id : undefined} />
          </label>
          <ul id="tenant-list" role="listbox" aria-label="Tenants" className="mt-2 max-h-80 overflow-auto">
            {options.map((o, i) => {
              const t = tenants.find((x) => x.id === o.id)
              const sel = o.id === tenantId
              return (
                <li key={o.id} id={'opt-' + o.id} role="option" aria-selected={sel} onMouseEnter={() => setActive(i)} onClick={() => choose(o)}
                  className={'flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 ' + (i === active ? 'bg-accent-400/15' : '')}>
                  {t ? <TenantBadge t={t} /> : <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-400/20 text-accent-200"><Layers size={16} aria-hidden="true" /></span>}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-white">{o.name}</span>
                    {t ? <span className="flex items-center gap-2 text-sm text-slate-300"><PlanBadge plan={t.plan} /><span className="inline-block h-2 w-2 rounded-full" style={{ background: riskColor(t.risk) }} aria-hidden="true" />Risk {t.risk} · {t.riskLabel}</span>
                      : <span className="text-sm text-slate-300">Cross-tenant summary</span>}
                  </span>
                  {sel && <Check size={16} className="text-accent-300" aria-hidden="true" />}
                </li>
              )
            })}
            {!options.length && <li className="px-2 py-3 text-slate-300">No tenants match</li>}
          </ul>
          <p className="mt-2 flex items-center gap-1.5 border-t border-white/10 px-2 pt-2 text-sm text-slate-300"><Lock size={14} aria-hidden="true" /> Each tenant's data is isolated (row-level security)</p>
        </div>
      )}
    </div>
  )
}
