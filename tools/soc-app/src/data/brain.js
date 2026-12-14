// Simulated bot "brain" for the demo. No AI model is called: responses are canned, tenant-aware templates
// selected by quick-action chip or keyword match. Every answer carries a confidence %, an evidence trail,
// artifacts (log lines, KQL, entities, MITRE IDs) and follow-up chips.
import { techName } from './mitre.js'
import { scoreOf, ratingOf, isOpen, isOverdue } from './risks.js'

const SEV = { critical: 4, high: 3, medium: 2, low: 1 }
const open = (alerts) => alerts.filter((a) => a.status !== 'Closed')
const top = (alerts) => [...open(alerts)].sort((a, b) => SEV[b.severity] - SEV[a.severity] || a.ageMin - b.ageMin)[0]
const count = (alerts, s) => open(alerts).filter((a) => a.severity === s).length
const R = (o) => ({ confidence: 80, artifacts: [], why: [], followups: [], ...o })

export const INTENTS = {
  risk_summary: { owner: 'ciso', kw: /risk (summary|today)|summari[sz]e.*risk|today'?s risk|posture/i, run: ({ t, alerts }) => {
    const a = top(alerts)
    return R({ text: t.name + ' risk is ' + t.riskLabel + ' (' + t.risk + '/100). ' + open(alerts).length + ' alerts are open: ' + count(alerts, 'critical') + ' critical, ' + count(alerts, 'high') + ' high. ' + (a ? 'The biggest driver is "' + a.title + '" (' + a.techniques.join(', ') + '). ' : '') + 'Identity attacks remain the top theme this week; endpoint threats are contained.',
      confidence: 86, artifacts: a ? [{ kind: 'mitre', label: 'Top technique', text: a.techniques[0] + ' ' + techName(a.techniques[0]) }, { kind: 'entity', label: 'Top alert', text: a.id + ' · ' + a.severity.toUpperCase() + ' · ' + a.status }] : [],
      why: ['Risk score weights open alerts by severity and asset value', 'Compared with last week: ' + (t.risk >= t.prev.risk ? 'up ' : 'down ') + Math.abs(t.risk - t.prev.risk) + ' points', 'Coverage gaps add to the score until a rule exists'],
      followups: ['What should we fix first?', 'Draft the board update', 'Triage the critical alert'] })
  } },
  board: { owner: 'ciso', kw: /board|executive|leadership|report/i, run: ({ t, alerts }) => R({
    text: 'Draft board update for ' + t.name + ':\n1. Posture: ' + t.riskLabel + ' (' + t.risk + '/100), ' + (t.risk > t.prev.risk ? 'up' : 'down') + ' from ' + t.prev.risk + ' last week.\n2. Incidents: ' + open(alerts).length + ' open, none with confirmed data loss.\n3. Response speed: mean time to respond ' + t.kpis.mttr + ' min (illustrative).\n4. Ask: approve phishing-resistant MFA for admins this quarter.',
    confidence: 82, why: ['Built from this week\'s alert and KPI data', 'Asks are limited to the top 1–2 risk reducers'], followups: ["Summarize today's risk", 'What should we fix first?'] }) },
  fix_first: { owner: 'ciso', kw: /fix first|priorit|what should we (do|fix)/i, run: ({ t, alerts, coverage }) => {
    const gaps = Object.entries(coverage).filter(([, v]) => v === 'gap').map(([k]) => k)
    const a = top(alerts)
    return R({ text: 'Priorities for ' + t.name + ':\n1. Close "' + (a ? a.title : 'the open critical alert') + '".\n2. Enforce phishing-resistant MFA for admins.\n3. Add detections for ' + gaps.slice(0, 2).join(' and ') + ' (current gaps).',
      confidence: 84, artifacts: gaps.slice(0, 3).map((g) => ({ kind: 'mitre', label: 'Coverage gap', text: g + ' ' + techName(g) })),
      why: ['Ranked by likelihood × impact', 'Identity techniques appear in most open alerts', gaps.length + ' ATT&CK techniques have no detection'], followups: ['Show our ATT&CK coverage gaps', 'Plan a phishing simulation'] })
  } },
  risk_score: { owner: 'ciso', kw: /risk score|why.*score|explain.*score/i, run: ({ t, alerts }) => R({
    text: 'The ' + t.risk + '/100 score = open alerts by severity (' + count(alerts, 'critical') + ' critical, ' + count(alerts, 'high') + ' high) + exposure (internet-facing services, MFA gaps) + detection coverage gaps. It is a demo model, not a certified rating.',
    confidence: 90, why: ['Weights: severity 50%, exposure 30%, coverage 20% (demo model)'], followups: ["Summarize today's risk", 'What should we fix first?'] }) },

  triage_critical: { owner: 'analyst', kw: /triage|critical alert|investigate/i, run: ({ alerts }) => {
    const a = top(alerts)
    if (!a) return R({ text: 'No open alerts to triage right now.', confidence: 99 })
    const r = a.recs[0]
    return R({ text: 'Triage of ' + a.id + ' "' + a.title + '": likely TRUE POSITIVE. ' + a.analysis + '\nSuggested next step: ' + r.text + ' (needs your approval).',
      confidence: r.confidence, artifacts: [...a.evidence.slice(0, 2).map((e) => ({ kind: e.kind, label: e.kind === 'kql' ? 'KQL' : 'Log', text: e.text })), ...a.techniques.map((x) => ({ kind: 'mitre', label: 'MITRE', text: x + ' ' + techName(x) })), ...a.entities.slice(0, 2).map((e) => ({ kind: 'entity', label: e.type, text: e.value }))],
      why: r.why, followups: ['Hand off to Threat Hunter', 'What needs my approval?', 'Summarize open alerts'], alertId: a.id })
  } },
  open_alerts: { owner: 'analyst', kw: /open alerts|summari[sz]e.*alerts|queue|backlog/i, run: ({ alerts }) => R({
    text: open(alerts).length + ' open alerts:\n' + open(alerts).slice(0, 6).map((a) => '• ' + a.severity.toUpperCase() + ' ' + a.id + ' — ' + a.title + ' [' + a.status + ']').join('\n'),
    confidence: 97, why: ['Live queue for this tenant only'], followups: ['Triage the critical alert', 'What needs my approval?'] }) },
  phish_real: { owner: 'analyst', kw: /phish(ing)? (real|legit)|is this phish|suspicious email/i, run: ({ alerts }) => {
    const a = alerts.find((x) => x.techniques.some((y) => y.startsWith('T1566')))
    if (!a) return R({ text: 'No phishing alerts are open for this tenant right now.', confidence: 95 })
    return R({ text: 'Yes, ' + a.id + ' is malicious: ' + a.analysis, confidence: 95, artifacts: a.evidence.map((e) => ({ kind: e.kind, label: e.kind === 'kql' ? 'KQL' : 'Log', text: e.text })), why: a.recs[0].why, followups: ['What needs my approval?', 'Plan a phishing simulation'], alertId: a.id })
  } },
  approvals: { owner: 'analyst', kw: /approv|pending|waiting/i, run: ({ alerts }) => {
    const p = open(alerts).filter((a) => a.status !== 'Contained').slice(0, 4)
    return R({ text: p.length + ' actions are waiting for a human decision:\n' + p.map((a) => '• ' + a.id + ': ' + a.recs[0].text + ' (' + a.recs[0].confidence + '% confidence)').join('\n') + '\nOpen an alert to approve or reject each action.',
      confidence: 93, why: ['PolForge never changes your environment without approval'], followups: ['Triage the critical alert'] })
  } },

  hunt_spray: { owner: 'hunter', kw: /spray|brute|password/i, run: ({ t, alerts }) => {
    const a = alerts.find((x) => x.techniques.includes('T1110.003'))
    return R({ text: 'Password-spray hunt (30 days) for ' + t.name + ': ' + (a ? 'found the campaign behind ' + a.id + ' plus 2 earlier low-volume attempts from the same /24. One account signed in successfully.' : 'no spray patterns above threshold.') + ' Hypothesis: attacker is rotating IPs to stay under lockout limits.',
      confidence: a ? 88 : 76, artifacts: [{ kind: 'kql', label: 'Hunt query', text: 'SigninLogs\n| where TimeGenerated > ago(30d) and ResultType == "50126"\n| summarize Users=dcount(UserPrincipalName), Attempts=count() by IPAddress, bin(TimeGenerated, 1h)\n| where Users > 10' }, { kind: 'mitre', label: 'MITRE', text: 'T1110.003 Brute Force: Password Spraying' }, ...(a ? a.entities.slice(0, 2).map((e) => ({ kind: 'entity', label: e.type, text: e.value })) : [])],
      why: ['Many users, one password attempt each, from few IPs', 'Lockout threshold not reached: low-and-slow', 'A success from the same IP raises confidence'], followups: ['Write a rule for MFA fatigue', 'Hunt for inbox forwarding rules'] })
  } },
  hunt_forwarding: { owner: 'hunter', kw: /forward|inbox rule|bec/i, run: ({ t }) => R({
    text: 'Inbox-rule hunt for ' + t.name + ': 1 suspicious rule (name ".", forwards payment keywords externally) and 3 benign rules from known vendors.',
    confidence: 85, artifacts: [{ kind: 'kql', label: 'Hunt query', text: 'OfficeActivity\n| where Operation in ("New-InboxRule","Set-InboxRule")\n| extend Rule = tostring(Parameters)\n| where Rule has_any ("ForwardTo","RedirectTo","DeleteMessage")' }, { kind: 'mitre', label: 'MITRE', text: 'T1114.003 Email Forwarding Rule' }],
    why: ['Rule names of one character are a common evasion trick', 'Keywords target payment fraud'], followups: ['Run a hunt for password spray', 'Any signs of token theft?'] }) },
  hunt_token: { owner: 'hunter', kw: /token|oauth|consent/i, run: ({ t }) => R({
    text: 'Token-theft hunt for ' + t.name + ': reviewed consented apps and token replays. ' + (t.id === 'initech' ? 'No anomalies.' : '1 unverified app with Mail.Read used from a hosting IP.'),
    confidence: t.id === 'initech' ? 77 : 87, artifacts: [{ kind: 'kql', label: 'Hunt query', text: 'AuditLogs\n| where OperationName == "Consent to application"\n| extend App = tostring(TargetResources[0].displayName)' }, { kind: 'mitre', label: 'MITRE', text: 'T1528 Steal Application Access Token' }],
    why: ['Unverified publisher + high-privilege scopes', 'Graph calls from non-corporate IPs'], followups: ['Show the hunt plan'] }) },
  hunt_plan: { owner: 'hunter', kw: /hunt plan|hypothes|what.*hunt/i, run: ({ t }) => R({
    text: 'This week\'s hunt plan for ' + t.name + ':\n1. Password spray and MFA fatigue (T1110.003, T1621)\n2. Mailbox rules and OAuth consent (T1114.003, T1528)\n3. LOLBins spawned by Office (T1059.001)\n4. Shadow-copy deletion attempts (T1490)',
    confidence: 90, why: ['Chosen from recent alerts and coverage gaps'], followups: ['Run a hunt for password spray', 'Any signs of token theft?'] }) },

  phish_sim: { owner: 'redteam', kw: /phishing sim|simulation|awareness/i, run: ({ t }) => R({
    text: 'Phishing simulation plan for ' + t.name + ' (needs written authorization before launch):\n• Scenario: fake invoice with HTML attachment (mirrors T1566.001 seen this month)\n• Audience: finance and executive assistants (' + Math.round(t.users * 0.12) + ' users)\n• Success measures: report rate, click rate, time-to-first-report\n• Safety: no real credential capture; landing page teaches',
    confidence: 88, why: ['Mirrors the real lure your users received', 'Targets the groups most exposed to payment fraud'], followups: ['Rules of engagement', 'Test our MFA fatigue defenses'] }) },
  attack_paths: { owner: 'redteam', kw: /attack path|exposure|how would.*attack/i, run: ({ t }) => R({
    text: 'Top attack paths for ' + t.name + ':\n1. Password spray → account without phishing-resistant MFA → mailbox (T1110.003 → T1078.004)\n2. Phish attachment → PowerShell → scheduled task (T1566.001 → T1059.001 → T1053.005)\n3. Exposed RDP/remote service → credential dump (T1133 → T1003.001)',
    confidence: 81, why: ['Built from current alerts, exposures and coverage gaps'], followups: ['Plan a phishing simulation', 'Show our ATT&CK coverage gaps'] }) },
  mfa_test: { owner: 'redteam', kw: /mfa fatigue|mfa test|test.*mfa/i, run: ({ t }) => R({
    text: 'Proposed MFA-fatigue test for ' + t.name + ': with consent of 5 volunteer accounts, send burst push prompts and confirm number matching blocks blind approval and an alert fires within 5 minutes.',
    confidence: 84, artifacts: [{ kind: 'mitre', label: 'MITRE', text: 'T1621 Multi-Factor Authentication Request Generation' }], why: ['T1621 seen in this tenant recently'], followups: ['Write a rule for MFA fatigue', 'Rules of engagement'] }) },
  roe: { owner: 'redteam', kw: /rules of engagement|roe|authori[sz]/i, run: () => R({
    text: 'Rules of engagement: written sign-off from an authorized owner, defined scope and time window, no production data changes, stop-work contact, and a full report afterwards. Nothing runs without approval.',
    confidence: 95, followups: ['Plan a phishing simulation'] }) },

  coverage_gaps: { owner: 'detection', kw: /coverage|gap.*att|att&?ck/i, run: ({ coverage }) => {
    const gaps = Object.entries(coverage).filter(([, v]) => v === 'gap').map(([k]) => k)
    const total = Object.keys(coverage).length
    return R({ text: 'ATT&CK coverage: ' + (total - gaps.length) + ' of ' + total + ' tracked techniques have a detection; ' + gaps.length + ' gaps. Open the Coverage page for the grid.',
      confidence: 92, artifacts: gaps.slice(0, 5).map((g) => ({ kind: 'mitre', label: 'Gap', text: g + ' ' + techName(g) })), why: ['Gap = no enabled rule maps to the technique', 'Detected = technique seen in alerts'], followups: ['Write a rule for MFA fatigue', 'Tune the noisiest rule'] })
  } },
  tune_noisy: { owner: 'detection', kw: /tune|noisy|noise/i, run: () => R({
    text: 'Noisiest rule: "Impossible travel" (62% false positives, mostly known VPN egress). Proposed tuning: exclude the 3 corporate egress IP ranges and require a new device fingerprint.',
    confidence: 87, artifacts: [{ kind: 'kql', label: 'Proposed filter', text: '| where IPAddress !in (CorpEgressRanges)\n| where DeviceDetail.isCompliant == false' }], why: ['41 of 66 recent hits were VPN egress', 'True positives all had new devices'], followups: ['False positive report'] }) },
  rule_mfa: { owner: 'detection', kw: /rule.*mfa|mfa.*rule|detection rule|write a rule/i, run: () => R({
    text: 'Draft detection for MFA fatigue (T1621), ready for review:',
    confidence: 89, artifacts: [{ kind: 'kql', label: 'Rule', text: 'SigninLogs\n| where ResultType == "500121"\n| summarize Denied=count(), FirstSeen=min(TimeGenerated) by UserPrincipalName, IPAddress, bin(TimeGenerated, 10m)\n| where Denied >= 5' }, { kind: 'mitre', label: 'MITRE', text: 'T1621 Multi-Factor Authentication Request Generation' }],
    why: ['5+ denials in 10 minutes rarely happens legitimately', 'Back-tested on 30 days: 2 hits, both real'], followups: ['Show our ATT&CK coverage gaps'] }) },
  fp_report: { owner: 'detection', kw: /false positive|fp report/i, run: ({ t }) => R({
    text: 'False-positive report for ' + t.name + ': ' + t.value.fpSuppressed.toLocaleString() + ' alerts suppressed by tuning this month (illustrative). Top sources: VPN egress travel, backup service logons, IT admin PowerShell.',
    confidence: 90, why: ['Suppression rules are reviewed every 30 days'], followups: ['Tune the noisiest rule'] }) },

  risk_register: { owner: 'compliance', kw: /risk register|top risks|risk list|register/i, run: ({ t, risks = [] }) => {
    const openR = risks.filter(isOpen).sort((a, b) => scoreOf(b.likelihood, b.impact) - scoreOf(a.likelihood, a.impact) || a.id.localeCompare(b.id))
    const ch = openR.filter((r) => scoreOf(r.likelihood, r.impact) >= 10).length
    const od = risks.filter(isOpen).flatMap((r) => r.actions).filter(isOverdue).length
    return R({ text: t.name + ' Risk Register: ' + openR.length + ' open risks, ' + ch + ' rated High or Critical, ' + od + ' overdue actions.\nTop risks:\n' + openR.slice(0, 4).map((r, i) => (i + 1) + '. ' + r.id + ' ' + r.title + ' (' + ratingOf(scoreOf(r.likelihood, r.impact)) + ', owner ' + r.owner + ')').join('\n') + '\nI keep this register and review it with you. Nothing is added or closed without your approval.',
      confidence: 91, artifacts: openR.slice(0, 3).map((r) => ({ kind: 'entity', label: 'Risk', text: r.id + ' · ' + ratingOf(scoreOf(r.likelihood, r.impact)) })),
      why: ['Ranked by inherent score (likelihood × impact)', 'Only this tenant\'s register is read', 'Overdue = action due date is in the past and not Done'], followups: ['Map our NIST CSF gaps', 'What should we fix first?', 'Which policies are overdue?'], link: { to: '/risks', label: 'Open the Risk Register' } })
  } },
  nist_gaps: { owner: 'compliance', kw: /nist|csf|framework/i, run: ({ t }) => R({
    text: 'NIST CSF 2.0 gap view for ' + t.name + ' (self-assessment, not an attestation):\n• GV.SC (supply chain risk): partial\n• PR.AA (identity & access): phishing-resistant MFA not enforced for admins\n• DE.CM (continuous monitoring): ' + (t.id === 'globex' ? 'gaps in Discovery techniques' : 'mostly covered') + '\n• RC.RP (recovery plan): restore test overdue',
    confidence: 83, why: ['Mapped from current controls, policies and detections', 'Needs human review before any audit use'], followups: ['Prepare audit evidence', 'Which policies are overdue?'] }) },
  audit_evidence: { owner: 'compliance', kw: /audit|evidence/i, run: () => R({
    text: 'Evidence pack drafted: MFA policy export, access review records, incident log for the quarter, backup test records. 2 items need an owner to upload.',
    confidence: 86, why: ['Collected from connected sources (simulated)'], followups: ['Map our NIST CSF gaps'] }) },
  policies: { owner: 'compliance', kw: /polic(y|ies)|overdue/i, run: () => R({
    text: 'Overdue reviews: Incident Response Plan (14 months), Acceptable Use (13 months). Due soon: Access Control (in 21 days).',
    confidence: 91, why: ['Annual review cycle assumed'], followups: ['Cyber insurance checklist'] }) },
  insurance: { owner: 'compliance', kw: /insurance|underwrit/i, run: () => R({
    text: 'Common cyber-insurance questions: MFA on email and remote access, EDR on all endpoints, offline backups, tested IR plan, privileged access controls. You meet 4 of 5 in this demo profile.',
    confidence: 80, why: ['Typical questionnaire items; check your insurer\'s form'], followups: ['Map our NIST CSF gaps'] }) },
}

export const CHIP_INTENT = {
  "Summarize today's risk": 'risk_summary', 'Draft the board update': 'board', 'What should we fix first?': 'fix_first', 'Explain our risk score': 'risk_score',
  'Triage the critical alert': 'triage_critical', 'Summarize open alerts': 'open_alerts', 'Is this phishing real?': 'phish_real', 'What needs my approval?': 'approvals',
  'Run a hunt for password spray': 'hunt_spray', 'Hunt for inbox forwarding rules': 'hunt_forwarding', 'Any signs of token theft?': 'hunt_token', 'Show the hunt plan': 'hunt_plan',
  'Plan a phishing simulation': 'phish_sim', 'Top attack paths right now': 'attack_paths', 'Test our MFA fatigue defenses': 'mfa_test', 'Rules of engagement': 'roe',
  'Show our ATT&CK coverage gaps': 'coverage_gaps', 'Tune the noisiest rule': 'tune_noisy', 'Write a rule for MFA fatigue': 'rule_mfa', 'False positive report': 'fp_report',
  'Map our NIST CSF gaps': 'nist_gaps', 'Prepare audit evidence': 'audit_evidence', 'Which policies are overdue?': 'policies', 'Cyber insurance checklist': 'insurance', 'Show top risks': 'risk_register',
}

// Returns { response, intent, handoff } where handoff is the bot id that owns the intent if it is not this bot.
export function answer(botId, input, ctx) {
  if (/hand ?off to threat hunter/i.test(input)) {
    const r = INTENTS.hunt_spray.run(ctx)
    return { response: { ...r, text: 'Picked up from the Cyber Analyst. ' + r.text, followups: ['Show the hunt plan', 'Any signs of token theft?'] }, intent: 'hunt_spray', handoff: 'hunter' }
  }
  let intent = CHIP_INTENT[input]
  if (!intent) {
    // prefer this bot's own intents, then any bot's
    const entries = Object.entries(INTENTS)
    const own = entries.find(([, v]) => v.owner === botId && v.kw.test(input))
    const any = entries.find(([, v]) => v.kw.test(input))
    intent = (own || any || [null])[0]
  }
  if (!intent) {
    return { response: R({ text: 'I\'m a simulated demo agent, so I answer a fixed set of topics. Try one of these, or ask about alerts, risk, hunting, phishing, MFA, detections or NIST CSF.', confidence: null, followups: Object.entries(CHIP_INTENT).filter(([, v]) => INTENTS[v].owner === botId).map(([k]) => k) }), intent: null, handoff: null }
  }
  const def = INTENTS[intent]
  const response = def.run(ctx)
  return { response, intent, handoff: def.owner !== botId ? def.owner : null }
}
