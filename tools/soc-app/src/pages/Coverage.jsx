import { useState } from 'react'
import { ShieldQuestion } from 'lucide-react'
import { useStore } from '../store.jsx'
import { EmptyState } from '../components/ui.jsx'
import { Card, PageHeader, Mitre } from '../components/ui.jsx'
import { TACTIC_ORDER, TECHNIQUES } from '../data/mitre.js'
import PickTenant from '../components/PickTenant.jsx'

const ST = {
  detected: { label: 'Detected', mark: '●', cls: 'border-red-300/50 bg-red-500/15 text-red-100' },
  covered: { label: 'Covered', mark: '✓', cls: 'border-emerald-300/40 bg-emerald-400/10 text-emerald-100' },
  gap: { label: 'Gap', mark: '○', cls: 'border-yellow-300/50 bg-yellow-400/10 text-yellow-100 border-dashed' },
}

export default function Coverage() {
  const { tenant, tenantId, alerts, setChatBot } = useStore()
  const [sel, setSel] = useState(null)
  if (tenantId === 'all') return <PickTenant what="ATT&CK coverage" />
  const cov = tenant.coverage
  const counts = { detected: 0, covered: 0, gap: 0 }
  Object.values(cov).forEach((v) => counts[v]++)
  const total = Object.keys(cov).length
  const hits = sel ? alerts.filter((a) => a.techniques.includes(sel)) : []
  return (
    <>
      <PageHeader title="MITRE ATT&CK coverage" subtitle={'Tactic-by-technique view for ' + tenant.name + ': what was detected, what a rule covers, and where the gaps are.'} />
      <section aria-label="Coverage summary" className="mb-6 grid gap-4 sm:grid-cols-4">
        <div className="glass p-4"><p className="text-sm text-slate-300">Coverage</p><p className="text-3xl font-semibold text-white">{Math.round(((total - counts.gap) / total) * 100)}%</p><p className="text-sm text-slate-300">{total - counts.gap} of {total} tracked techniques</p></div>
        {Object.entries(ST).map(([k, s]) => <div key={k} className="glass p-4"><p className="text-sm text-slate-300"><span aria-hidden="true">{s.mark} </span>{s.label}</p><p className="text-3xl font-semibold text-white">{counts[k]}</p><p className="text-sm text-slate-300">{k === 'detected' ? 'seen in alerts' : k === 'covered' ? 'rule in place, not seen' : 'no detection yet'}</p></div>)}
      </section>
      {counts.detected === 0 && <section className="glass mb-6" aria-label="No detections"><EmptyState icon={ShieldQuestion} title="No techniques detected in this period" action={<button type="button" className="btn-primary" onClick={() => setChatBot('detection')}>Ask the Detection Engineer about gaps</button>}>That can be good news, but review the gaps below: a technique with no rule can't be detected.</EmptyState></section>}
      <Card title="Technique grid" id="cov-grid" action={<ul className="flex flex-wrap gap-3 text-sm" aria-label="Legend">{Object.values(ST).map((s) => <li key={s.label} className={'rounded-md border px-2 py-0.5 ' + s.cls}><span aria-hidden="true">{s.mark} </span>{s.label}</li>)}</ul>}>
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[1100px] grid-cols-10 gap-2">
            {TACTIC_ORDER.map((tac) => (
              <section key={tac} aria-label={tac + ' tactic'}>
                <h3 className="mb-2 min-h-[2.75rem] border-b border-accent-400/30 pb-1 text-sm font-semibold text-accent-100">{tac}</h3>
                <ul className="space-y-2">
                  {Object.entries(TECHNIQUES).filter(([, v]) => v.tactic === tac).map(([id, v]) => {
                    const s = ST[cov[id]]
                    return (
                      <li key={id}>
                        <button type="button" onClick={() => setSel(id)} aria-pressed={sel === id}
                          className={'w-full rounded-lg border p-2 text-left text-sm transition-transform hover:-translate-y-0.5 ' + s.cls + (sel === id ? ' ring-2 ring-accent-300' : '')}>
                          <span className="mono block font-semibold"><span aria-hidden="true">{s.mark} </span>{id}</span>
                          <span className="block leading-snug">{v.name.replace(/^.*?: /, '')}</span>
                          <span className="mt-1 block text-xs font-semibold uppercase tracking-wide">{s.label}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </Card>
      {sel && (
        <Card title="Technique detail" id="cov-detail" className="mt-6">
          <Mitre id={sel} />
          <p className="mt-2 text-slate-200">Status for {tenant.name}: <strong className="text-white">{ST[cov[sel]].label}</strong>. {cov[sel] === 'gap' ? 'Ask the Detection Engineer bot to draft a rule for this technique.' : cov[sel] === 'detected' ? hits.length + ' alert(s) mapped to this technique.' : 'An enabled rule maps to this technique; nothing seen recently.'}</p>
          {hits.length > 0 && <ul className="mt-2 list-disc pl-5 text-slate-200">{hits.map((a) => <li key={a.id}>{a.id} — {a.title}</li>)}</ul>}
        </Card>
      )}
    </>
  )
}
