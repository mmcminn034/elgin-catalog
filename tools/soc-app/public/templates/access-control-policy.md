# Access Control Policy

> **PolForge LLC starter template, review with your counsel/compliance advisor. Not legal advice.** Replace every [bracketed placeholder] before use.

**Organization:** [Company Name] · **Owner:** [Role] · **Effective date:** [Date] · **Review cycle:** annual

## 1. Purpose

Make sure only the right people, devices and services get the minimum access needed, for as long as needed.

## 2. Principles

- **Least privilege:** grant only what a role requires.
- **Need to know:** sensitive data is limited to people who need it.
- **Separation of duties:** no one person can both request and approve high-risk changes.
- **Unique identity:** every person and service has its own account.

## 3. Account lifecycle

1. **Request:** the manager submits an access request naming the role and systems.
2. **Approve:** the system owner approves; sensitive access also needs [Role] approval.
3. **Provision:** IT creates the account with role-based access and MFA.
4. **Change:** access is updated when roles change.
5. **Remove:** access is disabled on the last working day, or immediately for urgent cases.

## 4. Privileged access

- Administrators use a separate admin account, never for email or browsing.
- Privileged roles are time-limited or approval-gated where the platform supports it.
- All privileged activity is logged and reviewed [monthly].
- Shared and break-glass accounts are stored in a vault, monitored and tested [quarterly].

## 5. Authentication

Follow the Password and MFA Standard. Prefer phishing-resistant MFA for administrators and remote access.

## 6. Access reviews

| What | Reviewer | Frequency |
|---|---|---|
| All user access to critical systems | System owner | Quarterly |
| Privileged accounts | Security lead | Monthly |
| Third-party and vendor accounts | Procurement lead | Quarterly |
| Dormant accounts (no sign-in for [90] days) | IT | Monthly |

Record the review date, reviewer, and any access removed as audit evidence.

## 7. Remote and third-party access

Remote access requires MFA and an approved device or gateway. Vendor access is named, time-limited, logged and removed when work ends.

## 8. Exceptions

Documented, approved by [Role], time-limited and tracked in the Risk Register.
