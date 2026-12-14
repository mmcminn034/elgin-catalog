import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, SearchX, FileText, Table2, Download, Eye, X, FileWarning } from 'lucide-react'
import { PageHeader, EmptyState, DemoNote } from '../components/ui.jsx'
import { useDialog } from '../lib/hooks.js'
import { Markdown, parseCsv } from '../lib/markdown.jsx'
import { TEMPLATES, TEMPLATE_CATEGORIES, templateUrl } from '../data/templateLib.js'

const NOTICE = 'PolForge LLC starter template, review with your counsel/compliance advisor. Not legal advice.'

function Preview({ t, onClose }) {
  const ref = useDialog(true, onClose)
  const [state, setState] = useState({ loading: true, text: '', error: false })
  useEffect(() => {
    let live = true
    fetch(templateUrl(t.file)).then((r) => { if (!r.ok) throw new Error('bad'); return r.text() })
      .then((text) => live && setState({ loading: false, text, error: false }))
      .catch(() => live && setState({ loading: false, text: '', error: true }))
    return () => { live = false }
  }, [t.file])
  const csv = t.format === 'CSV' && state.text ? parseCsv(state.text).filter((r) => r.length > 1) : null
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-3 sm:p-4">
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="tp-title" className="glass flex max-h-[92dvh] w-full max-w-3xl flex-col bg-slate-900/95">
        <div className="flex items-start gap-3 border-b border-white/10 p-5">
          <div className="min-w-0 flex-1"><h2 id="tp-title" className="text-xl font-semibold text-white">{t.title}</h2><p className="mt-1 text-sm text-slate-300">{t.format} starter template · preview</p></div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-200 hover:bg-white/10" aria-label="Close preview"><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5" tabIndex={0} role="region" aria-label={t.title + ' content'}>
          {state.loading && <p className="text-slate-300" role="status">Loading template…</p>}
          {state.error && <EmptyState icon={FileWarning} title="Could not load this template">Check your connection and try again, or use Download.</EmptyState>}
          {!state.loading && !state.error && !csv && <Markdown text={state.text} />}
          {csv && (
            <div>
              <p className="mb-3 rounded-lg border-l-4 border-accent-400/60 bg-accent-400/5 px-4 py-2 text-slate-100"><strong className="text-white">{NOTICE}</strong> Replace every [bracketed placeholder] before use.</p>
              <p className="mb-2 text-slate-200">The file has {csv[0].length} columns that match the Risk Register page, plus one example row. Open it in a spreadsheet or import it into your own tool.</p>
              <div className="overflow-x-auto rounded-lg border border-white/10" role="region" aria-label="Risk register columns" tabIndex={0}>
                <table className="w-full min-w-[40rem] text-left">
                  <caption className="sr-only">Risk register template columns with example guidance</caption>
                  <thead><tr className="bg-white/5 text-sm text-slate-200"><th scope="col" className="px-3 py-2">Column</th><th scope="col" className="px-3 py-2">Example / guidance</th></tr></thead>
                  <tbody>{csv[0].map((h, i) => <tr key={i} className="border-t border-white/5 align-top"><th scope="row" className="px-3 py-2 font-medium text-slate-100">{h}</th><td className="px-3 py-2 text-slate-200"><span className="rounded bg-accent-400/10 px-0.5 text-accent-100">{(csv[1] || [])[i]}</span></td></tr>)}</tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 p-4">
          <p className="text-sm text-slate-300">Starter content only. Not legal advice.</p>
          <div className="flex gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Close</button>
            <a className="btn-primary" href={templateUrl(t.file)} download={t.file}><Download size={17} aria-hidden="true" />Download {t.format === 'CSV' ? '.csv' : '.md'}</a></div>
        </div>
      </div>
    </div>
  )
}

export default function Templates() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [prev, setPrev] = useState(null)
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    return TEMPLATES.filter((t) => (cat === 'All' || t.category === cat) && (!s || [t.title, t.description, t.category, t.format, ...t.tags].join(' ').toLowerCase().includes(s)))
  }, [q, cat])
  return (
    <>
      <PageHeader title="Templates" subtitle="Starter templates for common security and compliance documents. Preview, download, then make them yours." />
      <div className="mb-4 rounded-xl border border-accent-400/25 bg-accent-400/5 px-4 py-3 text-slate-100"><strong className="text-white">{NOTICE}</strong> Original PolForge starter content; framework names refer to public NIST and CISA guidance, and legal citations refer to public statutes and rules. Each file uses [Company Name] placeholders.</div>
      <div className="glass mb-5 flex flex-wrap items-end gap-4 p-4" role="search" aria-label="Filter templates">
        <label className="flex min-w-[16rem] flex-1 flex-col gap-1"><span className="label">Search</span>
          <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/60 px-3"><Search size={16} className="text-slate-300" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Policy, plan, NIST, checklist…" className="w-full bg-transparent py-2 outline-none placeholder:text-slate-400" /></span></label>
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          {['All', ...TEMPLATE_CATEGORIES].map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={'rounded-full border px-3.5 py-1.5 text-sm font-medium ' + (cat === c ? 'border-accent-300 bg-accent-400 text-slate-950' : 'border-white/15 bg-white/5 text-slate-100 hover:bg-white/10')}>{c}</button>)}
        </div>
        <p className="pb-2 text-slate-300" aria-live="polite">{rows.length} template{rows.length === 1 ? '' : 's'}</p>
      </div>
      {!rows.length && <EmptyState icon={SearchX} title="No templates match" action={<button type="button" className="btn-primary" onClick={() => { setQ(''); setCat('All') }}>Clear filters</button>}>Try a different search or choose All categories.</EmptyState>}
      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {rows.map((t) => {
          const Icon = t.format === 'CSV' ? Table2 : FileText
          return (
            <li key={t.id} className="glass flex min-w-0 flex-col p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-accent-400/30 bg-accent-400/10 text-accent-300"><Icon size={22} aria-hidden="true" /></span>
                <div className="min-w-0 flex-1"><h2 className="text-base font-semibold text-white">{t.title}</h2><p className="mt-0.5 text-sm text-slate-300">{t.category} · {t.format}</p></div>
              </div>
              <p className="mt-3 flex-1 text-slate-200">{t.description}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Frameworks">{t.tags.map((g) => <li key={g} className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-sm text-slate-100">{g}</li>)}</ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn-ghost !px-3 !py-1.5" onClick={() => setPrev(t)} aria-label={'Preview ' + t.title}><Eye size={16} aria-hidden="true" />Preview</button>
                <a className="btn-primary !px-3 !py-1.5" href={templateUrl(t.file)} download={t.file} aria-label={'Download ' + t.title + ' as ' + t.format}><Download size={16} aria-hidden="true" />Download</a>
                {t.id === 'risk' && <Link to="/risks" className="btn-ghost !px-3 !py-1.5">Open Risk Register</Link>}
              </div>
            </li>
          )
        })}
      </ul>
      <DemoNote className="mt-6" />
      {prev && <Preview t={prev} onClose={() => setPrev(null)} />}
    </>
  )
}
