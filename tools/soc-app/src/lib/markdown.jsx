import { Fragment } from 'react'

// Tiny markdown renderer for the starter templates. Produces React elements only (no raw HTML injection).
// Supports: headings, paragraphs, bold, bullet/numbered/checkbox lists, tables, blockquotes, horizontal rules.
const PH = /(\[[^\]\n]*[A-Za-z0-9][^\]\n]*\])/g

function inline(text, key) {
  const out = []
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  parts.forEach((p, i) => {
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) out.push(<strong key={key + 'b' + i} className="font-semibold text-white">{ph(p.slice(2, -2), key + 'b' + i)}</strong>)
    else out.push(<Fragment key={key + 'p' + i}>{ph(p, key + 'p' + i)}</Fragment>)
  })
  return out
}
function ph(text, key) {
  return text.split(PH).map((s, i) => (i % 2 ? <span key={key + 'h' + i} className="rounded bg-accent-400/10 px-0.5 text-accent-100">{s}</span> : <Fragment key={key + 's' + i}>{s}</Fragment>))
}
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())

export function Markdown({ text }) {
  const lines = text.replace(/\r/g, '').split('\n')
  const out = []
  let i = 0, k = 0
  while (i < lines.length) {
    const ln = lines[i]
    if (!ln.trim()) { i++; continue }
    const key = 'k' + k++
    if (/^# /.test(ln)) { i++; continue } // the title is shown by the dialog or page heading
    if (/^## /.test(ln)) { out.push(<h3 key={key} className="mb-2 mt-6 text-lg font-semibold text-accent-100">{inline(ln.slice(3), key)}</h3>); i++; continue }
    if (/^### /.test(ln)) { out.push(<h4 key={key} className="mb-1 mt-4 font-semibold text-white">{inline(ln.slice(4), key)}</h4>); i++; continue }
    if (/^---+$/.test(ln.trim())) { out.push(<hr key={key} className="my-4 border-white/10" />); i++; continue }
    if (/^>/.test(ln)) {
      const buf = []
      while (i < lines.length && /^>/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, '')); i++ }
      out.push(<blockquote key={key} className="my-3 rounded-lg border-l-4 border-accent-400/60 bg-accent-400/5 px-4 py-2 text-slate-100">{inline(buf.join(' '), key)}</blockquote>)
      continue
    }
    if (/^\|/.test(ln) && /^\|?\s*:?-{2,}/.test(lines[i + 1] || '')) {
      const head = cells(ln); i += 2
      const rows = []
      while (i < lines.length && /^\|/.test(lines[i])) { rows.push(cells(lines[i])); i++ }
      out.push(
        <div key={key} className="my-3 overflow-x-auto rounded-lg border border-white/10" role="region" aria-label={'Table: ' + head.join(', ')} tabIndex={0}>
          <table className="w-full min-w-[32rem] text-left">
            <thead className="bg-white/5 text-sm text-slate-200"><tr>{head.map((h, c) => <th key={c} scope="col" className="border-b border-white/10 px-3 py-2 font-semibold">{inline(h, key + 'h' + c)}</th>)}</tr></thead>
            <tbody>{rows.map((r, ri) => <tr key={ri} className="border-b border-white/5 align-top">{r.map((c, ci) => ci === 0 ? <th key={ci} scope="row" className="px-3 py-2 font-medium text-slate-100">{inline(c, key + ri + ci)}</th> : <td key={ci} className="px-3 py-2 text-slate-200">{inline(c, key + ri + ci)}</td>)}</tr>)}</tbody>
          </table>
        </div>)
      continue
    }
    if (/^- /.test(ln)) {
      const items = []
      while (i < lines.length && /^- /.test(lines[i])) { items.push(lines[i].slice(2)); i++ }
      out.push(<ul key={key} className="my-2 space-y-1.5">{items.map((t, ix) => {
        const box = /^\[( |x)\] /.exec(t)
        return box
          ? <li key={ix} className="flex gap-2 text-slate-200"><span aria-hidden="true" className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded border border-slate-400" /><span><span className="sr-only">Checklist item: </span>{inline(t.slice(4), key + ix)}</span></li>
          : <li key={ix} className="ml-5 list-disc text-slate-200">{inline(t, key + ix)}</li>
      })}</ul>)
      continue
    }
    if (/^\d+\. /.test(ln)) {
      const items = []
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(lines[i].replace(/^\d+\. /, '')); i++ }
      out.push(<ol key={key} className="my-2 space-y-1.5">{items.map((t, ix) => <li key={ix} className="ml-5 list-decimal text-slate-200">{inline(t, key + ix)}</li>)}</ol>)
      continue
    }
    const buf = []
    while (i < lines.length && lines[i].trim() && !/^(#|>|- |\d+\. |\|)/.test(lines[i])) { buf.push(lines[i]); i++ }
    if (!buf.length) { i++; continue }
    out.push(<p key={key} className="my-2 text-slate-200">{inline(buf.join(' '), key)}</p>)
  }
  return <div>{out}</div>
}

// Minimal CSV parser (quoted fields, doubled quotes) for previewing the Risk Register template.
export function parseCsv(text) {
  const rows = []; let row = [], cur = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n') { row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = '' }
    else cur += c
  }
  if (cur || row.length) { row.push(cur.replace(/\r$/, '')); rows.push(row) }
  return rows
}
