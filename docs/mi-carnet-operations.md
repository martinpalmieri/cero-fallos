# Mi carnet operational release controls

Status: prepared, not deployed or scheduled on hosted infrastructure. This document does not authorize registration, hosted migrations, deployment, plan upgrades or cleanup of real users.

## Hosted verification, 2026-12-05

Owner confirms production SMTP delivery of the branded eight-digit email to Gmail inbox. The connected Gmail message independently showed INBOX and SPF/DKIM/DMARC passing, with Resend transport. The connector withholds authentication codes; no attempt is made to recover them through alternate message representations.

Read-only hosted `/auth/v1/settings` returned HTTP 200 with `disable_signup: false`. **Direct public signup is enabled**, despite the application's closed registration flag. This is a high-priority release blocker. Disable “Allow new users to sign up” in Supabase Auth and independently re-read this endpoint. Do not send a signup probe while it is enabled. No account was created by this investigation.

The local manual probe (`scripts/acceptance/hosted-auth-probe.mjs`) binds only 127.0.0.1, restricts the project and recipient, validates origin/body/OTP, holds sessions only in memory and signs out its own session. It requests with `shouldCreateUser: false`, then attempts one immediate resend to verify provider throttling. Its verification checks `getUser`, not just the presence of a token. Logs contain only outcome/error codes, token age and duration, never credentials, OTPs, emails, IDs or sessions. A successful raw Auth probe does not establish application login: hosted profiles/tracker migrations are still unapplied.

For expiration, confirm the actual hosted expiry (target 600 seconds), request a separate code, leave it unused until after that interval and submit it once. Record `otp_expired`, elapsed seconds and absence of a session. Do not substitute an invalid or already-consumed OTP for an expiration test. Repeat login uses a fresh code. Do not shorten production expiry to speed up tests. Confirm actual resend interval (target at least 60 seconds); the client countdown alone is not enforcement.

## Retention policy and implementation

- Active account/profile/private journeys: retained while the user maintains the account; export and deletion remain available when tracker acquisition is closed. No community aggregation or publication.
- Abandoned unverified accounts created by this app: eligible after 24 hours. An hourly maintenance job provides a normal deletion bound of 25 hours. No login, email/phone verification or private profile may exist. New server-side provisioning marks `app_metadata.account_source=mi-carnet`; user metadata cannot opt accounts into cleanup. Legacy/unmarked identities require explicit individual review, never a broad backfill or blanket deletion.
- Pending user-requested deletion: RLS blocks access immediately. Maintenance retries after one hour; operator investigates unresolved cases within 24 hours and resolves within seven days. A failed job or a full 100-row batch requires attention; no claim that a failed scheduler meets the retention bound.
- Technical logs: app output excludes submitted content, email, OTPs, session tokens and raw provider errors. Supabase Free API/database logs: documented one day. Vercel retention/drains must be read back from the actual project before publishing a final promise. Auth database audit records and exported logs are distinct from dashboard log retention and require separate inventory.
- Transactional email: Resend documents 30-day email/log retention on Free/Pro/Scale. Record this as a provider exception to the earlier seven-day technical-log target. Verify actual plan, tracking disabled and provider contractual terms; recipient-controlled inbox copies cannot be deleted by Cero Fallos.
- Backups: Supabase Free has no included managed daily backups. Do not claim a 30-day configured rotation. Before release, select and verify an encrypted recovery mechanism and its expiration (policy ceiling 30 days), with owner approval for any paid service. Inventory existing manual exports/PITR/drains separately. A restored backup must stay isolated with signup/tracker closed until deletion requests newer than the recovery point have been replayed and tested. Keep only the minimal deletion ledger required for the chosen recovery window, restrict operator access and expire it with that window; no such ledger is currently provisioned.

Maintenance files:

- `scripts/retention/dry-run.sql`: read-only counts, no identifying output.
- `scripts/retention/cleanup.sql`: bounded atomic batches with row locks and lock/statement timeouts. Deletes only scoped abandoned identities or server-marked pending deletions. Auth FK cascades remove sessions/profile/journeys. Protected/confirmed/unmarked/active-profile cases and repeat runs are covered by `scripts/test-retention.mjs` against disposable Supabase.

Activation requires completed hosted migrations, approved backup/recovery handling and an operator-owned hourly scheduler with least-privilege connection handling and failure alerts. Run the dry run first, review counts and scope, then approve activation. Use a protected secret connection, not connection strings in logs. No hosted scheduler, credentials, cron extension or destructive operation has been installed by this work. Test runner credentials never belong in the hosted job. Review retention quarterly and when provider plans change.

## Distributed abuse protection

Use Vercel WAF before requests reach any app instance; retain current per-instance limits as defense in depth. Avoid adding a new IP database or another paid service merely for counters.

Prepared minimum rule: match path prefix `/api/account/`, all methods, count by platform-observed IP, fixed window 600 seconds, limit 60 requests, action rate-limit/block with HTTP 429. Apply to all production hostnames/aliases and review preview bypass paths. This aggregate limit includes export and tracker reads/writes; the app's per-action ten-attempt limit remains stricter within an instance. Watch shared-IP false positives before wider rollout. Do not trust a client-supplied header as the counting identity. Anonymous study paths must not match this rule. Hobby currently allows one rate-limit rule: inspect existing rules before using that slot; do not overwrite existing protections.

Supabase Auth limits are required independently because the publishable key permits direct Auth calls: email resend at least 60 seconds, OTP expiry 600 seconds, finite project email/OTP quotas and verification limits. Read back their actual configured values; do not infer them from documentation defaults. Keep public signup and anonymous signup disabled. WAF does not protect the direct Supabase endpoint.

Acceptance evidence required before this control is complete: saved rule ID/version and exact match/count/action; provider limit readback; benign controlled requests crossing the WAF threshold receive 429 on every hostname; client spoofed forwarding headers cannot reset the counter; an anonymous study route stays accessible; recovery after the configured window. Use an approved test path/environment, without sending dozens of real emails. Neither a documented rule nor a local in-memory limiter proves distributed enforcement. No live firewall rule was configured because authenticated Vercel settings access is unavailable in this session.

## Sources and unresolved owner inputs

Reviewed official [Supabase log retention](https://supabase.com/docs/guides/observability/logs), [backup availability](https://supabase.com/docs/guides/platform/backups), [Auth limits](https://supabase.com/docs/guides/auth/rate-limits), [Resend retention](https://resend.com/security/gdpr), [Vercel runtime logs](https://vercel.com/docs/logs/runtime) and [WAF limits](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting). Plan documentation describes available behavior, not proof of project configuration.

Still required: manual hosted OTP entry/expiry verification; disable and recheck hosted signup; actual Auth expiry/throttles; Vercel plan/log drains/firewall access; Resend plan/contract confirmation; privacy mailbox operation; backup choice; maintenance scheduler and alert owner. Martín Andrés Palmieri remains the accountable controller. Public privacy copy must describe verified settings before release, not present these unactivated controls as operational.
