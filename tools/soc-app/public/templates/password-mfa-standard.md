# Password and MFA Standard

> **PolForge LLC starter template, review with your counsel/compliance advisor. Not legal advice.** Replace every [bracketed placeholder] before use.

**Organization:** [Company Name] · **Owner:** [Role] · **Effective date:** [Date]

Aligned with the current NIST SP 800-63B guidance on authenticators: length over complexity, screening for known-bad passwords, and no forced periodic changes without evidence of compromise.

## 1. Passwords

- Minimum length: [14] characters for user accounts, [20] for service and admin accounts.
- Allow long passphrases and all printable characters. Do not require special-character rules.
- Block passwords found in breach lists, common words, and the company name.
- Do not force routine expiry. Change a password immediately if compromise is suspected.
- Use a company-approved password manager to create and store unique passwords.
- Never reuse a work password elsewhere and never share passwords.

## 2. Multi-factor authentication (MFA)

| Account type | Required MFA |
|---|---|
| All users | MFA on every sign-in to email, SSO, VPN and cloud apps |
| Administrators | Phishing-resistant MFA (security key or passkey) |
| Remote access and vendors | MFA required, no exceptions |
| Service accounts | Not interactive; use managed identities or vault-stored secrets |

- Prefer authenticator apps with number matching or security keys. Avoid SMS where better options exist.
- Limit push prompts and teach staff to deny and report unexpected prompts (MFA fatigue).
- Register at least two methods per user so loss of one device does not lock them out.

## 3. Account lockout and monitoring

- Lock or throttle after [10] failed attempts.
- Block legacy authentication protocols that cannot use MFA.
- Alert on password spray patterns, impossible travel and new MFA method registration.

## 4. Recovery

Reset requests are verified by [method, e.g. manager approval or video check] and logged. Recovery codes are stored securely.

## 5. Exceptions

Written approval by [Role], with an end date and a compensating control.
