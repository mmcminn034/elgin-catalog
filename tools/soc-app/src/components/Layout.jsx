import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Activity, Bot, Grid3x3, LayoutDashboard, LogOut, Menu, Siren, TrendingUp, X, Lock, Building2, ShieldAlert, FileText } from 'lucide-react'
import { Logo } from './Logo.jsx'
import TenantSwitcher, { TenantBadge, PlanBadge } from './TenantSwitcher.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import ContactButton from './Contact.jsx'
import { useStore } from '../store.jsx'
import { APP_VERSION } from '../config.js'
import Toasts from './Toasts.jsx'
import { useDialog } from '../lib/hooks.js'
import { botById } from '../data/bots.js'
import VeteranBadge from './VeteranBadge.jsx'

const NAV = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/alerts', label: 'Alerts', icon: Siren },
  { to: '/bots', label: 'Bot Team', icon: Bot },
  { to: '/activity', label: 'Activity', icon: Activity },
  { to: '/coverage', label: 'ATT&CK Coverage', icon: Grid3x3 },
  { to: '/risks', label: 'Risk Register', icon: ShieldAlert },
  { to: '/templates', label: 'Templates', icon: FileText },
  { to: '/value', label: 'Value & Plans', icon: TrendingUp },
]

function Sidebar({ onNavigate }) {
  const { alerts } = useStore()
  const openCount = alerts.filter((a) => a.status !== 'Closed').length
  return (
    <nav aria-label="Main" className="flex h-full flex-col gap-1 p-3">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} onClick={onNavigate}
          className={({ isActive }) => 'flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition-colors ' + (isActive ? 'bg-accent-400/15 text-accent-100 ring-1 ring-accent-400/30' : 'text-slate-300 hover:bg-white/5 hover:text-white')}>
          <Icon size={19} aria-hidden="true" />
          <span className="flex-1">{label}</span>
          {to === '/alerts' && <span className="rounded-full bg-accent-400/20 px-2 text-sm text-accent-100" aria-label={openCount + ' open alerts'}>{openCount}</span>}
        </NavLink>
      ))}
      <div className="mt-auto space-y-3">
        <div className="rounded-xl border border-accent-400/25 bg-accent-400/5 p-3">
          <p className="font-semibold text-white">Ready to see it on your data?</p>
          <p className="mt-1 text-sm text-slate-300">Talk to PolForge about a walkthrough.</p>
          <ContactButton className="mt-3 w-full" onClick={onNavigate} />
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-300">
          <p className="font-semibold text-white">Demo environment</p>
          <p className="mt-1">Sample data and simulated bot responses. AI agents provide recommendations. Human approval is required for all actions.</p>
        </div>
      </div>
    </nav>
  )
}

function ViewToggle() {
  const { view, setView, toast } = useStore()
  const set = (v) => { setView(v); toast(v === 'owner' ? 'Owner view: multi-tenant switcher enabled' : 'Customer view: single company', 'info') }
  return (
    <div role="group" aria-label="Demo view" className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-0.5 text-sm">
      <span className="px-2 text-slate-300">Demo:</span>
      {['customer', 'owner'].map((v) => (
        <button key={v} type="button" aria-pressed={view === v} onClick={() => set(v)}
          className={'rounded-md px-2.5 py-1 capitalize ' + (view === v ? 'bg-accent-400 font-semibold text-slate-950' : 'text-slate-200 hover:bg-white/10')}>{v}</button>
      ))}
    </div>
  )
}

// Announces the newest feed event to screen readers at most every 30 s, and only while the live feed is running.
function FeedAnnouncer() {
  const { activity, live } = useStore()
  const [msg, setMsg] = useState('')
  const last = useRef(null)
  const latest = useRef(null)
  latest.current = activity[0]
  useEffect(() => {
    if (!live) return
    const iv = setInterval(() => {
      const a = latest.current
      if (a && a.id !== last.current) { last.current = a.id; const b = botById(a.bot); setMsg('Latest activity from ' + (b ? b.name : 'an agent') + ': ' + a.text) }
    }, 30000)
    return () => clearInterval(iv)
  }, [live])
  return <div className="sr-only" role="status" aria-live="polite">{msg}</div>
}

function MobileNav({ onClose }) {
  const ref = useDialog(true, onClose)
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <aside ref={ref} id="mobile-nav" role="dialog" aria-modal="true" aria-label="Navigation" className="absolute inset-y-0 left-0 flex w-72 max-w-[88vw] flex-col overflow-y-auto border-r border-white/10 bg-slate-950">
        <div className="flex items-center justify-between border-b border-white/10 p-3"><Logo size={30} /><button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/10" aria-label="Close navigation menu" onClick={onClose} data-autofocus><X size={20} aria-hidden="true" /></button></div>
        <p className="px-4 pt-3 text-sm text-slate-300">Your Virtual SOC Team, Powered by AI</p>
        <div className="min-h-0 flex-1"><Sidebar onNavigate={onClose} /></div>
      </aside>
    </div>
  )
}

export default function Layout({ children }) {
  const { view, tenant, tenantId, setSignedIn } = useStore()
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const m = document.getElementById('main'); if (m) { m.focus({ preventScroll: true }); m.scrollTo(0, 0) }
  }, [loc.pathname])
  const signOut = () => { try { sessionStorage.removeItem('polforge.demo') } catch (e) { /* ignore */ } setSignedIn(false) }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus() }}>Skip to content</a>
      <header className="z-40 shrink-0 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="flex items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 lg:px-6">
          <button type="button" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-100 hover:bg-white/10 lg:hidden" aria-label="Open navigation menu" aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(true)}><Menu size={22} aria-hidden="true" /></button>
          <div className="hidden sm:block"><Logo size={38} /></div>
          <div className="min-w-0 sm:hidden"><Logo size={30} /></div>
          <p className="ml-3 hidden border-l border-white/15 pl-4 text-slate-300 xl:block">Your Virtual SOC Team, Powered by AI</p>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
            {view === 'owner' ? (
              <>
                <span className="hidden items-center gap-1.5 rounded-lg border border-violet-300/40 bg-violet-400/10 px-2 py-1 text-sm text-violet-100 xl:inline-flex"><Lock size={14} aria-hidden="true" />Owner · multi-tenant</span>
                <TenantSwitcher />
              </>
            ) : tenant && (
              <div className="flex max-w-[11rem] items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1 sm:px-2.5 sm:py-1.5" role="group" aria-label={'Company: ' + tenant.name} title={tenant.name}>
                <TenantBadge t={tenant} size={28} />
                <span className="hidden truncate font-medium text-white sm:inline">{tenant.name}</span>
              </div>
            )}
            <ContactButton size="sm" className="hidden md:inline-flex" />
            <ThemeToggle />
            <button type="button" onClick={signOut} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-100 hover:bg-white/10" aria-label="Sign out of demo" title="Sign out of demo"><LogOut size={20} aria-hidden="true" /></button>
          </div>
        </div>
        {view === 'owner' && tenantId !== 'all' && tenant && (
          <div className="flex items-center gap-2 border-t border-white/5 bg-violet-500/5 px-4 py-1.5 text-sm text-violet-100 lg:px-6" role="note">
            <Building2 size={14} aria-hidden="true" className="shrink-0" /> <span>Viewing <strong className="font-semibold">{tenant.name}</strong> only — <PlanBadge plan={tenant.plan} /> — other tenants' data is not loaded in this scope.</span>
          </div>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        <aside aria-label="Sidebar" className="hidden h-full w-64 shrink-0 overflow-y-auto overscroll-contain border-r border-white/10 lg:block"><Sidebar /></aside>
        {menu && <MobileNav onClose={() => setMenu(false)} />}
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 outline-none lg:px-8" key={loc.pathname}>
          {children}
          <footer className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-5 text-sm text-slate-300 md:flex-row md:items-center md:justify-between">
            <div>
              <p>PolForge™ Virtual SOC <span>{APP_VERSION}</span> · © 2026 PolForge LLC. All rights reserved.</p>
              <p>Demo with sample data. Bot responses in this demo are simulated. AI agents provide recommendations. Human approval is required for all actions.</p>
              <p className="mt-1">All tenants, people, hosts, alerts and risks shown here are synthetic demo data, not real customer data.</p>
              <p className="mt-1">Microsoft, Microsoft 365, Office 365, Entra, Defender, Exchange, SharePoint and OneDrive are trademarks of the Microsoft group of companies.</p>
              <VeteranBadge className="mt-2" />
            </div>
            <ViewToggle />
          </footer>
        </main>
      </div>
      <FeedAnnouncer />
      <Toasts />
    </div>
  )
}
