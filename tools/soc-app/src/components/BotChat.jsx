import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Send, Sparkles, ArrowRightLeft, MessageSquareText, ClipboardPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { useRisks } from '../risks-store.jsx'
import { suggestFromReply } from '../data/risks.js'
import { useDialog } from '../lib/hooks.js'
import { BOTS, botById } from '../data/bots.js'
import { answer } from '../data/brain.js'
import { Confidence, WhyTrail, DemoNote, EmptyState } from './ui.jsx'
import { BotIcon } from './BotIcon.jsx'

function Artifact({ a }) {
  const label = a.kind === 'kql' ? 'KQL' : a.kind === 'log' ? 'Log' : a.kind === 'mitre' ? 'MITRE' : a.label
  if (a.kind === 'kql' || a.kind === 'log') {
    return <div><span className="text-sm text-slate-300">{a.label || label}</span><pre className="mono mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-white/10 code-block p-2.5 text-sm text-accent-50">{a.text}</pre></div>
  }
  return <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-sm"><span className="text-slate-300">{a.label}:</span><span className="mono text-slate-100">{a.text}</span></span>
}

export default function BotChat() {
  const store = useStore()
  const risksApi = useRisks()
  const navigate = useNavigate()
  const { chatBot, setChatBot, tenant, tenantId, chats, pushChat, addActivity, toast } = store
  const bot = chatBot ? botById(chatBot) : null
  const key = tenantId + ':' + chatBot
  const msgs = chats[key] || []
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const [announce, setAnnounce] = useState('')
  const ref = useDialog(!!bot, () => setChatBot(null))
  const end = useRef(null)
  useEffect(() => { if (end.current) end.current.scrollIntoView({ block: 'end' }) }, [msgs.length, typing])

  const ask = (q) => {
    if (!q.trim() || typing || !tenant) return
    pushChat(key, { from: 'user', text: q })
    setTyping(true)
    const ctx = { t: tenant, alerts: tenant.alerts, coverage: tenant.coverage, risks: risksApi.getRisks(tenant.id) }
    const { response, handoff } = answer(chatBot, q, ctx)
    setTimeout(() => {
      setTyping(false)
      const who = botById(handoff || chatBot)
      setAnnounce(who.name + ' replied' + (response.confidence ? ' with ' + response.confidence + ' percent confidence' : '') + ': ' + response.text.replace(/\s+/g, ' ').slice(0, 160))
      if (handoff) {
        const to = botById(handoff)
        pushChat(key, { from: 'system', text: bot.name + ' handed off to ' + to.name })
        addActivity(tenant.id, chatBot, 'Hand-off: ' + bot.name + ' → ' + to.name + ' — "' + q + '"', 'handoff')
        toast(bot.name + ' handed off to ' + to.name, 'info')
        pushChat(key, { from: 'bot', bot: handoff, ...response })
      } else {
        pushChat(key, { from: 'bot', bot: chatBot, ...response })
      }
    }, 900 + Math.random() * 700)
  }

  return (
    <AnimatePresence>
      {bot && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setChatBot(null)} />
          <motion.aside ref={ref} role="dialog" aria-modal="true" aria-labelledby="chat-title" aria-describedby="chat-note"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 260 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-white/10 bg-slate-950/95 backdrop-blur-xl">
            <div className="flex items-center gap-3 border-b border-white/10 p-4">
              <BotIcon bot={bot} size={40} />
              <div className="min-w-0 flex-1">
                <h2 id="chat-title" className="text-lg font-semibold text-white">{bot.name}</h2>
                <p className="text-sm text-slate-300">{bot.title} · {tenant ? tenant.name : ''} · <span className="text-yellow-100">Simulated demo</span></p>
              </div>
              <button type="button" onClick={() => setChatBot(null)} className="rounded-lg p-2 text-slate-200 hover:bg-white/10" aria-label={'Close chat with ' + bot.name}><X size={20} aria-hidden="true" /></button>
            </div>
            <p id="chat-note" className="border-b border-white/10 bg-yellow-300/5 px-4 py-2 text-sm text-yellow-50">Simulated responses (no live AI). AI agents provide recommendations. Human approval is required for all actions.</p>

            <div className="flex-1 space-y-4 overflow-y-auto p-4" role="log" aria-label="Conversation">
              {!msgs.length && (
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-slate-200">
                  <p className="flex items-center gap-2 font-medium text-white"><Sparkles size={17} className="text-accent-300" aria-hidden="true" />Hi, I'm your {bot.title}.</p>
                  <p className="mt-1">{bot.does}</p>
                  <EmptyState icon={MessageSquareText} title="No conversation yet" className="pb-2 pt-6" action={<button type="button" className="btn-primary" onClick={() => ask(bot.chips[0])} disabled={typing}>{bot.chips[0]}</button>}>Pick a quick action, or type a question below.</EmptyState>
                </div>
              )}
              {msgs.map((m, i) => {
                if (m.from === 'user') return <div key={i} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-accent-400 px-4 py-2 text-slate-950">{m.text}</div>
                if (m.from === 'system') return <p key={i} className="flex items-center justify-center gap-2 text-sm text-violet-200"><ArrowRightLeft size={15} aria-hidden="true" />{m.text}</p>
                const b = botById(m.bot)
                return (
                  <div key={i} className="max-w-[95%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.04] p-4" data-testid="bot-reply">
                    <div className="mb-2 flex flex-wrap items-center gap-2"><BotIcon bot={b} size={24} /><span className="font-medium text-white">{b.name}</span><Confidence value={m.confidence} /><span className="text-sm text-slate-300">AI-suggested · review required</span></div>
                    <p className="whitespace-pre-line text-slate-100">{m.text}</p>
                    {m.artifacts && m.artifacts.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{m.artifacts.map((a, k) => <div key={k} className={a.kind === 'kql' || a.kind === 'log' ? 'w-full' : ''}><Artifact a={a} /></div>)}</div>}
                    <WhyTrail why={m.why} id={key + '-' + i} />
                    {m.alertId && <button type="button" className="mt-2 text-sm text-accent-200 underline underline-offset-2" onClick={() => { const a = tenant.alerts.find((x) => x.id === m.alertId); setChatBot(null); setTimeout(() => store.openAlert(a), 250) }}>Open alert {m.alertId}</button>}
                    {m.link && <button type="button" className="mt-2 mr-3 text-sm text-accent-200 underline underline-offset-2" onClick={() => { setChatBot(null); navigate(m.link.to) }}>{m.link.label}</button>}
                    <button type="button" className="btn-ghost mt-3 !px-3 !py-1.5 text-sm" onClick={() => risksApi.openRiskDialog(tenant.id, suggestFromReply(m, m.bot, m.alertId ? tenant.alerts.find((x) => x.id === m.alertId) : null), 'finding')}><ClipboardPlus size={15} aria-hidden="true" />Add to Risk Register</button>
                    {m.followups && m.followups.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{m.followups.map((f) => <button key={f} type="button" className="chip" onClick={() => ask(f)}>{f}</button>)}</div>}
                  </div>
                )
              })}
              {typing && <div className="flex items-center gap-2 text-sm text-slate-300"><span className="typing" aria-hidden="true"><span /><span /><span /></span>{bot.name} is typing…</div>}
              <div ref={end} />
            </div>

            <div className="border-t border-white/10 p-4">
              <div className="sr-only" role="status" aria-live="polite">{announce}</div>
              <div className="mb-3 flex flex-wrap gap-2" aria-label="Quick actions">{bot.chips.map((c) => <button key={c} type="button" className="chip" onClick={() => ask(c)} disabled={typing}>{c}</button>)}</div>
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(text); setText('') }}>
                <label htmlFor="chat-input" className="sr-only">Message {bot.name}</label>
                <input id="chat-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={'Ask ' + bot.name + '… (e.g. "password spray", "NIST")'} autoComplete="off"
                  className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-slate-100 placeholder:text-slate-400" />
                <button type="submit" className="btn-primary" aria-label="Send message" disabled={!text.trim() || typing}><Send size={17} aria-hidden="true" /></button>
              </form>
              <DemoNote className="mt-2" />
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

export { BOTS }
