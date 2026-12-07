# TraceLess Help Center — paste-ready bundle

## Start here

### What is TraceLess?

TraceLess is a privacy tool that shows you the public footprint connected to an identity you own or are authorised to check.

It looks at **public profiles, public directories and public record sources**. It does not use private accounts, passwords, purchased breach dumps or dark-web markets.

TraceLess helps you:

- discover public profiles and records connected to your identifiers
- understand why a match exists, with its source and evidence
- follow a guided removal path
- monitor for new or reappearing public records

The beta is free. There is no account password: sign-in uses an email one-time code.

---

### Create an account and sign in

TraceLess does not use passwords.

1. Choose **Create account**.
2. Enter your email address.
3. Check your inbox for a single-use sign-in code.
4. Enter the code to continue.

Codes are short-lived, single-use and stored only as a hash. Repeated incorrect attempts are rate-limited. If a code does not arrive, check spam/junk and request a new one after the cooldown.

If you cannot sign in, email **traceless@orrddy.store** and include the email address you used. Never send a password or a sign-in code to support.

---

### Run your first quick scan

Go to **Quick scan** and provide:

- your first name
- your email
- one public username
- the ownership/consent confirmation

The check runs against **ten public social sources**. Username results and email-registration results are shown together where the source supports an email check.

The quick scan:

- requires no account or password
- takes roughly 20–60 seconds
- is rate-limited to **2 checks per IP per 10 minutes**
- is saved to a private admin audit record before results are shown

A quick scan is a first look, not a full report. Deep scans and monitoring require an account.

---

### Set up an identity and record consent

Before a deep scan, create an identity profile with the information you want checked and confirm that it is yours or that you have explicit permission to check it.

Consent is stored with a timestamp. It is revalidated before queued scans run.

You can withdraw consent by deleting the identity or your account. Deleting an identity removes its scan data according to the retention rules described in **What data does TraceLess store?**

Only check identities you own or are authorised to monitor.

---

## Scans and sources

### Which sources does the quick scan check?

The quick scan checks these ten public social sources:

1. Facebook
2. Instagram
3. X
4. LinkedIn
5. TikTok
6. YouTube
7. Reddit
8. Telegram
9. Snapchat
10. Pinterest

Email-registration checks are available on only four of those sources: **Facebook, Instagram, X and Pinterest**. The other six are username-only.

The source list comes from public profile/registration checks. A missing result is not proof that no account exists anywhere on the internet.

---

### How does a deep scan work?

A deep scan is the full public-surface check. It can check:

- up to **5 usernames**
- **1 email**
- **1 phone number**

The worst-case budget is **3,890 public probes**: 5 × 733 account probes, plus 220 email-registration services, plus 5 phone-registration probes.

The scan has a **two-hour server window**. You do not need to stay on the page. Results are held until the scan completes and can be viewed on any signed-in device.

If a scan exceeds the budget or cannot complete, it fails with a clear message rather than returning invented results.

---

### Snapshot scan vs deep scan

**Snapshot scan**

- up to 5 usernames
- 23 curated public-profile sites
- faster, smaller result set
- useful for a quick review of the main social surface

**Deep scan**

- up to 5 usernames
- one email and one phone number
- 733 account modules plus 220 email-registration services plus 5 phone probes
- worst-case 3,890 probes
- up to two hours

Both are available during the free beta. Both use public sources only.

---

### Why are email checks available on only four quick-scan sources?

The ten quick-scan sites are not equal. Only four expose a public email-registration check that TraceLess can query without bypassing authentication:

- Facebook
- Instagram
- X
- Pinterest

LinkedIn, TikTok, YouTube, Reddit, Telegram and Snapchat are username-only in the quick scan. The UI labels them **Not available** instead of pretending an email check ran.

Deep scans include a separate, larger email-registration set. A quick-scan email result only covers the four supported sources.

---

### Why can a deep scan take up to two hours?

A deep scan is not a single lookup. It checks many public sources independently. Some respond quickly; others rate-limit, require browser-like requests, or fail intermittently.

The server allows up to **two hours** for the complete sweep. This is a ceiling, not a promise that every scan takes two hours.

- You can close the page and return later.
- The countdown is stored server-side.
- Results appear when the scan completes.
- Sources that cannot be verified are shown as **could not verify**, not as “not found.”

If the scanner hits its budget, the scan fails cleanly and explains why.

---

## Results and evidence

### What do “found”, “no public match” and “could not verify” mean?

- **Public match / found**: the source returned a public profile or record that matched the identifier.
- **No public match / not found**: the source gave a clean negative response.
- **Could not verify / unverified**: the request was blocked, timed out, returned an error or did not match the expected rule. This is **not** proof of absence.
- **Not available**: that source does not support this type of check.

Treat unverified results as “unknown”, not as “safe”. Open the evidence on a match to see the source and the check that produced it.

---

### Why does a profile I deleted still appear?

A deleted profile can still appear because:

- search engines cache the page
- directories and people-search sites copy public data
- the site itself may delay deletion
- another public profile or page may contain the same handle or details
- TraceLess may be reading a public record from a different source

Check the source URL in the evidence. If the original is gone but a mirror remains, removal may need to target the mirror. Removal is never guaranteed; TraceLess provides a guided path rather than an automated deletion promise.

---

### What evidence does TraceLess keep for a finding?

TraceLess does not ask you to trust an unexplained match.

A finding records the source, the public identifier, the category, the matched URL and the check evidence. The report presents the finding with its source and a stated confidence level.

Evidence helps you:

- confirm that the record is really about your identifier
- see where it was found
- decide whether to review, remove or monitor it

A match is an observation about a public source, not a legal conclusion about identity.

---

### How do reports and download links work?

A completed deep scan can generate a report dossier. The report summarises findings, sources and removal guidance.

Download links are **signed and expire after 24 hours**. If a link has expired, open the report again from the account and request a new download.

Reports can also be regenerated if data changes. Do not share a signed download link publicly; anyone with the link can access the report until it expires.

---

## Removal and monitoring

### Does TraceLess remove content automatically?

TraceLess currently provides **guided removal**, not an automated removal engine.

For each finding, you get a suggested path: review the source, use the site’s own removal or privacy process, and record what you submitted. TraceLess tracks the task so you can see progress.

TraceLess cannot guarantee that a site will remove content. A site may reject a request, require identity proof, or keep a record under its own policy. Never send a password or one-time code to a site or to support.

---

### How does monitoring work?

Monitoring re-checks the identity’s public surface on a recurring schedule. The backend dispatches checks hourly; alerts are queued when new or reappearing findings are detected.

During the free beta, monitoring is available to active accounts. You can pause or resume monitoring from the account settings where shown.

Monitoring is not real-time surveillance of private activity. It only checks public sources within the configured scope.

---

## Privacy and account

### Does TraceLess use private accounts, breaches or the dark web?

TraceLess is deliberately limited to public sources.

It does **not**:

- ask for or use social media passwords
- access private inboxes or private accounts
- buy or use leaked credential databases
- search dark-web markets
- bypass paywalls or authentication

The quick scan checks public social sources. Deep scans use public social, developer and email-registration sources. Credential/breach monitoring is **not connected** in v1.0; the product says so rather than implying a check exists.

---

### What data does TraceLess store?

TraceLess stores what is needed to provide the service:

- **Account data**: name, email, hashed one-time sign-in codes, delivery metadata, sign-in/audit events.
- **Identity data**: the public identifiers and region you submit, plus recorded consent.
- **Scan data**: checks, source outcomes, findings, evidence and reports.
- **Guest quick scan data**: name, email, username, source outcomes, green-source names and match counts in a private admin audit record.

TraceLess does not store account passwords. It does not collect third-party passwords, private messages or non-public government identifiers.

Default retention periods are approximately:

- scan telemetry: 365 days
- reports: 730 days
- audit events: 1,095 days
- outbound email records: 90 days

You can purge scan data or delete your account from Settings.

---

### How do I export or delete my data?

Signed-in users can manage their data from **Settings**.

- **Export my data** downloads a copy of the account data.
- **Purge scan data** permanently removes scan findings and reports from the account.
- **Delete account** removes the account and associated stored records after confirmation.

Deleting your account does not remove public records from third-party sites; it removes TraceLess account data. Some records may remain in backups or legal/security logs for the applicable retention period.

If you cannot sign in, contact **traceless@orrddy.store** from the email address on the account. Do not send passwords or OTP codes.

---

### How does passwordless sign-in protect my account?

There is no account password to leak or reuse.

Sign-in uses a single-use email code. Codes are stored only as a hash, expire quickly and lock after repeated failures. Requests and verification are rate-limited.

Every scan is consent-gated and ownership-scoped. Reports use signed, expiring download links.

If you receive a sign-in code you did not request, do not share it and consider securing your email account.

---

## Beta and support

### Is TraceLess free?

TraceLess is currently in a **free public beta**.

- No payment card is required.
- Snapshot scans, deep scans, monitoring and reports are available during the beta.
- Billing and paid plans are not built yet; they are planned for v2.0.

Free beta availability can change as the product moves toward paid plans. Any change will be announced before billing starts.

---

### Does TraceLess cover Nigerian public sources?

TraceLess is built for public-web checks across supported global and regional sources.

Public Nigeria profile sources such as **Nairaland** can be included in deep scans. The source set is deliberately limited to public profiles and directories.

TraceLess v1.0 does **not** provide automated NIN, INEC PVC or CAC identity lookups. NIN is not a public identifier dataset; PVC verification is a self-service process; and CAC is an entity registry, not a person-lookup service. Do not treat a search result as a government identity verification.

---

### How do I contact TraceLess support?

For help, email **traceless@orrddy.store**.

Include:

- the email address on your account
- the scan reference or report reference, if you have one
- what you expected and what happened
- the browser/device you used

Do **not** send:

- your password (there is none)
- a one-time sign-in code
- private government identifiers
- full payment details

The chat launcher loads Crisp only after you click it. If the chat is unavailable, email is the fallback.

---

### Why does a scan show “could not verify” or blocked sources?

A source may return **could not verify** when it:

- blocks the request
- times out
- returns an unusual HTML page
- requires a login
- changes its response format

TraceLess does not convert a blocked check into “no match”. That would be misleading.

What to do:

1. Read the source note in the result.
2. Re-run later if the source may recover.
3. Use the profile URL if one is shown.
4. Treat unverified as unknown, not safe.

If a whole scan fails, check the service status and try again. Repeated failures may be a source-side block rather than a TraceLess account issue.

---
