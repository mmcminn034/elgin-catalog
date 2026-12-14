import { MessageSquare } from 'lucide-react'
import { useStore } from '../store.jsx'
import { PageHeader } from '../components/ui.jsx'
import { BOTS } from '../data/bots.js'
import { botState, STATUS_LABEL, STATUS_CLS } from '../data/botstate.js'
import { BotIcon } from '../components/BotIcon.jsx'
import PickTenant from '../components/PickTenant.jsx'

export default function Bots() {
  const { tenant, tenantId, setChatBot } = useStore()
  if (tenantId === 'all') return <PickTenant what="the bot team" />
  return (
    <>
      <PageHeader title="Bot Team" subtitle={'Six specialist AI agents working for ' + tenant.name + '. Open one to chat, run quick actions or hand work off. (Simulated in this demo.)'} />
      <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {BOTS.map((b) => {
          const s = botState(b, tenant)
          return (
            <li key={b.id} className="glass glass-hover flex flex-col p-5">
              <div className="flex items-start gap-3">
                <BotIcon bot={b} size={48} />
                <div className="min-w-0 flex-1"><h2 className="text-lg font-semibold text-white">{b.name}</h2><p className="text-sm text-slate-300">{b.title}</p></div>
                <span className={'rounded-md border px-2 py-0.5 text-sm ' + STATUS_CLS[s.status]}>{STATUS_LABEL[s.status]}</span>
              </div>
              <p className="mt-3 text-slate-200">{b.does}</p>
              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3"><p className="text-sm text-slate-300">Current task</p><p className="text-slate-100">{s.task}</p></div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                {s.stats.map((x) => <div key={x.k} className="rounded-lg bg-white/[0.03] p-2"><dt className="text-sm text-slate-300">{x.k}</dt><dd className="text-lg font-semibold text-white tabular-nums">{x.v}</dd></div>)}
              </dl>
              <button type="button" className="btn-primary mt-5" onClick={() => setChatBot(b.id)} aria-label={'Open chat with ' + b.name}><MessageSquare size={17} aria-hidden="true" />Chat with {b.name}</button>
            </li>
          )
        })}
      </ul>
      <p className="mt-4 text-sm text-slate-300">Stats are sample data for the demo.</p>
    </>
  )
}
