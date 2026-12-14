import { Bot, ShieldCheck, Grid3x3, ArrowRight } from 'lucide-react'
import { Logo } from '../components/Logo.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { useStore } from '../store.jsx'
import { APP_VERSION } from '../config.js'
import VeteranBadge from '../components/VeteranBadge.jsx'
import { BrandBackdrop } from '../components/Logo.jsx'

export default function Login() {
  const { setSignedIn, view } = useStore()
  const enter = () => { try { sessionStorage.setItem('polforge.demo', '1') } catch (e) { /* ignore */ } setSignedIn(true) }
  return (
    <main id="main" className="relative isolate grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      <BrandBackdrop />
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <div className="relative z-10 w-full max-w-5xl">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <section aria-labelledby="hero">
            <Logo size={60} />
            <div className="mt-5"><VeteranBadge /></div>
            <h1 id="hero" className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Your Virtual SOC Team, <span className="bg-gradient-to-r from-accent-300 to-accent-500 bg-clip-text text-transparent">Powered by AI</span></h1>
            <p className="mt-4 text-lg text-slate-300">AI SOC Agents That Work Like Your Best Analysts. Six specialist agents triage, hunt, test and report, and every action waits for a person to approve it.</p>
            <ul className="mt-6 space-y-2 text-slate-200">
              <li className="flex items-center gap-2"><Bot size={18} className="text-accent-300" aria-hidden="true" />CISO, Analyst, Threat Hunter, Red Team, Detection and Compliance agents</li>
              <li className="flex items-center gap-2"><Grid3x3 size={18} className="text-accent-300" aria-hidden="true" />MITRE ATT&CK mapping and coverage on every alert</li>
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-accent-300" aria-hidden="true" />Human approval required for all actions</li>
            </ul>
          </section>
          <section aria-labelledby="signin" className="glass p-8">
            <h2 id="signin" className="text-xl font-semibold text-white">Interactive demo</h2>
            <p className="mt-2 text-slate-300">Explore with sample data. No account needed, nothing is stored, and bot responses are simulated.</p>
            <button type="button" onClick={enter} className="btn-primary mt-6 w-full py-3 text-lg" autoFocus>Enter demo <ArrowRight size={19} aria-hidden="true" /></button>
            <p className="mt-4 text-sm text-slate-300">Opening the <strong className="text-white">{view === 'owner' ? 'Owner (multi-tenant)' : 'Customer'}</strong> view. Switch any time from the footer.</p>
            <p className="mt-6 border-t border-white/10 pt-4 text-sm text-slate-300">PolForge™ Virtual SOC {APP_VERSION} · © 2026 PolForge LLC. All rights reserved. · Demo environment with synthetic data</p>
          </section>
        </div>
      </div>
    </main>
  )
}
