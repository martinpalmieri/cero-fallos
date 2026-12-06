# Hosted migration execution plan — approval required

Target: reviewed Cero Fallos hosted project `abiogynllijyynitcuqr`. Owner-approved legacy001 history repair and dry-run completed on2026-12-06. The two reviewed migrations have now been applied with owner approval; deployment and tracker enablement remain unauthorized. No reset or data rewrite is planned.


## Approved hosted application — PASS, 2026-12-06

Owner approved only the two reviewed migrations, in order. Secure Session pooler worker checked exact SHA256s, hosted history001/public baseline and a fresh exact two-file dry-run before applying with pinned CLI3.5.0, skip-vault and no seed/roles flags. Independent hosted readback records exactly001,20261204123906,20261204130832. No migration failure or destructive recovery occurred.

The local helper failed **after application** while JSON-parsing PostgreSQL boolean text (`t`); its final result was incomplete. Do not retry application. Corrected the temporary helper to use `to_json`, without rerunning it. Independently completed all checks through the connected read-only database tools; report integrity was rechecked against the owner-unlocked verified backup instead of claiming the unsaved immediate comparison.

Verification:
- Four expected public tables; pg_jsonschema0.3.3 installed. Generated hosted public types structurally match accepted CI types: differences only formatting, redundant `(string)` parentheses, generator metadata and `ComputedFields: never` omission. Repository types unchanged.
- RLS enabled on all four tables; exact five new policies, expected grants,13 validated constraints, six indexes and journey guard trigger reviewed against migration SQL. Six new functions are invoker functions with empty search_path, no PUBLIC/anon execute. Ownership/profile/rollout predicates match; authenticated direct profile creation and journey deletion denied.
- Read-only authenticated-role checks confirm tracker reads closed, rolloutfalse and no visible profiles. Anonymous table/RPC privileges denied. Invalid document and impossible date validators returnfalse. No profiles or journeys were created; no users enrolled.
- Existing question_reports count and aggregate row checksum exactly match the encrypted pre-migration backup. Detailed comparison remains inside encrypted image; image safely unmounted afterward. Legacy table constraints/grants/RLS preserved.
- Hosted Auth settings independently report disable_signup=true. Database rolloutfalse. Live `/`, `/test`, `/practice`, `/temas` return200 without authentication; `/api/account/tracker` and `/acceder` return404. No app deployment or environment setting was changed. Existing application feature is unavailable; production env flag values themselves were not read from Vercel this step.

Existing accepted69-test/12-browser/security CI reused. No full rerun, product-code changes, hosted synthetic writes, tracker enablement or deployment.

### Next approval — closed production deployment only

Deploy the accepted implementation from `codex/mi-carnet-acceptance` to the existing Vercel project/cerofallos.es without merging main. Before deployment verify/configure `ACCOUNT_SIGNUP_ENABLED=false`, `MI_CARNET_ENABLED=false`, `ACCOUNT_APP_ORIGIN=https://cerofallos.es`, and correct existing Supabase public/server credentials through secure tooling. Keep direct Auth signup disabled and database rolloutfalse. No new services or paid changes.

After deployment run concise anonymous practice/report-boundary and account/session/cache smoke checks on the actual origin. Stop on failure; app rollback must preserve the additive database structures and reports. Do not create owner profiles or enable either tracker gate in this step; those still require separate approval. This is the deployment proposal, not authorization or an executed deployment.

## Read-only comparison, 2026-12-05

Migration history is empty. Public schema contains only `question_reports`; all ten columns, defaults, nullability, primary key and reason/status check constraints match `001_create_question_reports.sql`. RLS is enabled and there are no policies. Existing default grants include broad anon/authenticated privileges, but RLS denies their REST row access. Preserve these legacy structures; any separate privilege reduction requires its own reviewed scope. Do not confuse grants with policies or add a public report policy.

No profiles, licence_journeys, mi_carnet_rollout or colliding mc_*/save_licence_journey functions exist. No custom auth.users triggers were found. pg_jsonschema 0.3.3 is available, not installed. Hosted PostgreSQL 17.11 is the previously verified major used by CI. The new migrations are additive and explicitly restrict grants/RLS; the tracker flag is inserted false. Existing question reports are not modified by either new migration.

## Approved rehearsal — PASS, 2026-12-06

Supervised read-only hosted export succeeded with the owner-supplied Supabase Root 2021 CA and `sslmode=verify-full`. Full custom-format database archive and role definitions (without role passwords) remain in the AES-256 APFS image outside Git: `~/Library/Application Support/Cero Fallos Recovery/20261206T065736Z/pre-migration.sparseimage`. Owner holds the passphrase. Decryption was verified by detach/remount, archive checksum comparison, and the owner's subsequent unlock.

Actual local restore passed for all **28 Auth/public tables**, including question_reports: snapshot-consistent row counts/checksums matched; column types/defaults/nullability/order, table/sequence ownership and ACLs, constraints, functions and RLS matched. Anonymous and authenticated report reads remained denied (zero rows). Comparisons sorted ACL entries, preserved relative column order while normalizing dropped-column ordinal gaps, and used matching `search_path=public` for SQL deparsing. No grants, constraints or assertions were removed.

Resolved two local restore prerequisites: initialize with Supabase's bootstrap role `supabase_admin` (skip only its duplicate CREATE ROLE in a temporary restore copy), and restore archived Auth schema/schema ACL entries explicitly before schema-filtered objects. Original archives remain unchanged. The prior unmount failure was an open diagnostic file; its handle is now closed before detach.18 existing safe URI-validation tests passed after the TLS/cleanup fix.

Temporary local PostgreSQL was stopped; its data directory, socket and temporary restore inputs/logs were removed inside the encrypted volume. The volume is independently confirmed detached. Sanitized receipt outside the image records PASS; detailed comparisons stay encrypted. This is native PostgreSQL18.6 logical recovery of hosted17.11, **not** a managed Supabase/Auth-runtime or whole-platform restore. Signing keys, provider settings and Storage object files are excluded; configuration limitations are recorded in the archive. Existing real Supabase implementation CI is reused.

### Actual hosted migration preview — PASS, 2026-12-06

Before repair, rechecked all ten report columns, types, defaults, nullability, primary/check constraints, RLS, policies and triggers against001: matched, no drift. (Earlier documentation incorrectly counted eleven columns; both SQL and hosted contain ten.)

Owner-approved `migration repair 001 --status applied` succeeded through the Session pooler with strict TLS, after the project-reference route stopped before writes because IPv6 was unavailable. The password was supplied only through the local secure form/process environment, never command arguments or logs. `db push --dry-run --skip-vault` exited0 and listed exactly the two migrations below. No pending SQL was applied.

Independent hosted readback: history contains **only001 / create_question_reports**; public tables contain **onlyquestion_reports**; reports RLS remains enabled with zero policies; pg_jsonschema remains uninstalled. No profiles, journeys or rollout table exists.

1. Baseline history reconciliation and actual CLI dry-run: **complete**. Do not repeat repair.
2. Expected application order after separate approval of the actual CLI preview:
   - `20261204123906_accounts_profiles.sql` — profiles, restrictive grants and owner RLS. SHA256 `e56a52a4934bd2d03a649c0deac506035c05f47e21f64acae6a012f05ce28a1c`.
   - `20261204130832_private_licence_tracker_v2.sql` — pg_jsonschema, rollout flag initialized **false**, private journeys, validation/save functions, ownership guards and RLS. SHA256 `d0aafea6c2ab5c14809b762e05edd023fee07b531b048f503dc7c7e0f2c86b0b`.
3. Stop on any extra migration or baseline drift. Post-check reports unchanged, migration history, extension, generated types, grants/RLS and rollout false. Deployment and owner enablement each remain separate approvals.

This is the actual successful CLI dry-run, corroborated by independent hosted metadata. Migration file hashes remain unchanged. No unexpected pending migration or destructive SQL was identified in the two reviewed additive files. Backup is migration-error protection on the same Mac, not off-site recovery; preserve newer report writes if recovery is needed. If execution is delayed or baseline changes, refresh the supervised backup before migration.

## Stage1 preconditions — zero additional cost

The active [staged approval sequence](mi-carnet-release-acceptance.md#exact-owner-only-approval-sequence) supersedes previous requirements for always-on/off-site services, mailbox replacement and automated retention before owner-only testing.

- Reuse accepted CI at1e776b8; exact release implementation, closed signup/tracker gates, approved owner test roster and secure origin/key handling. Documentation-only changes do not require a suite rerun.
- Obtain explicit approval for read-only hosted export and supervised local restore first. Use a private encrypted MacBook volume/archive, owner-held key stored separately, no repository/CI/cloud artifacts. Capture existing question_reports and relevant Auth schema/data, roles/grants/RLS, migration history and configuration manifest. Inspect dump coverage; schema-only or public-only exports are insufficient. Inventory any other hosted objects before export rather than assuming scope from an old review.
- Decrypt the actual archive and restore it into a compatible isolated local environment with outbound mail disabled. Compare protected row counts/checksums, constraints, ownership and access; test that the required decryption material works. Keep personal data and checksums private. This validates baseline recovery, not a repeat of full browser/Auth acceptance. Local Docker was restricted previously: a supervised local runner outside that restriction or compatible native PostgreSQL must be available and validated. Do not use production-data uploads to public CI as a workaround. The supervised restore above has passed.
- A same-device encrypted copy is proportionate for migration-error rollback in this owner-only exercise, not disk-loss protection or daily service recovery. Preserve the pre-migration copy through verification; remove private staging/restore copies after use and expire the archive within seven days after successful validation unless an incident requires a documented extension. Obtain a fresh backup before subsequent risky changes. A second existing owner-controlled copy may be used if available; no purchase is required for Stage1.
- Recheck schema/grants/history for drift immediately before hosted writes. Record protected report counts/checksums before/after. Existing production reports can continue arriving: never restore an old whole database in place and discard later reports. Prefer closing tracker flags/app rollback while retaining additive tables; any data recovery needs separate approval and reconciliation of later writes/deletions.
- After restore passes, obtain explicit approval for legacy001 baseline repair and dry-run; obtain approval for the exact two-migration preview before application. Stop on mismatch. Backups and migration approval do not authorize deployment or enrollment.

## Reviewed command sequence

CLI 3.5.0 help was checked: local is default; `--remote=<ref>` selects hosted, and `--skip-vault` prevents incidental Vault changes. Steps1–2 completed using the Session pooler URI instead of the IPv6 project-reference route. Step3 still requires explicit approval; use the same secure pooler/TLS connection without exposing credentials.

1. Compare complete legacy DDL again. Because the existing table matches and history is empty, the chosen baseline action is to mark **only** version `001` applied, preserving all rows. Do not reapply every historical migration or repair the new versions as applied.

   `pnpm dlx supabase@3.5.0 migration repair 001 --status applied --remote=abiogynllijyynitcuqr`

2. Read migration history back. Preview the pending set:

   `pnpm dlx supabase@3.5.0 db push --remote=abiogynllijyynitcuqr --dry-run --skip-vault`

   It must contain exactly `20261204123906_accounts_profiles.sql`, then `20261204130832_private_licence_tracker_v2.sql`. Stop if it proposes 001, seed data, roles, unrelated SQL or any extra migration.

3. After approval of that exact preview, apply using the same pinned CLI and target:

   `pnpm dlx supabase@3.5.0 db push --remote=abiogynllijyynitcuqr --skip-vault`

   Do not add `--include-all`, `--include-seed`, `--include-roles`, or any reset command. Use the operator's secure credential mechanism; never put passwords in shell history/logs. On failure inspect actual committed state before retrying.

## Post-migration checks, still closed

Read back migration history (three expected versions), extension namespace/version, table definitions, indexes, invoker RPCs, trigger guards and explicit grants/policies. Assert DB rollout false. Generate hosted public types privately and compare against the reviewed generated types; investigate any drift. Confirm unchanged question_reports rows/constraints/RLS and anonymous question-report fallback/study behavior.

With explicitly approved synthetic test identities only, exercise owner-versus-other-user RLS, no-profile denial, malformed JSON rejection, stale editing/idempotency and export/deletion. Do not run destructive CI scripts against hosted: those scripts intentionally reject hosted URLs. Deploy only after separate approval, with ACCOUNT_SIGNUP_ENABLED=false and MI_CARNET_ENABLED=false, exact origin and no analytics on private routes.

For controlled enrollment, operator-provision **profiles only for approved verified test users**, recording the roster in a restricted operator record. Public profile INSERT/UPDATE is denied; app initialization requires signupEnabled, which remains false. An Auth account alone cannot access the tracker. Before enabling flags, a private comparison of all active profile IDs against the approved roster must show zero extras. Stop if it does not. This makes the existing active-profile gate the controlled enrollment boundary; it is not permission to open signup or mass-create profiles. Confirm direct Supabase signup remains disabled.

Only after separate explicit tracker-enablement approval set both app and DB tracker gates, then test actual-origin secure cookies, a physical phone, export/delete and two-device editing. Keep public signup disabled throughout.

## Rollback

Close DB tracker flag and app flag; keep signup false. Roll back the app to the prior approved version if needed. Retain the additive tables and user data; do not drop profiles/journeys or delete migration history to make the app rollback look clean. Preserve account export/delete access where supported. Baseline repair records an already-existing table and is not undone by dropping that table.

If database recovery is genuinely required, obtain explicit restore approval, restore into isolation, replay post-backup deletions, invalidate restored sessions/OTPs, verify RLS and report integrity, and only then approve cutover. Never overwrite live data with an older backup without deletion replay and reconciliation. Existing successful local migration/RLS tests are not proof that hosted application/restore operations have happened.
