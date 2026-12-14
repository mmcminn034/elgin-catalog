import { Lock } from 'lucide-react'
import { useStore } from '../store.jsx'
import { TenantBadge, PlanBadge } from './TenantSwitcher.jsx'
export default function PickTenant({ what }) {
  const { tenants, setTenantId } = useStore()
  return (
    <section className="glass mx-auto max-w-2xl p-8 text-center" aria-labelledby="pick">
      <Lock size={28} className="mx-auto text-accent-300" aria-hidden="true" />
      <h1 id="pick" className="mt-3 text-2xl font-semibold text-white">Choose a tenant to view {what}</h1>
      <p className="mt-2 text-slate-300">Bots and coverage work inside one tenant's isolated scope.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {tenants.map((t) => <li key={t.id}><button type="button" onClick={() => setTenantId(t.id)} className="glass glass-hover flex w-full flex-col items-center gap-2 p-4"><TenantBadge t={t} size={40} /><span className="font-medium text-white">{t.name}</span><PlanBadge plan={t.plan} /></button></li>)}
      </ul>
    </section>
  )
}
