# Mi carnet slices 01–02 release acceptance

### Owner navigation correction — 2026-12-06

Production merge `370ffa4` was deployed by Vercel. Owner confirmed canonical `ACCOUNT_APP_ORIGIN=https://www.cerofallos.es`, successful production OTP redemption and persistent account sessions. Reuse this evidence; no new OTP/deletion test is required.

The navigation fix preserves verified identity separately from active-profile eligibility. Missing/pending-deletion profiles retain account management, export and deletion access; only active profiles can reach tracker availability checks. Signed-in `/acceder` visits redirect to `/cuenta`. Global button cursors preserve disabled semantics and existing focus styling.

Seven focused regression tests passed (page states, sign-in redirects, eligibility/deletion rejection and private session headers); lint/typecheck passed. Standard local Turbopack build exited 0 with all routes generated, but printed an internal task-GC panic; deployment build remains the clean-build confirmation. Existing real database/RLS and 12-browser acceptance evidence is reused, not replaced by these unit tests.

Owner acknowledged eligibility, control of both approved accounts and privacy notice version 2026-12-05. Hosted inspection found two verified approved accounts, zero profiles and tracker rollout false. Exactly two owner profiles were subsequently provisioned with server timestamps; no external users, account deletion, migration or tracker enablement. Public registration must stay disabled. Post-fix production checks and explicit tracker activation approval remain pending.


**2026-12-06 hosted migration gate: PASS.** Both approved migrations applied and independently recorded alongside001. Expected schema/types, grants/RLS/constraints and closed tracker validated; report checksums/count match the verified encrypted backup. Direct signup remains disabled; anonymous production routes return200. No owner enrollment/deployment/enablement. Next approval: closed production deployment with both application flags explicitlyfalse; see [deployment proposal](mi-carnet-hosted-migration.md#next-approval--closed-production-deployment-only). Local post-apply helper boolean-formatting error was resolved through independent checks, without rerunning migrations. Existing CI reused.


**2026-12-06 owner-only recovery gate: PASS.** Actual encrypted hosted export and isolated local restore verified all28 Auth/public tables, checksums, structural semantics and baseline RLS. Temporary database removed; backup unmounted. See [exact migration preview and evidence](mi-carnet-hosted-migration.md#approved-rehearsal--pass-2026-12-06). Approval B completed:001 marked applied after exact schema match; hosted CLI dry-run exited0 with exactly the accounts/profiles and private-tracker migrations. Independent readback confirms only001 in history and no new public tables. Pending application, deployment and tracker enablement remain unapproved. No application changes or CI rerun.


The two hosted migrations were explicitly approved and applied. Deployment, registration and tracker rollout remain unauthorized. The `codex/mi-carnet-acceptance` branch disables Vercel Git deployments through its branch-specific `vercel.json` rule. CI uses ephemeral runner-local Supabase, synthetic accounts and Mailpit; no production credentials. Temporary test rollout enables only that isolated database/application. Public registration remains false even in these browser tests.

## Active release policy — staged zero-cost rollout, 2026-12-05

This section supersedes the older combined production gates and paid infrastructure proposals below. Implementation is accepted. Additional infrastructure budget is **EUR0**: retain Supabase Free, Vercel Hobby and Resend Free. No new services, recurring expenses, product features or infrastructure abstractions. Reconsider paid options only after at least five genuine users and evidence of value, with separate approval.

**Auth update:** the owner confirms the hosted Email OTP expiry is now saved at **600 seconds**, with eight-digit codes. Exact600-second enforcement has not been independently retested. Retain the observed old-configuration rejection and its previously documented ambiguity; do not relabel it as proof of the new threshold. Successful redemption, SMTP and immediate-resend evidence remain accepted. No new authentication investigation or expiry retest is required for owner-only testing.

### Stage1 — owner-only production testing

Only the existing explicitly approved owner-controlled test identities and synthetic journey data. Existing Auth email addresses and legacy question reports remain real data: preserve their security and recovery. No invitations, genuine-user enrollment or marketing. Both public signup gates stay disabled.

Minimum gates:

1. **Supervised encrypted pre-migration backup and proven restore on the MacBook.** Cover existing reports, relevant Auth data, schema/grants/RLS, migration history and a non-secret configuration inventory. Decrypt and restore into a private isolated compatible environment, compare counts/checksums/constraints and verify read access under intended roles. Verify the archive and decryption key are usable before any hosted write. No production data in CI/artifacts. Current local Docker restrictions mean the actual restore method must be made runnable in a supervised local session; a failed/untested restore is the one genuine recovery blocker. See the migration runbook for approval boundaries.
2. **Approved migration sequence:** recheck drift; reconcile only legacy001; preview and apply only the two additive migrations; verify reports unchanged, extension/RLS/types and tracker database flag false. Stop on discrepancies. No reset or destructive rollback.
3. **Approved closed deployment:** deploy the tested implementation with application signup and tracker flags false; verify actual origin, private cache/session handling, anonymous practice and report behavior. Do not merge main or trigger a deployment implicitly.
4. **Approved owner enablement:** active profiles must exactly match the approved owner test roster. Enable both tracker gates only with explicit approval. Perform a short actual-origin smoke: owner login, synthetic save, other-account/no-profile isolation, export, disposable test-account deletion and phone rendering. Existing CI covers broad concurrency/browser regressions; repeat only a focused check affected by the actual production environment.

Not Stage1 blockers: paid/always-on/off-site backup infrastructure, a new mailbox/DPA for future user requests, automated cleanup, a seven-day snapshot service, a deletion-ledger feature, exact OTP expiry timing or a comprehensive accessibility/device campaign. Existing operational mailbox delivery and WAF evidence suffice for this bounded owner exercise. Manually inspect test-account deletion failures and email usage; stop the exercise if quotas/security fail. At the end, remove synthetic data or keep it explicitly disposable. Before any later risky hosted change, take another supervised backup. A same-Mac copy protects against migration error, not theft/disk loss; no daily recovery SLA is promised.

### Stage2 — restricted pilot, at most five genuine users

Separate approval is required **before accepting their personal data**. Keep public signup disabled; manually enroll only the approved roster and cap it at five genuine users. Before invitation:

- Confirm processor coverage for actual database/hosting/email services and replace the privacy-mailbox processing gap if necessary. Existing consumer Gmail has no DPA and ImprovMX Free coverage is unconfirmed. Reuse the researched Zoho Mail Free EU custom-domain candidate only for this need; obtain actual DPA/eligibility and configure direct delivery after approval. No paid fallback within this budget. Do not claim coverage from marketing copy or merely successful delivery.
- Establish a zero-cost manual recovery routine on the MacBook: daily while the pilot is active and before changes, encrypted backups with seven-day retention and a protected eight-day minimal deletion record. Prefer a second existing owner-controlled device/location if available; none is currently confirmed. Record successful backup/restore checks and have the owner check backup age at each session. If a day is missed, pause invitations and risky operations, create a verified copy on return and tell participants the actual recovery gap. If the owner cannot sustain this routine, defer enrollment rather than promise24-hour recovery. No automated monitor or always-on runner is required solely for five users.
- Explain limited-pilot availability and potential loss since the last successful backup. Verify restore/deletion replay before using this routine with real users; manually record completed deletion IDs securely before/when deleting, review failures, and purge expired copies/records. Scheduled automation is optional; the privacy notice must match actual manual operations. Avoid resurrecting deleted users after a restore.
- Publish the accurate privacy notice/16+ declaration, provide export/deletion/contact, verify origin behavior and use the existing WAF/Auth limits with manual quota review.30 emails/hour does not reserve Resend's100/day capacity; pause invitations if usage threatens access/deletion flows.

This is a candidate zero-cost procedure, not an installed backup system or completed processor assessment. Existing free storage can be considered only after confirming its availability, retention/access controls and applicable processing terms; do not provision another service by default.

### Stage3 — public registration and wider availability

Separate product/release approval after evidence of value. Reassess reliable recovery, operational workload, cleanup, privacy terms, email capacity and distributed/direct-Auth abuse protection for the actual scale. Automate only where manual controls no longer suffice. No public registration is authorized by Stage1 or Stage2 success, and no paid upgrade is automatic at five users.

### Exact owner-only approval sequence

A. Approve a read-only hosted export and **local-only encrypted backup/restore rehearsal** on the MacBook; select a private local destination and owner-held key. This does not authorize hosted writes. Report restore evidence and any local tooling blocker.

B. After restore passes, approve the specified legacy001 history repair and dry-run preview. Confirm the preview contains only the accounts and tracker migrations, then approve their application. Report hosted post-checks with both tracker gates still closed.

C. Approve deployment of the reviewed implementation, closed flags and exact production environment. An approval to deploy does not imply a main merge. Verify public practice/report regression and private route protections.

D. Approve provisioning approved owner profiles and enabling both tracker gates for Stage1. Run the short production smoke and begin using synthetic journeys. Closing flags is the immediate rollback; preserve legacy data and additive tables.

Nothing in this document executes A–D. **Stage1 backup/rehearsal and approval B history repair/dry-run passed. Both reviewed migrations are now applied and verified; ready to request closed deployment approval. Deployment and enablement are not yet authorized.** Existing CI evidence below is reused; documentation-only edits do not rerun the acceptance suite.

## Latest final-branch validation

Tested implementation SHA: `1e776b842a31f073e45d6e16836d3f9ba8c877d1`.
[Acceptance47554345570](https://github.com/martinpalmieri/cero-fallos/actions/runs/47554345570) and [Security47554345389](https://github.com/martinpalmieri/cero-fallos/actions/runs/47554345389) both **PASS**. All69 tests, real database/Auth/RLS/retention and exact generated types, standard build, all12 browser scenarios, public smoke and cleanup passed. Artifact digest: `sha256:ce3efc357b017d8b0ac0515f62f60bf7b82856023ae7af3a704047c9a9450f45`. Downloaded generated types match locally; safe artifacts scanned with no findings. Historical false-positive exception is exact and the scanner's synthetic detection proof still passes. GitHub reports zero acceptance-branch deployments.

This final evidence/option assessment is documentation-only after that tested SHA; no further application, dependency, migration, test or workflow change. No hosted migrations, deployment, paid provisioning, main merge or rollout occurred.

## Historical combined release decision — superseded by staged policy

**Not ready to enable controlled production access yet.** Implementation and isolated acceptance pass; the remaining operational gates below are not waived by CI. Earlier dated sections are historical evidence.

Merged latest main `c4657fa1cb3963eb290c32fc1d117ebe4f1161b2` into the existing acceptance branch at `227f6447a860776b35905fb82c14eebd1b1c3880`. Preserved PR14/15 Actions upgrades, PR19 eligibility guide/trailer calculator/SEO and merged PR18 Analytics 2.0.1. Only dependency/lockfile conflicts needed reconciliation; no product rewrite or unrelated reversal.

- [Acceptance 47553189912](https://github.com/martinpalmieri/cero-fallos/actions/runs/47553189912): **PASS** on that merge. Real Supabase migrations/pg_jsonschema, account/tracker Auth/RLS, scoped retention integration, exact generated-type comparison, 69 domain/route tests, lint/typecheck/security, standard Turbopack build, all **12 authenticated browser scenarios**, public HTTP smoke and stack cleanup. No mocked database acceptance. Browser scenarios include eight-digit OTPs, export/deletion, isolated sessions and concurrent editing.
- [Security 47553189204](https://github.com/martinpalmieri/cero-fallos/actions/runs/47553189204): **PASS** on the same merge. Local frozen install, lint, 69 tests, typecheck and structural security checks also passed. Local worker-port restrictions remain; the standard production build passed in Actions.
- Hosted Auth settings independently show signup disabled (`disable_signup` is true), anonymous signup false, email autoconfirm false. Successful real eight-digit redemption/getUser and test-session signout already passed; do not request another successful-login test. Immediate resend returned 429 twice. Hosted `/acceder` and `/mi-carnet` are still 404; this implementation is not deployed. Source registration and tracker gates default false; current Vercel environment values were not accessible for independent inspection.
- Published WAF configuration is **owner-confirmed**: production `/api/account/` prefix, IP fixed window 600s/60 requests, 429, header logging off. Independent bounded runtime check passed: 61st request returned 429 despite distinct spoofed forwarding headers; both bare/www hostnames then returned 429; anonymous `/test` stayed 200. No rule was created or replaced. This is one-origin runtime evidence, not a settings readback, global botnet test or proof of the exact window.
- Read-only hosted schema review reconfirmed matching legacy reports table, empty migration history, extension availability and no new-object collisions. See the [reviewable migration sequence](mi-carnet-hosted-migration.md); no hosted migration or repair was performed.

### OTP evidence correction

Owner supplied rejection at `2026-12-05T18:06:36.850Z`, age 11950s, HTTP403 `otp_expired`, no session. The existing probe log independently contains an earlier **successful** redemption at `15:09:46.592Z`, age **1340s**, following issuance at `14:47:25.888Z`, with no intervening issuance recorded before the later rejection. Therefore that rejection cannot independently distinguish elapsed expiry from reuse of a consumed code. The owner subsequently read the dashboard: the saved expiry was **3600 seconds**, which explains successful redemption at1340s. Resend60s is dashboard-confirmed by the owner. The intended600s change is not yet confirmed saved. The successful 12s redemption at 14:40 and both local-scope signouts remain valid evidence.

The manual probe now refuses verification after successful redemption until a fresh request, and records attempt count. The already-running page uses its old process until restarted. Once the owner confirms the600s setting is saved, use a fresh, otherwise-unused code and submit it only once after 605s; do not request another code elsewhere during that test. No code should be pasted in chat. Immediate 429 proves a restriction exists, not its exact 60-second duration.

### Historical gates — superseded by staged policy

1. **Controlled rollout blockers:** confirm the600s expiry change is saved and complete the fresh unused-code test; verify privacy processor coverage; choose encrypted backup destination/custodian and prove isolated restore/deletion replay; approve/reconcile/apply hosted migrations and verify resulting types/RLS; deploy closed, then validate actual-origin cookies, export/deletion, a physical phone/accessibility and two-device editing. The approved roster must match every active profile, with zero extras, before enabling either tracker gate. These hosted steps cannot be completed without the explicit approvals below.
2. **Public-registration blockers (separate decision):** all controlled gates plus activate and monitor scoped unverified-account/deletion cleanup; establish finite direct Supabase email/verification quotas and quota-exhaustion response; complete mailbox retention/processor terms and final public notice. Per-IP WAF alone cannot prevent distributed send-quota exhaustion or calls directly to Supabase. Public signup must stay closed until this is addressed; no automatic opening follows a successful pilot.
3. **Non-blocking later improvements:** broader cross-region WAF testing and quota telemetry, account-history pagination for unusually large histories, expanded physical-device coverage. Community models/observatory remain out of scope, not release work.
4. **Owner actions/explicit approvals:** confirm saving600s expiry, then perform one fresh unused-code test; confirm mailbox processing terms/retention, backup destination/key custodian and approved test roster. Review the migration runbook, then separately approve backup/restore operations, baseline repair/migrations, deployment and controlled enablement. Main merge and public registration remain separate approvals. No paid upgrade has been introduced or presumed necessary; ImprovMX Free DPA availability needs clarification.

## Final automated acceptance — PASS (2026-12-05)

Verified code commit: `952527ce9ee610d869405d05124606b10de6aca0`.

- [Full acceptance run 47524428334](https://github.com/martinpalmieri/cero-fallos/actions/runs/47524428334): **success**. Real isolated Supabase migration replay with pg_jsonschema, account/tracker Auth and RLS scripts, exact generated-type comparison, 53 domain/route tests, lint, typecheck, structural security audit, standard Turbopack build and public HTTP regression smoke all passed. Stack destruction passed.
- **12/12 authenticated browser scenarios passed**, with no retries: four each on desktop Chromium, 320px Chromium and 430px WebKit. Each scenario completed in 1.7–6.9 seconds. Verified real emailed OTPs, separate sessions, responsive entry/totals, stale-edit conflict preservation, idempotent retry, full export, fresh-code deletion/cascade, guest isolation, logout/return and absence of private browser caches. Two-user ownership isolation is additionally covered by real RLS scripts.
- [Normal security workflow 47524558158](https://github.com/martinpalmieri/cero-fallos/actions/runs/47524558158): **success** on the same commit, including history/tree secret scans, detector proof, production/full dependency audits, standard build and HTTP/client-boundary smoke.
- Downloaded evidence reviewed: all 12 final statuses passed with no failure/cleanup annotations; generated database types also matched locally; WebKit mobile dashboard inspected. Artifact scan found no secrets. Artifact digest: `sha256:a3c73926618167cba1567ab703008bf006e377dc146a7b7857ce3382e4876946` (GitHub retention: seven days).

**Production release remains blocked**, independently of the successful automated acceptance: operational privacy mailbox and production SMTP evidence; finalized retention/provider/cleanup and distributed-abuse controls; physical-device/screen-reader and production-origin checks; approved legacy migration baseline/backup verification; explicit hosted migration, deployment and rollout approvals. The browser mobile projects are responsive emulation, not physical-device certification. Hosted compatibility was reviewed read-only, not tested by applying migrations to production. Registration remained disabled throughout. GitHub reported zero deployments for the acceptance branch.

## Real evidence and browser failure investigation

Run 1: https://github.com/martinpalmieri/cero-fallos/actions/runs/47345513679 (`b0449c2`, 2026-12-04).

Passed actual migration replay, pg_jsonschema **0.3.3** enforcement, account and tracker Auth/Data API integration scripts, type generation, lint/unit tests/typecheck/security structure checks, and standard Turbopack build. These checks used real Supabase services, not the earlier substituted PostgreSQL harness.

Browser acceptance failed in all three projects after 120 seconds. Cleanup's context-close exception hid the original operation. A local Chromium reproduction using the source `CodeInput` markup confirmed that `getByLabel('Código del correo', {exact:true})` resolves **zero** elements: the wrapping label also contains the help sentence. The corrected accessible-name prefix resolves exactly one textbox. This locator was the first unbounded browser operation after receiving the OTP. It also existed in deletion. Run 1 did not preserve traces or DOM artifacts, so no additional runtime progress can be inferred from its timeout alone.

Remediation: use the actual accessible textbox name; four independent scenarios per browser with fresh accounts; named steps; 8-second actions, 15-second navigations/mail polling, 5-second mailbox fetches and 8-second admin HTTP calls. Global test timeout remains 120 seconds. Fixture cleanup uses all-settled requests, tolerates already-deleted identities, and reports cleanup failures without replacing an earlier test exception. Browser contexts are best-effort closed even after timeout; final CI stack destruction always runs.

OTP investigation: local Supabase config specifies a **1-second** email minimum frequency, versus the UI's **60-second** resend button countdown. Those are different controls; the production runbook still requires 60-second provider throttling. Tests explicitly read the local setting, await its deadline only when requesting again for the same account, and consume only fresh Mailpit messages. They do not reuse an OTP or copy session cookies between devices. The app deliberately returns generic success for delivery failures; mailbox receipt and verification must therefore both succeed. No arbitrary sleep or weakened provider setting was added. Each browser project starts a fresh app server so independent suites do not exhaust the existing per-process IP limiter; limits themselves are unchanged.

Safe diagnostic artifacts contain allowlisted scenario/step names, duration, status and source locations. No raw exception messages, traces, storage state, request/response bodies, DOM dumps, browser console, credentials or OTPs are uploaded. Only successful synthetic tracker dashboards are screenshotted. The generated schema types are safe to retain. The custom reporter also avoids printing OTP fill arguments to CI logs.

## Database type reconciliation

`lib/supabase/database.generated.ts` is the unmodified CLI output from run 1's real migration replay. Account clients now use this database type directly; JSONB is validated/narrowed with Zod at transport/repository boundaries. Removed the handwritten table/RPC shapes, including incorrect generated-status nullability and missing relationship/default metadata. CI regenerates the same public schema and compares it byte-for-byte before typecheck/build. Database update types describe PostgreSQL's shape; RLS and triggers remain the authorization/immutability boundary.

## Hosted migration compatibility — read-only review

Checked 2026-12-04 via Supabase MCP metadata/catalog queries, without reading user records or changing settings:

- Hosted `cero-fallos` project: PostgreSQL **17.11**, same major as local CI.
- `pg_jsonschema` **0.3.3** available, not installed. CI installed and exercised that same extension version.
- Existing schemas `auth`, `extensions`, `public` present; no `profiles`, `licence_journeys`, `mi_carnet_rollout` or conflicting `mc_*` / `save_licence_journey` functions.
- Existing public table is `question_reports`, with RLS enabled, no public policies, and columns/reason/status constraints matching the checked-in legacy migration.
- No custom Auth-user triggers. Hosted migration-history list empty. This legacy baseline must be explicitly reconciled during an approved migration operation; do not blindly repair history or assume the existing reports table was created by CLI.

No destructive compatibility change is needed from these observations. A read-only catalog review is not an applied-production-migration test. Recheck drift, extension schema/version, grants, Auth settings and provider configuration immediately before an approved release. Do not copy production data into CI.

## Historical combined rollout procedure (use staged approval sequence above)

1. Review the exact release commit, successful acceptance run and artifact digest. Confirm no later code/schema drift; run security/dependency checks. Keep registration and both tracker gates closed. Recheck the announced December framework security release if releasing after it.
2. Confirm privacy notice/controller/16+ declaration, operational `privacidad@cerofallos.es`, production SMTP delivery and quotas, provider/region/retention details, unverified-account cleanup, backup policy and distributed abuse limits. Mailpit delivery is not evidence for production deliverability.
3. Obtain explicit approval for hosted migration application. Take/verify the available backup/recovery point without purchasing or changing plans automatically. Recheck hosted migration history and table definitions. Reconcile the legacy `001_create_question_reports` baseline only after comparing full DDL; do not replay arbitrary older migrations or mark unapplied changes as applied.
4. Apply only the reviewed additive slices in order. The extension is installed in `extensions`; initial tracker DB flag is false. Verify object ownership, grants, RLS, invoker functions, one-active index, parent cascade and schema constraints. Confirm `question_reports` remains unchanged. Never run `db reset` against hosted.
5. Obtain explicit deployment approval. Deploy the reviewed app with exact origin and correct public/server keys, `ACCOUNT_SIGNUP_ENABLED=false`, `MI_CARNET_ENABLED=false`; verify private cache headers, anonymous study, account export/delete and public signup disabled in Supabase Auth. Do not reuse CI keys.
6. Obtain separate controlled tracker-enablement approval. Provision only approved test accounts, then set the application flag and database rollout flag for that environment. Validate with synthetic data on desktop and a physical phone, including two-device edits, export, fresh-code deletion, offline history and account switch. The current flags are environment-wide, not a per-user allowlist: controlled production use assumes only approved active accounts exist. If that assumption is false, add a reviewed allowlist first.
7. Opening registration requires a further explicit approval after all release prerequisites pass. No community consent/data contribution is enabled by these steps.

## Rollback and recovery

- Disable the DB tracker flag and app tracker flag for the affected environment; keep signup false. Both are needed to close direct Data API access as well as UI/API access.
- Preserve tables and private rows. Do not drop the migration or replace the aggregate model. Account export/delete must remain available while tracker is closed, including pending deletions.
- Roll back application code only to a compatible account/lifecycle build. Never roll back past deletion protections while personal records remain.
- If deletion partially fails, keep the pending-deletion block and retry after identity verification; do not clear the block to restore access. A restored backup requires replay of completed deletions before reopening access.
- Confirm rollback with fresh and stale sessions, no-store/PWA behavior, anonymous study and report fallback. Record the version and verification results without personal data.

## Data-model boundary

The owner accepts JSONB aggregate storage **only for the private tracker**. Future community contributions and public statistics must have separate structured, consented models. Public aggregation must never query private journeys directly. Nothing in this acceptance work implements slice 03 or that future pipeline.

## Follow-up run and transport correction

Run 47496737521 (`75fb344`) passed all four scenarios on desktop Chromium and 320px Chromium. Each completed in roughly 2–3 seconds; no cleanup errors obscured results. Real database/type/build stages passed again. WebKit failed after successful OTP verification when opening the private tracker; subsequent sign-in requests also failed. These are failed acceptance results, not waived assertions.

A synthetic local WebKit probe confirmed that a `Secure; SameSite=Lax` cookie is rejected over `http://127.0.0.1` and retained over HTTPS. The production app correctly sets Secure cookies. The harness now terminates HTTPS on loopback with an ephemeral self-signed certificate and forwards to the real Next production server. Only the test contexts accept that local self-signed certificate; application cookie security, authentication and assertions remain unchanged. The key/cert live in a temporary directory, are removed at shutdown and are never uploaded. Failure diagnostics now also include allowlisted route/status history, form-validity booleans and cookie count, never cookie values or field contents. The subsequent HTTPS and hydration results below, and the final pass above, supersede this failed run.


## HTTPS and form-readiness follow-up

Run 3: https://github.com/martinpalmieri/cero-fallos/actions/runs/47497459803 (`00ec9ec`, 2026-12-05). All database, Auth/RLS, type comparison and standard build checks passed. Eleven of twelve browser scenarios passed, including WebKit export/deletion and logout/return. The remaining WebKit scenario failed before any OTP request: diagnostics showed an invalid sign-in form and no account API responses. HTTPS resolved the Secure-cookie issue.

The controlled sign-in inputs previously accepted interaction before hydration attached React handlers. The targeted correction disables their fieldset until hydration completes, using React's server/client external-store snapshots. It does not relax validation or security cookies. Browser login now checks retained email/declarations, native form validity, the authenticated account heading and a successful private export response. This also prevents a transient redirect from being mistaken for an authenticated session. Question selection, scoring, SEO, analytics and environment gates are unaffected.


## Hosted OTP / retention follow-up — 2026-12-05

The [operational record](mi-carnet-operations.md) tracks subsequent production Auth verification and remaining infrastructure controls. Production SMTP inbox delivery was confirmed. A real eight-digit hosted OTP authenticated successfully; getUser and local-scope test-session cleanup passed. Immediate resend returned 429. Hosted signup was initially found enabled, then disabled by the owner; independent readback confirms public and anonymous signup disabled. Expiration still requires an unused code aged beyond the saved expiry.

[Eight-digit acceptance 47531521048](https://github.com/martinpalmieri/cero-fallos/actions/runs/47531521048) passed. [Retention acceptance 47531825595](https://github.com/martinpalmieri/cero-fallos/actions/runs/47531825595) passed real cleanup scope/confirmation/spoofing/cascade/retry checks, all 12 browser scenarios, 55 domain/route tests, types, real migrations/RLS, standard build and public smoke. Maintenance SQL is prepared only; it has not run on hosted data. Public notice records provider-specific limits and explicitly unactivated recovery/cleanup rather than invented retention guarantees. No paid services, deployment, hosted migration or tracker enablement.

WAF recovery independently observed at 2026-12-05 18:30:10 UTC: the same harmless path returned404 on www and307 on bare hostname, after both still returned429 at18:29:04. This confirms the temporary block clears; sparse sampling does not establish an exact600-second duration. No OTP requests were used.


### Owner dashboard and mailbox evidence received, 2026-12-05

Owner verified Supabase Free, Vercel Hobby and Resend Free (3000 transactional emails/month). These are now confirmed dashboard observations supplied by the owner, not inferred plans; Supabase Free also has prior independent MCP corroboration. Do not repeat billing verification.

Owner read Auth settings: OTP8digits, expiry3600s (correction to600s pending save confirmation), resend60s/user, email30/hour/project, verification30/5min/IP, signup/signin30/5min/IP, refresh150/5min/IP. Public signup, anonymous sign-in and manual linking disabled; confirm-email enabled. Tool access did not independently expose these quota/expiry settings. The existing immediate429 evidence corroborates enforcement but not its exact interval.

**Privacy mailbox delivery acceptance: PASS.** Owner reports an external message with subject “Mi Carnet privacy acceptance - external test” received in destination Gmail at19:30:19 Madrid (18:30:19UTC), with receipt independently verified in their check. This session records that supplied verification without claiming a fresh connector inspection. Do not repeat the mailbox test. Delivery does not settle forwarding/inbox retention or processor contracts.

Email budget remains material:30/hour allows720/day, exceeding the published Resend Free100/day cap if sustained. Provider limits bound abuse but do not reserve quota for account deletion or login. For the restricted pilot, the owner must monitor daily/monthly usage and stop new OTP requests during quota incidents, preserving alternative privacy-contact handling. A reviewed lower project limit or native bot protection may be needed before public signup; per-IP WAF is insufficient. No quota configuration was changed by the assistant.


### Remaining owner decisions after infrastructure clarification

The owner confirmed there is no suitable backup destination/always-on runner; the available MacBook cannot ensure a daily schedule. Snapshot/ledger policy is accepted in principle, not implemented. ImprovMX Free has no confirmed DPA and the receiving consumer Gmail has no DPA; delivery remains PASS while contractual coverage remains a rollout blocker.

The [operations record](mi-carnet-operations.md#recovery-and-mailbox-options--owner-decision-required-2026-12-05) now contains a sourced direct-mailbox shortlist (Zoho EU Free subject to DPA/eligibility, Lite fallback) and costed backup options (maintained encrypted runner/off-site storage versus Supabase Pro managed backups), missed-run monitoring, key custody and restore verification. No purchases, provider contact, accounts, infrastructure or DNS changes were performed. Choose the recovery approach/maintenance owner and authorize the mailbox contractual setup before implementation. Separately confirm saving OTP600s; only then repeat the one fresh unused-code expiry test. Hosted migration/deploy/enablement approvals remain later gates after these prerequisites are concrete.
