# Incident Response Plan

> **PolForge LLC starter template, review with your counsel/compliance advisor. Not legal advice.** Replace every [bracketed placeholder] before use.

**Organization:** [Company Name] · **Plan owner:** [Role, e.g. IT Manager] · **Version:** [1.0] · **Last reviewed:** [Date]

Structure follows the four phases in NIST SP 800-61 (Computer Security Incident Handling Guide): preparation, detection and analysis, containment/eradication/recovery, and post-incident activity.

## 1. Purpose and scope

This plan explains how [Company Name] prepares for, detects, responds to and learns from security incidents affecting its people, systems and data. It applies to all employees, contractors and third parties who access [Company Name] systems.

## 2. Roles and contacts

| Role | Name | Primary contact | Backup |
|---|---|---|---|
| Incident commander | [Name] | [Phone / chat] | [Name] |
| Technical lead | [Name] | [Phone / chat] | [Name] |
| Communications lead | [Name] | [Phone / chat] | [Name] |
| Legal / compliance | [Name or outside counsel] | [Phone / email] | [Name] |
| Executive sponsor | [Name] | [Phone] | [Name] |

Keep an offline copy of this table. Review it every quarter.

## 3. Phase 1: Preparation

- Keep an asset and data inventory and mark the systems that matter most.
- Turn on logging for identity, email, endpoints and cloud services. Record how long logs are kept.
- Maintain tested, offline or immutable backups.
- Train staff to report suspicious activity to [security mailbox / hotline].
- Run a tabletop exercise at least once a year.

## 4. Phase 2: Detection and analysis

1. Record the report: who, what, when, how it was found.
2. Triage and assign a severity (see section 6).
3. Preserve evidence: take screenshots, export logs, note times in one time zone, and keep a chain-of-custody note.
4. Determine scope: affected accounts, devices, data and customers.
5. Open an incident record and start a timeline.

## 5. Phase 3: Containment, eradication and recovery

- **Contain:** isolate affected devices, disable or reset compromised accounts, block malicious addresses. Choose the option that limits harm while keeping evidence.
- **Eradicate:** remove malware, close the entry point, rotate credentials and keys.
- **Recover:** restore from known-good backups, rebuild if needed, monitor closely for [number] days.
- A person approves any containment action that interrupts business operations.

## 6. Severity levels

| Level | Meaning | Target response |
|---|---|---|
| Critical | Active compromise of critical systems or sensitive data | Immediately, 24x7 |
| High | Confirmed compromise of a single system or account | Within [1] hour |
| Medium | Suspicious activity, no confirmed impact | Within [1] business day |
| Low | Policy violation or minor event | Within [3] business days |

## 7. Communication

Use the Incident Communication templates for internal and customer notices. Legal/compliance decides when regulators, insurers or law enforcement are told. Record every notification in the incident record.

## 8. Phase 4: Post-incident activity

- Hold a blameless review within [5] business days.
- Record root cause, what worked, what did not, and the follow-up actions with owners and due dates.
- Add new risks to the Risk Register and update detections, policies and this plan.

## 9. Plan maintenance

Review annually and after every major incident. Record changes in the version table below.

| Version | Date | Change | Approved by |
|---|---|---|---|
| [1.0] | [Date] | Initial version | [Name] |
