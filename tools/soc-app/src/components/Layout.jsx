import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Activity, Bot, Grid3x3, LayoutDashboard, LogOut, Menu, Siren, TrendingUp, X, Lock, Building2 } from 'lucide-react'
import { Logo, LogoMark } from './Logo.jsx'
import TenantSwitcher, { TenantBadge, PlanBadge } from './TenantSwitcher.jsx'
import { useStore } from '../store.jsx'
import { APP_VERSION } from '../config.js'
import Toasts from './Toasts.jsx'

const NAV = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/alerts', label: 'Alerts', icon: Siren },
  { to: '/bots', label: 'Bot Team', icon: Bot },
  { to: '/activity', label: 'Activity', icon: Activity },
  { to: '/coverage', label: 'ATT&CK Coverage', icon: Grid3x3 },
  { to: '/value', label: 'Value & Plans', icon: TrendingUp },
]

function Sidebar({ onNavigate }) {
  const { alerts } = useStore()
  const openCount = alerts.filter((a) => a.status !== 'Closed').length
  return (
    <nav aria-label="Main" className="flex h-full flex-col gap-1 p-3">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} onClick={onNavigate}
          className={({ isActive }) => 'flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition-colors ' + (isActive ? 'bg-cyan-400/15 text-cyan-100 ring-1 ring-cyan-400/30' : 'text-slate-300 hover:bg-white/5 hover:text-white')}>
          <Icon size={19} aria-hidden="true" />
          <span className="flex-1">{label}</span>
          {to === '/alerts' && <span className="rounded-full bg-cyan-400/20 px-2 text-sm text-cyan-100" aria-label={openCount + ' open alerts'}>{openCount}</span>}
        </NavLink>
      ))}
      <div className="mt-auto rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3 text-sm text-slate-300">
        <p className="font-semibold text-cyan-100">Demo environment</p>
        <p className="mt-1">Sample data and simulated bot responses. AI agents provide recommendations. Human approval is required for all actions.</p>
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
          className={'rounded-md px-2.5 py-1 capitalize ' + (view === v ? 'bg-cyan-400 font-semibold text-slate-950' : 'text-slate-200 hover:bg-white/10')}>{v}</button>
      ))}
    </div>
  )
}

export default function Layout({ children }) {
  const { view, tenant, tenantId, setSignedIn } = useStore()
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  const signOut = () => { try { sessionStorage.removeItem('polforge.demo') } catch (e) { /* ignore */ } setSignedIn(false) }

  return (
    <div className="min-h-screen">
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus() }}>Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="flex items-center gap-3 px-4 py-3 lg:px-6">
          <button type="button" className="rounded-lg p-2 text-slate-200 hover:bg-white/10 lg:hidden" aria-label="Open navigation menu" aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(true)}><Menu size={22} aria-hidden="true" /></button>
          <div className="hidden sm:block"><Logo /></div>
          <div className="sm:hidden"><Logo compact size={30} /></div>
          <div className="ml-auto flex items-center gap-3">
            {view === 'owner' ? (
              <>
                <span className="hidden items-center gap-1.5 rounded-lg border border-violet-300/40 bg-violet-400/10 px-2 py-1 text-sm text-violet-100 md:inline-flex"><Lock size={14} aria-hidden="true" />Owner · multi-tenant</span>
                <TenantSwitcher />
              </>
            ) : tenant && (
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5" aria-label={'Company: ' + tenant.name}>
                <TenantBadge t={tenant} size={28} />
                <span className="font-medium text-white">{tenant.name}</span>
              </div>
            )}
            <button type="button" onClick={signOut} className="rounded-lg p-2 text-slate-200 hover:bg-white/10" aria-label="Sign out of demo"><LogOut size={20} aria-hidden="true" /></button>
          </div>
        </div>
        {view === 'owner' && tenantId !== 'all' && tenant && (
          <div className="flex items-center gap-2 border-t border-white/5 bg-violet-500/5 px-4 py-1.5 text-sm text-violet-100 lg:px-6" role="note">
            <Building2 size={14} aria-hidden="true" /> Viewing <strong className="font-semibold">{tenant.name}</strong> only — <PlanBadge plan={tenant.plan} /> — other tenants' data is not loaded in this scope.
          </div>
        )}
      </header>

      <div className="flex">
        <aside aria-label="Sidebar" className="sticky top-[65px] hidden h-[calc(100vh-65px)] w-64 shrink-0 border-r border-white/10 lg:block"><Sidebar /></aside>
        {menu && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
            <div className="absolute inset-0 bg-black/60" onClick={() => setMenu(false)} />
            <aside id="mobile-nav" className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-slate-950">
              <div className="flex items-center justify-between border-b border-white/10 p-3"><LogoMark size={30} /><button type="button" className="rounded-lg p-2 hover:bg-white/10" aria-label="Close navigation menu" onClick={() => setMenu(false)}><X size={20} aria-hidden="true" /></button></div>
              <Sidebar onNavigate={() => setMenu(false)} />
            </aside>
          </div>
        )}
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 outline-none lg:px-8" key={loc.pathname}>
          {children}
          <footer className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-5 text-sm text-slate-300 md:flex-row md:items-center md:justify-between">
            <div>
              <p>Polforge Virtual SOC <span className="mono">{APP_VERSION}</span> · © Polforge LLC</p>
              <p>Demo with sample data. Bot responses in this demo are simulated. AI agents provide recommendations. Human approval is required for all actions.</p>
            </div>
            <ViewToggle />
          </footer>
        </main>
      </div>
      <Toasts />
    </div>
  )
}
