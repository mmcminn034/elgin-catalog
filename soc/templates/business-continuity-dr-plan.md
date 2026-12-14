# Business Continuity and Disaster Recovery Plan

> **PolForge LLC starter template, review with your counsel/compliance advisor. Not legal advice.** Replace every [bracketed placeholder] before use.

**Organization:** [Company Name] · **Plan owner:** [Role] · **Version:** [1.0] · **Last tested:** [Date]

## 1. Purpose and scope

Keep critical business functions running, or restore them quickly, after a disruption such as ransomware, hardware failure, cloud outage, power loss or loss of a facility.

## 2. Business impact analysis

| Critical function | Systems it depends on | Max tolerable downtime | Recovery time objective (RTO) | Recovery point objective (RPO) | Owner |
|---|---|---|---|---|---|
| [Order processing] | [ERP, database] | [8 hours] | [4 hours] | [1 hour] | [Role] |
| [Email and chat] | [Cloud suite] | [24 hours] | [8 hours] | [Near zero] | [Role] |
| [Payroll] | [HR system] | [3 days] | [1 day] | [1 day] | [Role] |

## 3. Roles and activation

- **Decision to activate:** [Role] declares a disaster after consulting [Role].
- **Teams:** recovery lead [Name], infrastructure [Name], applications [Name], communications [Name].
- Call tree and contact list kept offline at [location].

## 4. Backup strategy

- Follow 3-2-1: three copies, two media types, one offline or immutable copy.
- Frequency: [daily] for [systems]; [hourly] for [systems].
- Encrypt backups and protect backup credentials separately from production.
- Test restores at least [twice a year] and record results.

## 5. Recovery procedures

| Scenario | First actions | Recovery steps | Owner |
|---|---|---|---|
| Ransomware | Isolate affected systems, activate Incident Response Plan | Rebuild from clean images, restore from verified backups, reset credentials | [Role] |
| Cloud service outage | Confirm status, notify staff | Use manual workaround, fail over if available | [Role] |
| Loss of office | Move to remote work | Provide devices or approved remote access | [Role] |
| Key staff unavailable | Use cross-training roster | Escalate to backups | [Role] |

## 6. Communications

Use the Incident Communication templates. Update staff, customers and key suppliers at the interval set by the incident commander (for example every [2] hours during a major outage).

## 7. Testing and maintenance

| Test | Frequency | Last done | Result |
|---|---|---|---|
| Tabletop exercise | Annual | [Date] | [ ] |
| Backup restore test | [Twice a year] | [Date] | [ ] |
| Failover test (if applicable) | Annual | [Date] | [ ] |

Update the plan after every test, incident or major system change.
