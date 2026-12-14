import { useState } from 'react'
import { ChevronDown, ExternalLink, Info } from 'lucide-react'
import ContactButton from './Contact.jsx'
import { mitreUrl, techName } from '../data/mitre.js'

export const SEV_STYLE = {
  critical: 'bg-red-500/20 text-red-200 border-red-400/50',
  high: 'bg-orange-500/15 text-orange-200 border-orange-400/40',
  medium: 'bg-yellow-400/15 text-yellow-100 border-yellow-300/40',
  low: 'bg-emerald-400/15 text-emerald-100 border-emerald-300/40',
}
const SEV_ICON = { critical: '■■■■', high: '■■■□', medium: '■■□□', low: '■□□□' }
export function Severity({ s }) {
  return (
    <span className={'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-semibold uppercase tracking-wide ' + SEV_STYLE[s]}>
      <span aria-hidden="true" className="text-[9px] tracking-tighter">{SEV_ICON[s]}</span>{s}
    </span>
  )
}

const STATUS_STYLE = {
  New: 'text-accent-200 border-accent-300/40 bg-accent-400/10',
  Investigating: 'text-violet-200 border-violet-300/40 bg-violet-400/10',
  Contained: 'text-emerald-200 border-emerald-300/40 bg-emerald-400/10',
  Escalated: 'text-orange-200 border-orange-300/40 bg-orange-400/10',
  Closed: 'text-slate-300 border-slate-400/30 bg-slate-400/10',
}
export function Status({ s }) {
  return <span className={'inline-block rounded-md border px-2 py-0.5 text-sm ' + (STATUS_STYLE[s] || STATUS_STYLE.New)}>{s}</span>
}

export function Mitre({ id, link = true }) {
  const inner = <><span className="mono font-semibold">{id}</span> <span className="text-slate-300">{techName(id)}</span></>
  if (!link) return <span className="text-sm">{inner}</span>
  return (
    <a href={mitreUrl(id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-accent-200 underline decoration-accent-400/40 underline-offset-2 hover:text-accent-100" aria-label={'MITRE ATT&CK ' + id + ' ' + techName(id) + ' (opens attack.mitre.org in a new tab)'}>
      {inner}<ExternalLink size={14} aria-hidden="true" />
    </a>
  )
}

export function Confidence({ value }) {
  if (value == null) return null
  const tone = value >= 90 ? 'text-emerald-200 border-emerald-300/40' : value >= 75 ? 'text-accent-200 border-accent-300/40' : 'text-yellow-100 border-yellow-300/40'
  return <span className={'inline-flex items-center rounded-md border px-2 py-0.5 text-sm font-medium ' + tone}>{value}% confidence</span>
}

export function WhyTrail({ why, id }) {
  const [open, setOpen] = useState(false)
  if (!why || !why.length) return null
  const pid = 'why-' + id
  return (
    <div className="mt-2">
      <button type="button" className="inline-flex items-center gap-1 text-sm text-accent-200 hover:text-accent-100" aria-expanded={open} aria-controls={pid} onClick={() => setOpen(!open)}>
        <Info size={15} aria-hidden="true" /> Why this recommendation
        <ChevronDown size={15} aria-hidden="true" className={'transition-transform ' + (open ? 'rotate-180' : '')} />
      </button>
      {open && (
        <ul id={pid} className="mt-2 space-y-1 border-l-2 border-accent-400/40 pl-3 text-sm text-slate-300">
          {why.map((w, i) => <li key={i}>{w}</li>)}
        </ul>
      )}
    </div>
  )
}

export function Card({ title, action, children, className = '', as: Tag = 'section', id }) {
  return (
    <Tag className={'glass min-w-0 p-5 ' + className} aria-labelledby={title ? id || undefined : undefined}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 id={id} className="text-base font-semibold text-white">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </Tag>
  )
}

export function DemoNote({ className = '' }) {
  return <p className={'text-sm text-slate-300 ' + className}>AI agents provide recommendations. Human approval is required for all actions.</p>
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-300">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, children, action, className = '' }) {
  return (
    <div className={'flex flex-col items-center px-4 py-10 text-center ' + className} role="status">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-accent-400/30 bg-accent-400/10 text-accent-300"><Icon size={26} aria-hidden="true" /></span>
      <p className="mt-4 text-lg font-semibold text-white">{title}</p>
      {children && <p className="mt-1 max-w-md text-slate-300">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Skeleton({ className = '' }) { return <div className={'skeleton ' + className} aria-hidden="true" /> }

export function CtaBand({ id, className = '' }) {
  return (
    <section aria-labelledby={id} className={'glass flex flex-col items-start gap-4 bg-gradient-to-r from-accent-500/15 to-transparent p-6 md:flex-row md:items-center ' + className}>
      <div className="flex-1">
        <h2 id={id} className="text-xl font-semibold text-white">See PolForge Virtual SOC on your environment</h2>
        <p className="mt-1 text-slate-200">Contact PolForge LLC for a walkthrough and pricing. This demo uses sample data only.</p>
      </div>
      <ContactButton size="lg" label="Contact PolForge" />
    </section>
  )
}
