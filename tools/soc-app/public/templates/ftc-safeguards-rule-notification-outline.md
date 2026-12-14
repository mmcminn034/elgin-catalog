# FTC Safeguards Rule Notification Outline (GLBA)

> **PolForge LLC starter template, review with your counsel/compliance advisor. Not legal advice.** Replace every [bracketed placeholder] before use.

> **Who this is for.** The FTC Safeguards Rule (16 CFR Part 314) applies to non-bank financial institutions under FTC jurisdiction. The rule names mortgage lenders and mortgage brokers among them, along with finance companies, account servicers, check cashers, collection agencies, tax preparation firms and others. **Entities regulated by a bank regulator follow their prudential regulator's computer-security incident notification rule instead.** For example, the Texas Department of Banking says banks must notify regulators within 36 hours after determining a "notification incident" has occurred (12 CFR Part 225 Subpart N for state member banks, 12 CFR Part 304 Subpart C for non-member banks). Confirm which rule covers you with counsel.

## 1. Key requirements: 16 CFR 314.4(j)

| Topic | What the rule says |
|---|---|
| Effective date | Section 314.4(j) took effect May 13, 2024 (16 CFR 314.5) |
| Trigger: notification event | Acquisition of unencrypted customer information without the authorization of the individual to whom it pertains (16 CFR 314.2) |
| Encryption caveat | Customer information counts as unencrypted for this purpose if the encryption key was accessed by an unauthorized person |
| Presumption | Unauthorized access to unencrypted customer information is presumed to be unauthorized acquisition unless you have reliable evidence that acquisition has not occurred and could not reasonably have occurred |
| Threshold | The event involves the information of at least 500 consumers |
| Deadline | As soon as possible and no later than 30 days after discovery of the event |
| When is it "discovered" | The first day the event is known to you. You are deemed to know it if any employee, officer or other agent, other than the person committing the breach, knows it |
| How to file | Electronically on the form on the FTC website, ftc.gov |
| Small institutions | The 314.6 exceptions for institutions with fewer than 5,000 consumers do not list 314.4(j), so the notice duty is not among the listed exceptions. Confirm with counsel |
| Public disclosure | The FTC form says the report may be made public |

## 2. Is this event reportable? Assessment worksheet

| Question | Answer and evidence |
|---|---|
| Date and time the event was first known to any employee, officer or agent (discovery date, starts the 30-day clock) | [Date, time] |
| Was customer information involved? (records about customers of a financial institution, in any form) | [Yes / No, details] |
| Was the information unencrypted? Was the encryption key also accessed by an unauthorized person? | [Details] |
| Was there unauthorized acquisition, or unauthorized access that is presumed acquisition? | [Details] |
| Do you have reliable evidence that acquisition did not and could not reasonably occur? | [Evidence or No] |
| Number of consumers whose information was or may have been involved | [Number] |
| Is the number 500 or more? | [Yes / No / Not yet known] |
| Decision and who made it (counsel, Qualified Individual, executive) | [Name, date] |

If the count is not yet known, ask counsel how to handle the deadline. Do not wait until the day 30 to start.

## 3. Deadline tracker

| Milestone | Date | Owner |
|---|---|---|
| Discovery date (day 0) | [Date] | [Name] |
| Draft FTC form facts complete | [Date] | [Name] |
| Counsel review and approval | [Date] | [Name] |
| FTC form submitted (no later than day 30) | [Date] | [Name] |
| Copy of submission saved to the incident record | [Date] | [Name] |
| Texas mortgage companies: copy sent to SML at the time of notice (see the State Regulator template) | [Date] | [Name] |

## 4. Content of the notice to the FTC

Prepare these items before you open the form. The rule requires:

| Required element (16 CFR 314.4(j)(1)) | Your entry |
|---|---|
| (i) Name and contact information of the reporting financial institution | [Company Name, contact name, title, phone, email, address] |
| (ii) Description of the types of information involved | [Types, for example names, Social Security numbers, account numbers, loan application data] |
| (iii) Date or date range of the event, if possible to determine | [Start date to end date] |
| (iv) Number of consumers affected or potentially affected | [Number] |
| (v) General description of the event | [Short factual description] |
| (vi) Whether a law enforcement official gave you a written determination that notifying the public would impede a criminal investigation or damage national security, and how the FTC can contact that official | [Yes / No; official, agency, contact] |

### Law enforcement delay

The rule says a law enforcement official may request an initial delay of up to 30 days after the date notice was given to the FTC. The delay may be extended up to an additional 60 days if the official requests it in writing. More delay is allowed only if FTC staff determine that public disclosure continues to impede a criminal investigation or damage national security. Keep the written determination in the incident record.

### Filing notes

- The form is on the FTC website at the reference link below. The FTC's form page says third parties such as attorneys or service providers may submit for the affected institution.
- Save a copy of what you submit and the date and time.
- The FTC says the form takes an estimated 5 hours on average, so start early.

## 5. After filing

- [ ] Send a copy to the Texas Department of Savings and Mortgage Lending if you are a Texas licensed mortgage company, banker or servicer (see the State Regulator template)
- [ ] Notify the Texas Attorney General if 250 or more Texans were affected (see the State Breach Notification Checklist)
- [ ] Check other states' regulator and attorney general duties
- [ ] Notify affected individuals under state law
- [ ] Notify your cyber insurer and contract partners as your agreements require
- [ ] Report to your board or senior leadership (see the Executive Incident Summary)
- [ ] Update your written information security program and incident response plan

## 6. Sign-off

| Role | Name | Date |
|---|---|---|
| Qualified Individual (security program lead) | [Name] | [Date] |
| Legal / compliance | [Name] | [Date] |
| Executive | [Name] | [Date] |

## Reference

- 16 CFR 314.1 (scope), 314.2 (definitions), 314.4(j) (notification requirement), 314.5 (effective date), 314.6 (exceptions): https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-314
- FTC Safeguards Rule Security Event Reporting Form: https://www.ftc.gov/business-guidance/privacy-security/gramm-leach-bliley-act/safeguards-rule-form
- FTC business blog, Safeguards Rule notification requirement now in effect (May 14, 2024): https://www.ftc.gov/business-guidance/blog/2024/05/safeguards-rule-notification-requirement-now-effect
- Texas Department of Banking, Cybersecurity Incident Report (36-hour bank rule): https://www.dob.texas.gov/cybersecurity-incident-report
- Checked on December 14, 2026. Rules change; confirm current requirements with counsel and the FTC.
