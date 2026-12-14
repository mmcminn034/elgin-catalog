// Alert templates. Each takes a tenant context (domain, users, hosts, IPs) and returns realistic, simulated detail.
// IPs use the RFC 5737 documentation ranges; all names are fictional sample data.
const rec = (text, confidence, why) => ({ text, confidence, why })

export const TEMPLATES = {
  spray: (c) => ({
    title: 'Password spray against ' + c.sprayCount + ' accounts', source: 'Entra ID Sign-in logs', techniques: ['T1110.003', 'T1078.004'],
    entities: [{ type: 'IP', value: c.ip1 }, { type: 'Users targeted', value: String(c.sprayCount) }, { type: 'Success', value: c.users[2] + '@' + c.domain }],
    analysis: 'One source IP tried a single common password against ' + c.sprayCount + ' accounts in 9 minutes (error 50126), then one account (' + c.users[2] + ') signed in successfully from the same IP. Classic low-and-slow spray followed by a hit.',
    evidence: [
      { kind: 'log', text: 'SigninLogs | ' + c.t1 + ' | ' + c.users[2] + '@' + c.domain + ' | IP ' + c.ip1 + ' | ResultType 0 | App: Office 365 Exchange Online | ClientApp: Browser | Country: ' + c.country },
      { kind: 'log', text: 'SigninLogs | ' + c.sprayCount + ' x ResultType 50126 (invalid password) | IP ' + c.ip1 + ' | 9 min window | 1 attempt per user' },
      { kind: 'kql', text: 'SigninLogs\n| where TimeGenerated > ago(1h) and IPAddress == "' + c.ip1 + '"\n| summarize Users=dcount(UserPrincipalName), Fails=countif(ResultType == "50126"), Success=countif(ResultType == "0") by IPAddress' },
    ],
    recs: [
      rec('Reset password and revoke sessions for ' + c.users[2] + '@' + c.domain, 94, ['Successful sign-in from the spraying IP (ResultType 0)', 'No prior sign-ins from ' + c.country + ' in 90 days', 'Account is not MFA-registered for phishing-resistant methods']),
      rec('Block ' + c.ip1 + ' with a Conditional Access named location', 88, ['IP has ' + c.sprayCount + ' failed attempts across distinct users', 'IP is a hosting-provider range, not a corporate egress']),
      rec('Require MFA for all legacy-auth-free sign-ins (CA policy gap)', 72, ['3 targeted accounts are excluded from the MFA policy', 'Spray tool targeted the Exchange Online endpoint']),
    ],
    steps: ['Spray pattern detected (' + c.sprayCount + ' users, 1 IP)', 'Analyst correlated a successful sign-in from the same IP', 'Threat Hunter widened the search to 30 days'],
  }),
  mfa: (c) => ({
    title: 'MFA fatigue: 23 push prompts to ' + c.users[0], source: 'Entra ID', techniques: ['T1621', 'T1078.004'],
    entities: [{ type: 'User', value: c.users[0] + '@' + c.domain }, { type: 'IP', value: c.ip2 }, { type: 'Prompts', value: '23 in 14 min' }],
    analysis: 'Valid password used from ' + c.ip2 + ', then 23 MFA push requests in 14 minutes. The user denied 22 and approved 1 at 02:13 local time, which matches an MFA fatigue pattern.',
    evidence: [
      { kind: 'log', text: 'SigninLogs | ' + c.t2 + ' | ' + c.users[0] + '@' + c.domain + ' | ResultType 500121 x22 (MFA denied) then 0 | IP ' + c.ip2 },
      { kind: 'log', text: 'AuditLogs | User registered new authenticator device "iPhone 15" | 4 min after approval' },
      { kind: 'kql', text: 'SigninLogs\n| where UserPrincipalName == "' + c.users[0] + '@' + c.domain + '"\n| where ResultType in ("500121", "0")\n| summarize Prompts=count() by bin(TimeGenerated, 5m), IPAddress' },
    ],
    recs: [
      rec('Revoke sessions and remove the newly registered authenticator', 96, ['New device registered 4 minutes after the approved prompt', 'Approval came at 02:13 local, outside the user\'s normal hours']),
      rec('Enable number matching and additional context for Authenticator push', 90, ['Tenant still allows simple approve/deny pushes', 'T1621 has hit this tenant twice this quarter']),
      rec('Contact the user out-of-band to confirm the approval', 81, ['User denied 22 prompts first, then approved, consistent with fatigue']),
    ],
    steps: ['22 denied MFA prompts flagged', 'Approval and new device registration correlated', 'Containment playbook prepared for approval'],
  }),
  phish: (c) => ({
    title: 'Spearphishing attachment opened on ' + c.hosts[0], source: 'Defender for Office 365', techniques: ['T1566.001', 'T1204.002'],
    entities: [{ type: 'Recipient', value: c.users[1] + '@' + c.domain }, { type: 'Sender', value: 'billing@' + c.lookalike }, { type: 'Host', value: c.hosts[0] }, { type: 'File', value: 'Invoice_Q4_' + c.short + '.html' }],
    analysis: 'HTML-smuggling attachment from a look-alike domain registered 3 days ago. ' + c.users[1] + ' opened it on ' + c.hosts[0] + '; the page posted credentials to an external form. 6 other mailboxes received the same message.',
    evidence: [
      { kind: 'log', text: 'EmailEvents | Sender billing@' + c.lookalike + ' | 7 recipients | DeliveryAction Delivered | ThreatTypes Phish' },
      { kind: 'log', text: 'UrlClickEvents | ' + c.users[1] + ' | ' + c.t3 + ' | ActionType ClickAllowed' },
      { kind: 'kql', text: 'EmailEvents\n| where SenderFromDomain == "' + c.lookalike + '"\n| project TimeGenerated, RecipientEmailAddress, Subject, DeliveryAction' },
    ],
    recs: [
      rec('Soft-delete the message from all 7 mailboxes (purge)', 97, ['Same sender, subject and attachment hash in 7 mailboxes', 'Sender domain registered 3 days ago']),
      rec('Reset credentials for ' + c.users[1] + ' and revoke sessions', 89, ['Credential form POST observed after the click', 'Sign-in from a new IP 11 minutes later']),
      rec('Block the sender domain in the Tenant Allow/Block List', 93, ['Look-alike of ' + c.domain + ' (character swap)']),
    ],
    steps: ['Message reported by user / detonation verdict phish', 'Analyst found 6 more recipients', 'Purge prepared for approval'],
  }),
  powershell: (c) => ({
    title: 'Encoded PowerShell download cradle on ' + c.hosts[1], source: 'Defender for Endpoint', techniques: ['T1059.001', 'T1053.005'],
    entities: [{ type: 'Host', value: c.hosts[1] }, { type: 'User', value: c.users[3] }, { type: 'Parent', value: 'WINWORD.EXE' }],
    analysis: 'Word spawned powershell.exe with -EncodedCommand. The decoded script downloads a second stage and creates a scheduled task named "OneDrive Sync Helper" for persistence.',
    evidence: [
      { kind: 'log', text: 'DeviceProcessEvents | ' + c.hosts[1] + ' | WINWORD.EXE -> powershell.exe -nop -w hidden -EncodedCommand SQBFAFgAIAAoAE4AZQB3AC0ATwBi...' },
      { kind: 'log', text: 'DeviceEvents | ScheduledTaskCreated | TaskName "OneDrive Sync Helper" | runs every 30 min' },
      { kind: 'kql', text: 'DeviceProcessEvents\n| where InitiatingProcessFileName =~ "winword.exe" and FileName =~ "powershell.exe"\n| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")' },
    ],
    recs: [
      rec('Isolate ' + c.hosts[1] + ' from the network', 92, ['Second-stage download from a newly seen domain', 'Persistence via scheduled task already created']),
      rec('Delete the scheduled task and collect an investigation package', 87, ['Task name mimics a legitimate OneDrive component']),
      rec('Block Office apps from creating child processes (ASR rule)', 84, ['ASR rule is in audit mode for this tenant']),
    ],
    steps: ['Suspicious process tree detected', 'Script decoded and second stage identified', 'Isolation recommended'],
  }),
  ransomware: (c) => ({
    title: 'Ransomware behavior: mass file encryption on ' + c.hosts[2], source: 'Defender for Endpoint', techniques: ['T1486', 'T1490'],
    entities: [{ type: 'Host', value: c.hosts[2] }, { type: 'Files changed', value: '4,812 in 3 min' }, { type: 'Share', value: '\\\\' + c.hosts[3] + '\\finance' }],
    analysis: 'A process renamed thousands of files with a new extension and ran vssadmin to delete shadow copies. The device was isolated after analyst approval (simulated).',
    evidence: [
      { kind: 'log', text: 'DeviceProcessEvents | ' + c.hosts[2] + ' | vssadmin.exe delete shadows /all /quiet' },
      { kind: 'log', text: 'DeviceFileEvents | 4,812 FileRenamed events | extension .lockd | 3 minutes' },
      { kind: 'kql', text: 'DeviceFileEvents\n| where DeviceName == "' + c.hosts[2] + '" and ActionType == "FileRenamed"\n| summarize Files=count() by bin(TimeGenerated, 1m)' },
    ],
    recs: [
      rec('Keep ' + c.hosts[2] + ' isolated and disable the signed-in account', 98, ['Shadow copy deletion (T1490) plus mass rename (T1486)', 'Behavior matches known ransomware families']),
      rec('Restore the finance share from the last clean backup', 85, ['Backup snapshot 02:00 precedes first encryption event']),
      rec('Escalate to the CISO for incident declaration', 91, ['Business-critical finance data affected']),
    ],
    steps: ['Mass encryption detected', 'Device contained automatically', 'Incident escalation drafted'],
  }),
  forwarding: (c) => ({
    title: 'Hidden inbox rule forwards mail externally', source: 'Exchange Online', techniques: ['T1114.003'],
    entities: [{ type: 'Mailbox', value: c.users[4] + '@' + c.domain }, { type: 'Forward to', value: 'archive.' + c.short + '@proton-mail.example' }],
    analysis: 'A new inbox rule named "." forwards messages containing "invoice", "wire" or "payment" to an external address and marks them read. Created from an unfamiliar IP shortly after sign-in.',
    evidence: [
      { kind: 'log', text: 'OfficeActivity | New-InboxRule | Name "." | ForwardTo archive.' + c.short + '@proton-mail.example | ' + c.t4 },
      { kind: 'kql', text: 'OfficeActivity\n| where Operation in ("New-InboxRule", "Set-InboxRule")\n| where Parameters has_any ("ForwardTo", "RedirectTo")' },
    ],
    recs: [
      rec('Remove the inbox rule and block external auto-forwarding tenant-wide', 95, ['Rule name is a single dot (evasion pattern)', 'Keywords target payment fraud (BEC)']),
      rec('Review sent and forwarded mail for the last 7 days', 83, ['Rule existed for 2 days before detection']),
    ],
    steps: ['Suspicious rule created', 'BEC keywords identified', 'Rule removal prepared'],
  }),
  token: (c) => ({
    title: 'OAuth app consent grants mailbox access', source: 'Defender for Cloud Apps', techniques: ['T1528', 'T1550.001'],
    entities: [{ type: 'App', value: '"Docs Viewer Pro"' }, { type: 'Consented by', value: c.users[5] + '@' + c.domain }, { type: 'Scopes', value: 'Mail.Read, offline_access' }],
    analysis: 'A user consented to an unverified multi-tenant app requesting Mail.Read and offline_access. The app immediately began reading mail through Graph from a hosting IP.',
    evidence: [
      { kind: 'log', text: 'AuditLogs | Consent to application | "Docs Viewer Pro" | Publisher unverified | ' + c.users[5] },
      { kind: 'log', text: 'MicrosoftGraphActivityLogs | 1,240 GET /me/messages | IP ' + c.ip3 },
    ],
    recs: [
      rec('Revoke the app consent and disable the service principal', 93, ['Unverified publisher, high-risk scopes', 'Graph reads from a hosting IP']),
      rec('Restrict user consent to verified publishers only', 86, ['User consent is fully open in this tenant']),
    ],
    steps: ['Risky consent detected', 'Graph activity correlated', 'Consent revocation prepared'],
  }),
  role: (c) => ({
    title: 'Global Administrator role added to a new account', source: 'Entra ID Audit', techniques: ['T1098.003', 'T1136.003'],
    entities: [{ type: 'New account', value: 'svc-backup2@' + c.domain }, { type: 'Added by', value: c.users[0] + '@' + c.domain }],
    analysis: 'A new cloud account was created and given Global Administrator outside a change window, by an account that had a risky sign-in 20 minutes earlier.',
    evidence: [
      { kind: 'log', text: 'AuditLogs | Add member to role | Global Administrator | svc-backup2@' + c.domain + ' | initiated by ' + c.users[0] },
      { kind: 'kql', text: 'AuditLogs\n| where OperationName == "Add member to role"\n| where TargetResources has "Global Administrator"' },
    ],
    recs: [
      rec('Remove the role assignment and disable svc-backup2', 91, ['No matching change ticket', 'Initiator had a risky sign-in 20 minutes earlier']),
      rec('Move privileged roles to PIM with approval', 80, ['3 permanent Global Admins in this tenant']),
    ],
    steps: ['Privileged role change detected', 'Initiator risk correlated', 'Rollback prepared'],
  }),
  exfil: (c) => ({
    title: 'Large upload to personal cloud storage', source: 'Defender for Cloud Apps', techniques: ['T1567.002', 'T1213.002'],
    entities: [{ type: 'User', value: c.users[3] + '@' + c.domain }, { type: 'Volume', value: '3.8 GB' }, { type: 'Destination', value: 'personal cloud drive' }],
    analysis: 'After downloading 1,100 files from the Finance SharePoint site, the user uploaded 3.8 GB to a personal cloud drive. The user has a resignation date on file in HR.',
    evidence: [
      { kind: 'log', text: 'CloudAppEvents | FileDownloaded x1,100 | site /sites/Finance | ' + c.users[3] },
      { kind: 'log', text: 'DeviceNetworkEvents | upload 3.8 GB | ' + c.hosts[0] },
    ],
    recs: [
      rec('Suspend sharing and session for the user pending HR review', 78, ['Bulk download followed by personal upload', 'Departing-employee signal']),
      rec('Apply a DLP policy for Finance labels to block personal cloud uploads', 85, ['No DLP policy covers this destination']),
    ],
    steps: ['Bulk download anomaly', 'Upload to unsanctioned app', 'Insider-risk review requested'],
  }),
  lsass: (c) => ({
    title: 'LSASS memory access on ' + c.hosts[3], source: 'Defender for Endpoint', techniques: ['T1003.001', 'T1021.001'],
    entities: [{ type: 'Host', value: c.hosts[3] }, { type: 'Tool', value: 'rundll32 comsvcs.dll MiniDump' }],
    analysis: 'comsvcs.dll MiniDump targeted lsass.exe after an RDP logon from another internal host. Credential theft and lateral movement are likely.',
    evidence: [
      { kind: 'log', text: 'DeviceProcessEvents | ' + c.hosts[3] + ' | rundll32.exe C:\\Windows\\System32\\comsvcs.dll, MiniDump 712 C:\\Temp\\d.bin full' },
      { kind: 'log', text: 'DeviceLogonEvents | RemoteInteractive | from ' + c.hosts[1] },
    ],
    recs: [
      rec('Isolate ' + c.hosts[3] + ' and ' + c.hosts[1], 90, ['LSASS dump file written', 'RDP chain between both hosts']),
      rec('Reset passwords of accounts logged on to ' + c.hosts[3] + ' in 24h', 87, ['Dumped credentials may include admin accounts']),
    ],
    steps: ['LSASS access detected', 'RDP source traced', 'Isolation recommended'],
  }),
  logs: (c) => ({
    title: 'Security event log cleared on ' + c.hosts[2], source: 'Defender for Endpoint', techniques: ['T1070.001', 'T1562.001'],
    entities: [{ type: 'Host', value: c.hosts[2] }, { type: 'Event', value: '1102 Audit log cleared' }],
    analysis: 'wevtutil cleared the Security log and Defender real-time protection was turned off a minute later, both by a local admin account.',
    evidence: [
      { kind: 'log', text: 'SecurityEvent | EventID 1102 | ' + c.hosts[2] + ' | wevtutil cl Security' },
      { kind: 'log', text: 'DeviceEvents | AntivirusTamperingAttempt | Set-MpPreference -DisableRealtimeMonitoring $true' },
    ],
    recs: [
      rec('Turn on tamper protection tenant-wide', 92, ['Tamper protection off on 14% of devices']),
      rec('Investigate the local admin account and rotate LAPS password', 83, ['Account used outside business hours']),
    ],
    steps: ['Log clearing detected', 'Defense tampering correlated', 'Hardening recommended'],
  }),
  travel: (c) => ({
    title: 'Impossible travel sign-in for ' + c.users[1], source: 'Entra ID Protection', techniques: ['T1078.004'],
    entities: [{ type: 'User', value: c.users[1] + '@' + c.domain }, { type: 'Locations', value: c.city + ' → ' + c.country + ' in 38 min' }],
    analysis: 'Two successful sign-ins 38 minutes apart from locations 7,900 km apart. The second used a token from a new browser.',
    evidence: [
      { kind: 'log', text: 'SigninLogs | ' + c.users[1] + ' | ' + c.city + ' then ' + c.country + ' | IP ' + c.ip3 },
    ],
    recs: [
      rec('Confirm with the user; revoke sessions if not traveling', 74, ['No VPN egress known for ' + c.country, 'New device fingerprint']),
    ],
    steps: ['Risk detection raised', 'Device and IP enrichment', 'User confirmation requested'],
  }),
  rdp: (c) => ({
    title: 'Exposed RDP brute force against ' + c.hosts[4], source: 'Defender for Endpoint', techniques: ['T1133', 'T1110.003'],
    entities: [{ type: 'Host', value: c.hosts[4] }, { type: 'Attempts', value: '3,412 from 41 IPs' }],
    analysis: 'An internet-facing server accepts RDP. 3,412 failed logons from 41 IPs in 6 hours, no success yet. The firewall rule was added during a vendor session last month.',
    evidence: [
      { kind: 'log', text: 'DeviceLogonEvents | LogonFailed x3,412 | RemoteInteractive | ' + c.hosts[4] },
    ],
    recs: [
      rec('Close inbound 3389 and require VPN or a bastion', 95, ['Host is internet-exposed', '41 distinct attacking IPs']),
    ],
    steps: ['Brute-force volume threshold crossed', 'Exposure confirmed', 'Firewall change proposed'],
  }),
  exploit: (c) => ({
    title: 'Web shell upload attempt on customer portal', source: 'Web Application Firewall', techniques: ['T1190'],
    entities: [{ type: 'App', value: 'portal.' + c.domain }, { type: 'IP', value: c.ip2 }],
    analysis: 'A crafted multipart upload tried to drop an .aspx file through an unpatched file-upload handler. The WAF blocked it; the same IP is scanning other paths.',
    evidence: [
      { kind: 'log', text: 'WAF | BLOCK | POST /upload/handler.ashx | file shell.aspx | ' + c.ip2 },
    ],
    recs: [
      rec('Patch the upload handler and add a file-type allowlist', 88, ['Request reached the vulnerable endpoint', 'Exploit attempts continue']),
    ],
    steps: ['WAF block recorded', 'Scanner behavior correlated', 'Patch ticket drafted'],
  }),
}
