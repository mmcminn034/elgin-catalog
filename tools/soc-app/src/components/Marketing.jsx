import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Building2, Bot, ArrowRight } from 'lucide-react'
import ContactButton from './Contact.jsx'
import { BrandBackdrop } from './Logo.jsx'
import VeteranBadge from './VeteranBadge.jsx'
import { ROLES, TOTAL_BASE, TOTAL_LOADED, MSSP, ILLUSTRATIVE, k, usd, range, money } from '../data/costs.js'

export function IllustrativeLabel({ className = '' }) {
  return <p className={'inline-block rounded-md border border-yellow-300/50 bg-yellow-400/10 px-2 py-0.5 text-sm text-yellow-100 ' + className}>{ILLUSTRATIVE}</p>
}

export function MarketingHero() {
  return (
    <section aria-labelledby="mkt-hero" className="glass relative isolate mb-6 overflow-hidden bg-gradient-to-br from-accent-500/15 via-transparent to-violet-500/10 p-6 sm:p-8 lg:p-10">
      <BrandBackdrop className="brand-backdrop-soft" />
      <div className="relative z-10">
      <div className="flex flex-wrap items-center gap-3"><VeteranBadge size="lg" /></div>
      <h1 id="mkt-hero" className="mt-4 max-w-4xl text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">Enterprise-grade SOC coverage without enterprise SOC pricing</h1>
      <p className="mt-4 max-w-3xl text-lg text-slate-200">Specialist AI agents for every SOC role, for less than a traditional MSSP or a single senior hire.</p>
      <p className="mt-3 max-w-3xl text-slate-300">Full virtual SOC team: CISO, Analyst, Threat Hunter, Red Team, Detection Engineer and Compliance AI agents, at a fraction of the cost of hiring or of traditional MSSP pricing.</p>
      <p className="mt-3 max-w-3xl text-slate-300">AI agents provide recommendations. Human approval remains in the loop for every action.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ContactButton size="lg" />
        <button type="button" className="btn-ghost" onClick={() => { const el = document.getElementById('cost-compare'); if (el) { el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }) } }}>Compare costs</button>
      </div>
      <p className="mt-4 text-sm text-slate-300">Pricing: Contact PolForge LLC for pricing. Cost figures below are illustrative examples.</p>
    </div>
    </section>
  )
}

function Bar({ label, icon: Icon, width, text, tone, children }) {
  return (
    <li>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="flex items-center gap-2 font-semibold text-white"><Icon size={18} aria-hidden="true" className="text-accent-300" />{label}</span>
        <span className="text-slate-200">{text}</span>
      </div>
      <div className="h-9 w-full overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
        <div className={'flex h-full items-center rounded-lg px-3 text-sm font-semibold ' + tone} style={{ width: width + '%', minWidth: children ? '0' : undefined }}>{children}</div>
      </div>
    </li>
  )
}

export function CostComparison() {
  const humanMid = (TOTAL_LOADED[0] + TOTAL_LOADED[1]) / 2
  const msspMid = (MSSP.year[0] + MSSP.year[1]) / 2
  const msspWidth = Math.max(8, Math.round((msspMid / humanMid) * 100))
  return (
    <section aria-labelledby="cost" id="cost-compare" className="glass mt-6 scroll-mt-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id="cost" className="text-xl font-semibold text-white">What a human-equivalent SOC team costs</h2>
        <IllustrativeLabel />
      </div>
      <p className="mt-2 max-w-3xl text-slate-300">Base salary ranges for six specialist roles, with fully loaded cost (salary plus benefits, taxes and overhead) shown at about 1.3 times base.</p>

      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Human-equivalent annual cost table, scrollable">
        <table className="w-full min-w-[34rem] text-left">
          <caption className="sr-only">Human-equivalent annual cost by role: base salary range and fully loaded range at about 1.3 times base. {ILLUSTRATIVE}.</caption>
          <thead>
            <tr className="border-b border-white/10 text-sm text-slate-300">
              <th scope="col" className="py-2 pr-3 font-medium">Role</th>
              <th scope="col" className="py-2 pr-3 font-medium">Base salary (annual)</th>
              <th scope="col" className="py-2 font-medium">Fully loaded (about 1.3x)</th>
            </tr>
          </thead>
          <tbody>
            {ROLES.map((r) => (
              <tr key={r.id} className="border-b border-white/5">
                <th scope="row" className="py-2.5 pr-3 font-medium text-white">{r.role}</th>
                <td className="py-2.5 pr-3 tabular-nums text-slate-200">{range(r.base, r.plus)}</td>
                <td className="py-2.5 tabular-nums text-slate-200">{range(r.loaded, r.plus)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold text-white">
              <th scope="row" className="py-3 pr-3">Total for all six roles</th>
              <td className="py-3 pr-3 tabular-nums">{range(TOTAL_BASE)}+</td>
              <td className="py-3 tabular-nums">{range(TOTAL_LOADED)}+</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-300">Fully loaded figures are the base range multiplied by 1.3 and rounded to the nearest $5k. Totals add the six rounded ranges; the “+” reflects the open-ended CISO range.</p>
      <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-slate-100">A small human team of 4–6 specialists can exceed $600k–$900k+ per year before tools and overhead.</p>

      <h3 className="mt-8 text-lg font-semibold text-white">Side-by-side comparison</h3>
      <ul className="mt-4 space-y-5" aria-label="Annual cost comparison">
        <Bar label="Human team (all six roles, fully loaded)" icon={Users} width={100} text={range(TOTAL_LOADED) + '+ per year'} tone="bg-slate-500/70 text-white" />
        <Bar label="Traditional MSSP for SMBs" icon={Building2} width={msspWidth} text={'Typically ' + money(MSSP.month) + '+/month, about ' + money(MSSP.year) + '+/year'} tone="bg-yellow-500/70 text-slate-950" />
        <li>
          <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="flex items-center gap-2 font-semibold text-white"><Bot size={18} aria-hidden="true" className="text-accent-300" />PolForge Virtual SOC</span>
            <span className="text-slate-200">Contact PolForge LLC for pricing</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent-400/50 bg-gradient-to-r from-accent-400/25 to-accent-400/5 p-3">
            <span className="font-semibold text-accent-100">Full virtual SOC team at a fraction of the cost</span>
            <ContactButton size="sm" />
          </div>
        </li>
      </ul>
      <p className="mt-3 text-sm text-slate-300">Bars compare the midpoints of the annual ranges for the human team and a traditional MSSP. PolForge pricing is not shown as a number; <span className="whitespace-nowrap">Contact PolForge LLC for pricing</span>. Traditional MSSP pricing for SMBs is typically $2,000–$7,000+/month depending on size. {ILLUSTRATIVE}.</p>
    </section>
  )
}

export function TeamBuilder() {
  const [on, setOn] = useState(() => ROLES.map((r) => r.id))
  const toggle = (id) => setOn((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const picked = ROLES.filter((r) => on.includes(r.id))
  const total = picked.reduce((a, r) => a + r.midpoint, 0)
  const lo = picked.reduce((a, r) => a + r.loaded[0], 0)
  const hi = picked.reduce((a, r) => a + r.loaded[1], 0)
  return (
    <section aria-labelledby="build" id="build-team" className="glass mt-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id="build" className="text-xl font-semibold text-white">Build your team</h2>
        <IllustrativeLabel />
      </div>
      <p className="mt-2 max-w-3xl text-slate-300">Choose the specialist roles you would otherwise hire. The total uses the midpoint of each role’s fully loaded range. PolForge covers these roles with specialist AI agents, and your people approve every action.</p>
      <fieldset className="mt-4">
        <legend className="label mb-2">Roles to include</legend>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {ROLES.map((r) => {
            const checked = on.includes(r.id)
            return (
              <label key={r.id} className={'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ' + (checked ? 'border-accent-400/50 bg-accent-400/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/5')}>
                <input type="checkbox" checked={checked} onChange={() => toggle(r.id)} className="mt-1 h-5 w-5 shrink-0 accent-accent-400" />
                <span className="min-w-0">
                  <span className="block font-medium text-white">{r.role}</span>
                  <span className="block text-sm text-slate-300">Midpoint, fully loaded: {usd(r.midpoint)} / year</span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-accent-400/30 bg-accent-400/10 p-5">
          <p className="text-slate-200">Human cost of {picked.length} selected {picked.length === 1 ? 'role' : 'roles'} (midpoints, fully loaded)</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums text-white" aria-live="polite">{usd(total)}<span className="text-lg font-normal text-slate-300"> / year</span></p>
          {picked.length > 0 && <p className="mt-1 text-sm text-slate-300">Range: {k(lo)}–{k(hi)}+ per year, fully loaded</p>}
        </div>
        <div className="flex flex-col justify-center rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <p className="font-semibold text-white">PolForge Virtual SOC</p>
          <p className="mt-1 text-slate-300">Specialist AI agents for the roles you selected, at a fraction of the cost of hiring.</p>
          <p className="mt-1 font-medium text-accent-100">Contact PolForge LLC for pricing</p>
          <ContactButton size="sm" className="mt-3 self-start" />
        </div>
      </div>
      {picked.length === 0 && <p className="mt-3 text-slate-300">Select at least one role to see a total.</p>}
      <p className="mt-3 text-sm text-slate-300">{ILLUSTRATIVE}. Midpoints are estimates, not a quote.</p>
    </section>
  )
}

export function OverviewValueStrip() {
  return (
    <section aria-labelledby="ov-value" className="glass mb-6 flex flex-col gap-4 bg-gradient-to-r from-accent-500/10 to-transparent p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2"><VeteranBadge /><h2 id="ov-value" className="sr-only">Value and company</h2></div>
        <p className="mt-2 font-semibold text-white">Enterprise-grade SOC coverage without enterprise SOC pricing</p>
        <p className="mt-1 text-slate-300">Full virtual SOC team of six specialist AI agents, at a fraction of the cost of hiring or of traditional MSSP pricing. Human approval remains in the loop.</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <Link to="/value" className="btn-ghost">See cost comparison<ArrowRight size={16} aria-hidden="true" /></Link>
        <ContactButton size="sm" />
      </div>
    </section>
  )
}
