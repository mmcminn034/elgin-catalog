// Risk Register: constants, scoring helpers, per-tenant sample data and CSV export.
// Everything here is illustrative demo data. NIST CSF 2.0 and MITRE ATT&CK IDs are illustrative mappings.

export const CATEGORIES = ['Identity', 'Email', 'Endpoint', 'Cloud', 'Data', 'Third-party', 'Compliance', 'Operational']
export const TREATMENTS = ['Mitigate', 'Accept', 'Transfer', 'Avoid']
export const STATUSES = ['Open', 'In treatment', 'Monitoring', 'Closed']
export const ACTION_STATUSES = ['Not started', 'In progress', 'Blocked', 'Done']
export const OWNERS = ['IT Manager', 'Security Lead', 'Compliance Lead', 'Operations Manager', 'Engineering Lead', 'Procurement Lead', 'Finance Director', 'HR Director', 'Executive Sponsor']
export const RATINGS = ['Critical', 'High', 'Medium', 'Low']

export const FRAMEWORK = {
  'GV.PO-01': 'Cybersecurity policy established and communicated',
  'GV.RM-03': 'Cyber risk included in enterprise risk management',
  'GV.SC-04': 'Suppliers known and prioritized by criticality',
  'ID.RA-01': 'Vulnerabilities identified and recorded',
  'ID.RA-05': 'Risk response prioritized using threats, likelihood and impact',
  'PR.AA-01': 'Identities and credentials managed',
  'PR.AA-03': 'Users, services and hardware authenticated',
  'PR.AA-05': 'Access permissions follow least privilege',
  'PR.AT-01': 'Personnel receive awareness training',
  'PR.DS-01': 'Data at rest protected',
  'PR.DS-11': 'Backups created, protected and tested',
  'PR.PS-01': 'Configuration management practices applied',
  'PR.PS-04': 'Log records generated and available',
  'PR.IR-01': 'Networks and environments protected from unauthorized access',
  'DE.CM-01': 'Networks monitored for adverse events',
  'DE.CM-09': 'Computing hardware and software monitored',
  'DE.AE-02': 'Potentially adverse events analyzed',
  'RS.MA-01': 'Incident response plan executed',
  'RS.MI-01': 'Incidents contained',
  'RC.RP-01': 'Recovery plan executed',
}

export const scoreOf = (l, i) => l * i
export const ratingOf = (score) => (score >= 15 ? 'Critical' : score >= 10 ? 'High' : score >= 5 ? 'Medium' : 'Low')
export const ratingKey = (score) => ratingOf(score).toLowerCase()
const pad = (n) => String(n).padStart(2, '0')
export const isoDay = (offset = 0) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
export const todayISO = () => isoDay(0)
export const isOverdue = (a) => a.status !== 'Done' && a.due < todayISO()
export const isOpen = (r) => r.status !== 'Closed'
export const fmtDate = (iso) => { if (!iso) return ''; const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) }
export const fmtStamp = (iso) => new Date(iso).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// Suggest a register entry from a bot finding (alert) or from a chat reply.
const CAT_BY_TECH = [[/^T1(110|078|621|098|136|550|528|003)/, 'Identity'], [/^T1(566|114|204)/, 'Email'], [/^T1(567|213|048)/, 'Data'], [/^T1(190|133|530)/, 'Cloud'], [/^T1(059|053|486|490|070|562|021|047)/, 'Endpoint']]
const FW_BY_CAT = { Identity: ['PR.AA-01', 'PR.AA-03'], Email: ['PR.AT-01', 'DE.CM-09'], Endpoint: ['PR.PS-01', 'DE.CM-09'], Cloud: ['PR.IR-01', 'ID.RA-01'], Data: ['PR.DS-01', 'DE.CM-01'], 'Third-party': ['GV.SC-04'], Compliance: ['GV.PO-01', 'RS.MA-01'], Operational: ['GV.RM-03', 'ID.RA-05'] }
const OWNER_BY_CAT = { Identity: 'IT Manager', Email: 'IT Manager', Endpoint: 'Security Lead', Cloud: 'IT Manager', Data: 'Compliance Lead', 'Third-party': 'Procurement Lead', Compliance: 'Compliance Lead', Operational: 'Operations Manager' }
const L_BY_SEV = { critical: 4, high: 4, medium: 3, low: 2 }
const I_BY_SEV = { critical: 5, high: 4, medium: 3, low: 2 }

export function suggestFromAlert(a, botId) {
  const tech = (a.techniques || [])[0] || ''
  const cat = (CAT_BY_TECH.find(([re]) => re.test(tech)) || [null, 'Operational'])[1]
  return {
    title: a.title, description: a.analysis, category: cat, bot: botId || a.assignee, alertId: a.id,
    likelihood: L_BY_SEV[a.severity] || 3, impact: I_BY_SEV[a.severity] || 3, treatment: 'Mitigate', owner: OWNER_BY_CAT[cat],
    frameworks: FW_BY_CAT[cat], mitre: a.techniques || [],
  }
}
const CAT_BY_BOT = { ciso: 'Operational', analyst: 'Identity', hunter: 'Endpoint', redteam: 'Operational', detection: 'Operational', compliance: 'Compliance' }
export function suggestFromReply(reply, botId, alert) {
  if (alert) return suggestFromAlert(alert, botId)
  const first = String(reply.text || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s/)[0].slice(0, 110)
  const cat = CAT_BY_BOT[botId] || 'Operational'
  return { title: first || 'Risk noted in bot reply', description: String(reply.text || '').replace(/\s+/g, ' ').slice(0, 400), category: cat, bot: botId, alertId: null, likelihood: 3, impact: 3, treatment: 'Mitigate', owner: OWNER_BY_CAT[cat], frameworks: FW_BY_CAT[cat], mitre: (reply.artifacts || []).filter((x) => x.kind === 'mitre').map((x) => x.text.split(' ')[0]) }
}

// ---------- sample data ----------
let aid = 0
const A = (title, owner, due, status, progress, notes = '') => ({ id: 'ACT-' + (++aid), title, owner, due: isoDay(due), status, progress, notes })
const H = (daysAgo, who, text) => ({ at: new Date(Date.now() - daysAgo * 86400000 - Math.floor(Math.random() * 3600000)).toISOString(), who, text })
const BOTN = { ciso: 'CISO', analyst: 'Cyber Analyst', hunter: 'Threat Hunter', redteam: 'Red Team', detection: 'Detection Engineer', compliance: 'Compliance & Governance' }
export const botName = (id) => BOTN[id] || id

function mk(T, n, f) {
  const [title, description, category, bot, alertId, L, I, rL, rI, treatment, owner, status, review, frameworks, mitre, actions, hist] = f
  return { id: 'RSK-' + T + '-' + String(n).padStart(3, '0'), title, description, category, bot, alertId, likelihood: L, impact: I, resLikelihood: rL, resImpact: rI, treatment, owner, status, reviewDate: isoDay(review), frameworks, mitre, actions, history: hist }
}
const logged = (d, bot, alert) => H(d, botName(bot), 'Logged this risk' + (alert ? ' from ' + alert : '') + ' (approved by you in this demo)')

function acme() {
  const T = 'ACME'
  return [
    ['Credential attacks against cloud identities', 'Password spray and credential stuffing against Microsoft 365 accounts. Without phishing-resistant MFA for admins and with legacy sign-in still allowed, one guessed password could expose email and files.', 'Identity', 'analyst', 'AC-4804', 5, 4, 3, 4, 'Mitigate', 'IT Manager', 'In treatment', 14, ['PR.AA-01', 'PR.AA-03'], ['T1110.003', 'T1078.004'],
      [A('Enforce phishing-resistant MFA for all admins', 'IT Manager', 10, 'In progress', 60, 'Hardware keys ordered for 6 of 9 admins.'), A('Block legacy authentication with conditional access', 'IT Manager', -5, 'In progress', 80, 'Pilot group clean; waiting on the finance scanner exception.'), A('Tune smart lockout and add risky sign-in alerts', 'Security Lead', 21, 'Not started', 0)],
      [logged(12, 'analyst', 'AC-4804'), H(9, 'you (demo)', 'Changed owner to IT Manager'), H(4, 'Detection Engineer', 'Suggested residual score 3 x 4 after conditional access policy')]],
    ['Phishing leads to endpoint compromise', 'Staff open weaponized attachments from look-alike domains. One laptop already ran the payload; a second could lead to credential theft or ransomware.', 'Email', 'analyst', 'AC-4811', 4, 4, 3, 3, 'Mitigate', 'Security Lead', 'In treatment', 20, ['PR.AT-01', 'DE.CM-09'], ['T1566.001', 'T1204.002'],
      [A('Enable attachment detonation for external mail', 'Security Lead', 7, 'In progress', 40), A('Run quarterly phishing simulation', 'HR Director', 30, 'Not started', 0, 'Coordinate with the awareness training checklist.')],
      [logged(10, 'analyst', 'AC-4811'), H(6, 'Cyber Analyst', 'Confirmed look-alike domain acmec0rp.example; block recommended')]],
    ['MFA fatigue (push bombing) against staff', 'Repeated push prompts wear users down until one approves. Number matching and prompt limits are not enforced for all users.', 'Identity', 'hunter', 'AC-4818', 4, 4, 2, 4, 'Mitigate', 'IT Manager', 'Open', 18, ['PR.AA-03'], ['T1621', 'T1078.004'],
      [A('Turn on number matching for all push prompts', 'IT Manager', 5, 'Not started', 0), A('Send user guidance on reporting unexpected prompts', 'HR Director', 12, 'Not started', 0)],
      [logged(5, 'hunter', 'AC-4818')]],
    ['Living-off-the-land PowerShell abuse', 'Encoded PowerShell downloaded a payload on a workstation. Without script logging and constrained language mode, similar activity is hard to see.', 'Endpoint', 'analyst', 'AC-4825', 3, 4, 2, 4, 'Mitigate', 'Security Lead', 'Monitoring', 45, ['PR.PS-01', 'PR.PS-04'], ['T1059.001', 'T1053.005'],
      [A('Enable PowerShell script block logging', 'Security Lead', -20, 'Done', 100), A('Apply constrained language mode on standard workstations', 'IT Manager', -8, 'Done', 100)],
      [logged(30, 'analyst', 'AC-4825'), H(8, 'you (demo)', 'Moved status to Monitoring after both actions were completed')]],
    ['Data leakage through hidden mailbox forwarding', 'A hidden inbox rule forwards mail to an external address. Automatic external forwarding is still permitted.', 'Data', 'hunter', 'AC-4832', 3, 4, 2, 3, 'Mitigate', 'IT Manager', 'In treatment', 25, ['PR.DS-01', 'DE.CM-01'], ['T1114.003'],
      [A('Block automatic external forwarding tenant-wide', 'IT Manager', 14, 'In progress', 50), A('Review inbox rules monthly', 'Security Lead', 30, 'Not started', 0)],
      [logged(7, 'hunter', 'AC-4832')]],
    ['Exposed remote desktop server', 'An internet-facing RDS host is under brute-force attack. A guessed password would give direct interior access.', 'Cloud', 'redteam', 'AC-4853', 4, 5, 2, 5, 'Mitigate', 'IT Manager', 'Open', 7, ['PR.IR-01', 'ID.RA-01'], ['T1133', 'T1110.003'],
      [A('Remove direct internet exposure of the RDS host', 'IT Manager', -3, 'Blocked', 30, 'Waiting for the vendor change window; escalate if not scheduled this week.'), A('Publish remote access through a gateway with MFA', 'IT Manager', 21, 'Not started', 0)],
      [logged(3, 'redteam', 'AC-4853'), H(1, 'you (demo)', 'Marked action Blocked: vendor change window')]],
    ['Remote maintenance vendor has standing network access', 'A production-equipment supplier keeps a permanent VPN account with broad access. A supplier compromise would reach the plant network.', 'Third-party', 'compliance', null, 3, 4, 2, 3, 'Transfer', 'Procurement Lead', 'Open', 30, ['GV.SC-04', 'PR.AA-05'], [],
      [A('Send the vendor risk questionnaire', 'Procurement Lead', 9, 'In progress', 25, 'Use the Vendor / Third-Party Risk Questionnaire template.'), A('Add breach-notification and audit clauses to the contract', 'Procurement Lead', 40, 'Not started', 0)],
      [logged(14, 'compliance', null)]],
    ['Incident response plan out of date', 'The plan has not been reviewed in 14 months and has never been exercised. Roles and contacts may be wrong in a real incident.', 'Compliance', 'compliance', null, 3, 3, 2, 3, 'Mitigate', 'Compliance Lead', 'In treatment', 35, ['RS.MA-01', 'GV.PO-01'], [],
      [A('Update the plan from the starter template', 'Compliance Lead', 12, 'In progress', 55), A('Hold a tabletop exercise', 'Executive Sponsor', 45, 'Not started', 0)],
      [logged(21, 'compliance', null)]],
    ['Backups not restore-tested', 'Backups run nightly but a full restore has not been tested for nine months. Ransomware recovery time is unproven.', 'Operational', 'ciso', null, 2, 5, 2, 4, 'Mitigate', 'IT Manager', 'Open', 28, ['PR.DS-11', 'RC.RP-01'], [],
      [A('Run a full restore test of the file server', 'IT Manager', 16, 'Not started', 0), A('Keep one backup copy offline or immutable', 'IT Manager', 35, 'Not started', 0)],
      [logged(16, 'ciso', null)]],
    ['Detection gaps for lateral movement', 'No detection rule exists for WMI execution or stolen web-session tokens. An intruder could move without an alert.', 'Endpoint', 'detection', null, 3, 3, 2, 2, 'Mitigate', 'Security Lead', 'In treatment', 22, ['DE.AE-02', 'DE.CM-09'], ['T1047', 'T1550.001'],
      [A('Deploy WMI remote execution rule', 'Security Lead', 6, 'In progress', 70), A('Deploy session-token anomaly rule', 'Security Lead', -2, 'In progress', 45, 'Rule written; needs two weeks of tuning before alerting.')],
      [logged(9, 'detection', null)]],
    ['Web shell upload on customer portal', 'A web shell upload was attempted on the customer portal and blocked by the WAF. Closed after the file type allow-list was enforced.', 'Cloud', 'detection', 'AC-4846', 2, 4, 1, 4, 'Mitigate', 'Engineering Lead', 'Closed', 90, ['ID.RA-01'], ['T1190'],
      [A('Enforce upload file-type allow-list', 'Engineering Lead', -40, 'Done', 100)],
      [logged(60, 'detection', 'AC-4846'), H(35, 'you (demo)', 'Closed after the allow-list was verified')]],
  ].map((f, i) => mk(T, i + 1, f))
}
function globex() {
  const T = 'GLOBEX'
  return [
    ['Ransomware on the finance file server', 'Mass file encryption was detected and contained on the finance server. Backups and segmentation must hold for a repeat.', 'Endpoint', 'analyst', 'GL-4806', 4, 5, 2, 5, 'Mitigate', 'Security Lead', 'In treatment', 10, ['RS.MI-01', 'PR.DS-11'], ['T1486', 'T1490'],
      [A('Isolate the finance VLAN behind a deny-by-default rule set', 'IT Manager', 14, 'In progress', 35), A('Restore test of finance data from immutable backups', 'IT Manager', -6, 'Blocked', 20, 'Backup vendor needs a support case to unlock the immutable copy.'), A('Tabletop: ransomware on finance systems', 'Executive Sponsor', 40, 'Not started', 0)],
      [logged(2, 'analyst', 'GL-4806'), H(1, 'you (demo)', 'Containment approved; status moved to In treatment')]],
    ['Credential dumping on an application server', 'LSASS memory access suggests an intruder is harvesting credentials. A domain-admin credential on that host would give wide access.', 'Endpoint', 'hunter', 'GL-4813', 4, 5, 3, 5, 'Mitigate', 'Security Lead', 'Open', 5, ['PR.AA-05', 'DE.CM-09'], ['T1003.001', 'T1021.001'],
      [A('Enable credential guard and LSASS protection on servers', 'IT Manager', 12, 'In progress', 30), A('Rotate credentials cached on the host', 'Security Lead', -1, 'In progress', 70, 'Service accounts remaining.')],
      [logged(1, 'hunter', 'GL-4813')]],
    ['Unauthorized privileged role creation', 'A new account received Global Administrator outside change control. Privileged role assignment is not approval-gated.', 'Identity', 'analyst', 'GL-4820', 3, 5, 2, 5, 'Mitigate', 'IT Manager', 'Open', 12, ['PR.AA-05', 'PR.AA-01'], ['T1098.003', 'T1136.003'],
      [A('Require approval and time-limited elevation for admin roles', 'IT Manager', 20, 'Not started', 0), A('Alert on any new privileged assignment', 'Security Lead', 8, 'In progress', 60)],
      [logged(3, 'analyst', 'GL-4820')]],
    ['Security log tampering', 'The Security event log was cleared on the finance server. Attackers hide activity this way, and investigations rely on those logs.', 'Operational', 'detection', 'GL-4827', 3, 4, 2, 3, 'Mitigate', 'Security Lead', 'In treatment', 18, ['PR.PS-04', 'DE.AE-02'], ['T1070.001', 'T1562.001'],
      [A('Forward event logs to central storage in near real time', 'Security Lead', 9, 'In progress', 65), A('Alert on log-clear events', 'Security Lead', -4, 'Done', 100)],
      [logged(4, 'detection', 'GL-4827')]],
    ['High-volume password spray', 'A spray touched 118 accounts. Several accounts still lack MFA, and one sign-in succeeded from a hosting-provider address.', 'Identity', 'hunter', 'GL-4834', 4, 4, 2, 4, 'Mitigate', 'IT Manager', 'In treatment', 9, ['PR.AA-01', 'PR.AA-03'], ['T1110.003', 'T1078.004'],
      [A('Require MFA for every account without exception', 'IT Manager', 7, 'In progress', 75), A('Block sign-ins from anonymizing hosting ranges', 'Security Lead', 3, 'In progress', 50)],
      [logged(6, 'hunter', 'GL-4834')]],
    ['Risky OAuth application consent', 'A user consented to an app that can read mail. User consent is not restricted to verified publishers.', 'Cloud', 'analyst', 'GL-4841', 3, 4, 2, 3, 'Mitigate', 'IT Manager', 'Open', 15, ['PR.AA-05', 'ID.RA-01'], ['T1528', 'T1550.001'],
      [A('Restrict user consent to verified publishers', 'IT Manager', 10, 'Not started', 0), A('Review all enterprise apps with mail permissions', 'Security Lead', 20, 'Not started', 0)],
      [logged(2, 'analyst', 'GL-4841')]],
    ['Data exfiltration to personal cloud storage', 'A large upload to a personal storage account was escalated to the CISO. No data-loss rule blocks this channel.', 'Data', 'ciso', 'GL-4848', 3, 5, 2, 4, 'Mitigate', 'Compliance Lead', 'In treatment', 11, ['PR.DS-01', 'DE.CM-01'], ['T1567.002', 'T1213.002'],
      [A('Block uploads to unsanctioned storage with a DLP policy', 'Security Lead', 15, 'In progress', 30), A('Confirm data classification for the affected share', 'Compliance Lead', -7, 'In progress', 50, 'Business owners still to confirm two folders.')],
      [logged(5, 'ciso', 'GL-4848'), H(2, 'you (demo)', 'Escalation accepted; treatment set to Mitigate')]],
    ['Payment processor outage or breach', 'Card payments depend on a single processor. A breach or extended outage would stop revenue and trigger notification duties.', 'Third-party', 'compliance', null, 2, 5, 2, 4, 'Transfer', 'Procurement Lead', 'Monitoring', 60, ['GV.SC-04', 'RC.RP-01'], [],
      [A('Confirm contract breach-notification terms and insurance coverage', 'Procurement Lead', 25, 'In progress', 40)],
      [logged(40, 'compliance', null)]],
    ['Evidence gaps for payment and financial-reporting audits', 'Access reviews and change records are collected by hand. Missing evidence could lead to audit findings.', 'Compliance', 'compliance', null, 3, 4, 2, 3, 'Mitigate', 'Compliance Lead', 'In treatment', 33, ['GV.PO-01', 'GV.RM-03'], [],
      [A('Automate quarterly access review evidence collection', 'Compliance Lead', 30, 'In progress', 35), A('Map controls to evidence owners', 'Compliance Lead', -9, 'In progress', 60)],
      [logged(18, 'compliance', null)]],
    ['Insider misuse of privileged finance access', 'Several finance staff hold broad access for convenience. Misuse is unlikely but would be costly. Accepted with monitoring until the role redesign.', 'Operational', 'redteam', null, 2, 4, 2, 4, 'Accept', 'Executive Sponsor', 'Monitoring', 50, ['PR.AA-05'], [],
      [A('Quarterly review of finance privileged access', 'Finance Director', 25, 'Not started', 0)],
      [logged(26, 'redteam', null), H(20, 'you (demo)', 'Accepted risk; review in 50 days')]],
    ['Spearphishing attachment on a finance laptop', 'A phishing attachment was opened and the host cleaned. Closed after mail-flow rules were tightened.', 'Email', 'analyst', 'GL-4855', 3, 3, 2, 3, 'Mitigate', 'Security Lead', 'Closed', 120, ['PR.AT-01'], ['T1566.001', 'T1204.002'],
      [A('Tighten external attachment policy', 'Security Lead', -30, 'Done', 100)],
      [logged(70, 'analyst', 'GL-4855'), H(30, 'you (demo)', 'Closed after the policy change was verified')]],
  ].map((f, i) => mk(T, i + 1, f))
}
function initech() {
  const T = 'INITECH'
  return [
    ['Phishing attachment opened on a laptop', 'A staff member opened a look-alike-domain attachment. Mail filtering is basic and there is no sandboxing.', 'Email', 'analyst', 'IN-4807', 3, 3, 2, 3, 'Mitigate', 'IT Manager', 'Open', 14, ['PR.AT-01', 'DE.CM-09'], ['T1566.001', 'T1204.002'],
      [A('Turn on safe attachments for external mail', 'IT Manager', 8, 'Not started', 0), A('Short awareness refresher for all staff', 'HR Director', 20, 'Not started', 0)],
      [logged(1, 'analyst', 'IN-4807')]],
    ['Account takeover through risky sign-ins', 'Impossible-travel sign-ins suggest a shared or stolen credential. Risk-based sign-in policies are not enabled.', 'Identity', 'analyst', 'IN-4814', 2, 3, 1, 3, 'Mitigate', 'IT Manager', 'Monitoring', 30, ['PR.AA-03'], ['T1078.004'],
      [A('Enable risk-based conditional access', 'IT Manager', 14, 'In progress', 45)],
      [logged(4, 'analyst', 'IN-4814')]],
    ['No dedicated security staff', 'One engineer handles security part time. Alerts outside business hours may wait until morning.', 'Operational', 'ciso', null, 4, 3, 3, 3, 'Transfer', 'Executive Sponsor', 'Open', 20, ['GV.RM-03', 'DE.AE-02'], [],
      [A('Agree after-hours escalation with the virtual SOC team', 'Executive Sponsor', 7, 'In progress', 50), A('Document an on-call rota with two named people', 'Engineering Lead', -2, 'Not started', 0)],
      [logged(15, 'ciso', null)]],
    ['Source repositories without MFA enforcement', 'Some developers can push to production repositories with password-only sign-in. A stolen password could insert malicious code.', 'Identity', 'redteam', null, 3, 5, 2, 4, 'Mitigate', 'Engineering Lead', 'In treatment', 12, ['PR.AA-01', 'PR.AA-03'], [],
      [A('Require MFA and SSO for the code host', 'Engineering Lead', 6, 'In progress', 65), A('Require signed commits on main branches', 'Engineering Lead', 28, 'Not started', 0)],
      [logged(11, 'redteam', null)]],
    ['Critical SaaS dependency with no exit plan', 'Billing and support run on two SaaS tools. An outage or vendor incident would pause customer service. Accepted for now.', 'Third-party', 'compliance', null, 3, 3, 3, 3, 'Accept', 'Executive Sponsor', 'Monitoring', 75, ['GV.SC-04'], [],
      [A('Record data export steps for both tools', 'Operations Manager', 40, 'Not started', 0)],
      [logged(33, 'compliance', null), H(24, 'you (demo)', 'Accepted risk with a 75 day review')]],
    ['SOC 2 readiness gaps', 'Customers ask for SOC 2. Access reviews, change management evidence and vendor reviews are incomplete.', 'Compliance', 'compliance', null, 4, 3, 3, 2, 'Mitigate', 'Compliance Lead', 'In treatment', 26, ['GV.PO-01', 'GV.SC-04', 'PR.AA-05'], [],
      [A('Write the access control and change management policies from templates', 'Compliance Lead', -4, 'In progress', 40, 'Two policies drafted; awaiting review.'), A('Collect 90 days of access review evidence', 'Compliance Lead', 50, 'Not started', 0)],
      [logged(19, 'compliance', null)]],
    ['Production data used in test environments', 'Developers copy production customer data into test. Test systems have weaker controls. The decision is to stop the practice.', 'Data', 'hunter', null, 3, 4, 1, 3, 'Avoid', 'Engineering Lead', 'Open', 16, ['PR.DS-01', 'PR.PS-01'], [],
      [A('Switch test data to generated or masked datasets', 'Engineering Lead', 35, 'Not started', 0)],
      [logged(8, 'hunter', null)]],
    ['Web shell upload on the customer portal', 'An upload attempt was blocked. Closed after verifying the allow-list.', 'Cloud', 'detection', 'IN-4828', 2, 4, 1, 4, 'Mitigate', 'Engineering Lead', 'Closed', 100, ['ID.RA-01'], ['T1190'],
      [A('Enforce upload file-type allow-list', 'Engineering Lead', -50, 'Done', 100)],
      [logged(90, 'detection', 'IN-4828'), H(50, 'you (demo)', 'Closed after verification')]],
  ].map((f, i) => mk(T, i + 1, f))
}
const BUILDERS = { acme, globex, initech }
export const buildRisks = (tenantId) => (BUILDERS[tenantId] ? BUILDERS[tenantId]() : [])

// ---------- CSV export (client-side) ----------
export const CSV_COLUMNS = ['Risk ID', 'Title', 'Description', 'Category', 'Source bot', 'Linked finding', 'Likelihood (1-5)', 'Impact (1-5)', 'Inherent score', 'Inherent rating', 'Residual likelihood', 'Residual impact', 'Residual score', 'Residual rating', 'Treatment', 'Owner', 'Status', 'Review date', 'NIST CSF 2.0 mapping', 'MITRE ATT&CK', 'Action plan (title | owner | due | status | progress)']
const cell = (v) => {
  let s = v == null ? '' : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s // neutralize spreadsheet formulas
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}
export function risksToCsv(risks) {
  const rows = risks.map((r) => {
    const inh = scoreOf(r.likelihood, r.impact), res = scoreOf(r.resLikelihood, r.resImpact)
    return [r.id, r.title, r.description, r.category, botName(r.bot), r.alertId || '', r.likelihood, r.impact, inh, ratingOf(inh), r.resLikelihood, r.resImpact, res, ratingOf(res), r.treatment, r.owner, r.status, r.reviewDate, r.frameworks.join('; '), r.mitre.join('; '),
      r.actions.map((a) => [a.title, a.owner, a.due, a.status, a.progress + '%'].join(' | ')).join(' ; ')]
  })
  return [CSV_COLUMNS, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n'
}
