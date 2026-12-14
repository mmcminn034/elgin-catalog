// Real MITRE ATT&CK Enterprise technique IDs used by the sample alerts and the coverage grid.
export const TECHNIQUES = {
  'T1078.004': { name: 'Valid Accounts: Cloud Accounts', tactic: 'Initial Access' },
  'T1566.001': { name: 'Phishing: Spearphishing Attachment', tactic: 'Initial Access' },
  'T1566.002': { name: 'Phishing: Spearphishing Link', tactic: 'Initial Access' },
  'T1190': { name: 'Exploit Public-Facing Application', tactic: 'Initial Access' },
  'T1133': { name: 'External Remote Services', tactic: 'Initial Access' },
  'T1059.001': { name: 'Command and Scripting Interpreter: PowerShell', tactic: 'Execution' },
  'T1047': { name: 'Windows Management Instrumentation', tactic: 'Execution' },
  'T1204.002': { name: 'User Execution: Malicious File', tactic: 'Execution' },
  'T1053.005': { name: 'Scheduled Task/Job: Scheduled Task', tactic: 'Persistence' },
  'T1098.003': { name: 'Account Manipulation: Additional Cloud Roles', tactic: 'Persistence' },
  'T1136.003': { name: 'Create Account: Cloud Account', tactic: 'Persistence' },
  'T1070.001': { name: 'Indicator Removal: Clear Windows Event Logs', tactic: 'Defense Evasion' },
  'T1562.001': { name: 'Impair Defenses: Disable or Modify Tools', tactic: 'Defense Evasion' },
  'T1550.001': { name: 'Use Alternate Authentication Material: Application Access Token', tactic: 'Defense Evasion' },
  'T1110.003': { name: 'Brute Force: Password Spraying', tactic: 'Credential Access' },
  'T1621': { name: 'Multi-Factor Authentication Request Generation', tactic: 'Credential Access' },
  'T1003.001': { name: 'OS Credential Dumping: LSASS Memory', tactic: 'Credential Access' },
  'T1528': { name: 'Steal Application Access Token', tactic: 'Credential Access' },
  'T1087.004': { name: 'Account Discovery: Cloud Account', tactic: 'Discovery' },
  'T1069.003': { name: 'Permission Groups Discovery: Cloud Groups', tactic: 'Discovery' },
  'T1021.001': { name: 'Remote Services: Remote Desktop Protocol', tactic: 'Lateral Movement' },
  'T1534': { name: 'Internal Spearphishing', tactic: 'Lateral Movement' },
  'T1114.003': { name: 'Email Collection: Email Forwarding Rule', tactic: 'Collection' },
  'T1213.002': { name: 'Data from Information Repositories: Sharepoint', tactic: 'Collection' },
  'T1567.002': { name: 'Exfiltration Over Web Service: Exfiltration to Cloud Storage', tactic: 'Exfiltration' },
  'T1048': { name: 'Exfiltration Over Alternative Protocol', tactic: 'Exfiltration' },
  'T1486': { name: 'Data Encrypted for Impact', tactic: 'Impact' },
  'T1490': { name: 'Inhibit System Recovery', tactic: 'Impact' },
}

export const TACTIC_ORDER = ['Initial Access', 'Execution', 'Persistence', 'Defense Evasion', 'Credential Access', 'Discovery', 'Lateral Movement', 'Collection', 'Exfiltration', 'Impact']

export function mitreUrl(id) {
  const [base, sub] = id.split('.')
  return 'https://attack.mitre.org/techniques/' + base + '/' + (sub ? sub + '/' : '')
}
export const techName = (id) => (TECHNIQUES[id] ? TECHNIQUES[id].name : id)
export const techTactic = (id) => (TECHNIQUES[id] ? TECHNIQUES[id].tactic : 'Other')
