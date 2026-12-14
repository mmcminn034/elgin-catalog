import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useStore } from '../store.jsx'
import { Card, PageHeader } from '../components/ui.jsx'
import ActivityList from '../components/ActivityList.jsx'
import { BOTS } from '../data/bots.js'

export default function Activity() {
  const { live, setLive } = useStore()
  const [f, setF] = useState('all')
  return (
    <>
      <PageHeader title="Activity" subtitle="Everything your agents do, as it happens (simulated events every few seconds).">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2"><span className="label">Agent</span>
            <select value={f} onChange={(e) => setF(e.target.value)} className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2"><option value="all">All agents</option>{BOTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          </label>
          <button type="button" className="btn-ghost" onClick={() => setLive(!live)} aria-pressed={!live}>{live ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{live ? 'Pause live feed' : 'Resume live feed'}</button>
        </div>
      </PageHeader>
      <Card title={<span className="flex items-center gap-2">{live && <span className="live-dot h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />}{live ? 'Live' : 'Paused'}</span>} id="act-feed">
        <ActivityList limit={60} filter={f} />
      </Card>
    </>
  )
}
