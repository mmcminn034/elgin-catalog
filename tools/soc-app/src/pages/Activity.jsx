import { useState } from 'react'
import { Card, PageHeader } from '../components/ui.jsx'
import ActivityList from '../components/ActivityList.jsx'
import { BOTS } from '../data/bots.js'

export default function Activity() {
  const [f, setF] = useState('all')
  return (
    <>
      <PageHeader title="Activity" subtitle="Everything your agents do, as it happens (simulated events every few seconds).">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2"><span className="label">Agent</span>
            <select value={f} onChange={(e) => setF(e.target.value)} className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2"><option value="all">All agents</option>{BOTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          </label>
        </div>
      </PageHeader>
      <Card title="Live activity feed" id="act-feed">
        <ActivityList limit={60} filter={f} onClearFilter={() => setF('all')} />
      </Card>
    </>
  )
}
