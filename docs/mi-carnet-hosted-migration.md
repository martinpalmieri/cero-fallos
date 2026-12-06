# Hosted migration execution plan — approval required

Target: reviewed Cero Fallos hosted project `abiogynllijyynitcuqr`. No command below has been executed against hosted. No reset, data rewrite, extension installation or migration-history repair is authorized yet.

## Read-only comparison, 2026-12-05

Migration history is empty. Public schema contains only `question_reports`; all eleven columns, defaults, nullability, primary key and reason/status check constraints match `001_create_question_reports.sql`. RLS is enabled and there are no policies. Existing default grants include broad anon/authenticated privileges, but RLS denies their REST row access. Preserve these legacy structures; any separate privilege reduction requires its own reviewed scope. Do not confuse grants with policies or add a public report policy.

No profiles, licence_journeys, mi_carnet_rollout or colliding mc_*/save_licence_journey functions exist. No custom auth.users triggers were found. pg_jsonschema 0.3.3 is available, not installed. Hosted PostgreSQL 17.11 is the previously verified major used by CI. The new migrations are additive and explicitly restrict grants/RLS; the tracker flag is inserted false. Existing question reports are not modified by either new migration.

## Approved rehearsal execution — 2026-12-06

Owner approved read-only backup and isolated local restore only. Existing macOS AES-256 encrypted APFS volume creation/mounting and installed PostgreSQL18.6 startup/shutdown passed a disposable local tool check. Hosted inventory remains PostgreSQL17.11; actual production-data restore has not yet run. This native logical restore rehearsal will not start Supabase Auth or send mail.

Corrected the temporary local intake form: specific safe URI/project/user/host/port/database/password-encoding/passphrase errors; percent decoding exactly once; default5432 accepted; errors persist rather than being overwritten by status polling.18 synthetic parser tests and HTTP rejection checks passed; no database requests were made by those tests. Previously rejected input was not retained, so its exact failing condition cannot be reconstructed. Database authentication/TLS/connection failures are separate from local validation. The restarted loopback-only form awaits secure input; no credentials or passphrases are stored in Git/logs.

No production backup/restore success or migration preview is claimed yet. Existing implementation CI is reused; no full-suite rerun. Hosted history repair, migration application, deployment and tracker enablement remain unauthorized.

## Stage1 preconditions — zero additional cost

The active [staged approval sequence](mi-carnet-release-acceptance.md#exact-owner-only-approval-sequence) supersedes previous requirements for always-on/off-site services, mailbox replacement and automated retention before owner-only testing.

- Reuse accepted CI at1e776b8; exact release implementation, closed signup/tracker gates, approved owner test roster and secure origin/key handling. Documentation-only changes do not require a suite rerun.
- Obtain explicit approval for read-only hosted export and supervised local restore first. Use a private encrypted MacBook volume/archive, owner-held key stored separately, no repository/CI/cloud artifacts. Capture existing question_reports and relevant Auth schema/data, roles/grants/RLS, migration history and configuration manifest. Inspect dump coverage; schema-only or public-only exports are insufficient. Inventory any other hosted objects before export rather than assuming scope from an old review.
- Decrypt the actual archive and restore it into a compatible isolated local environment with outbound mail disabled. Compare protected row counts/checksums, constraints, ownership and access; test that the required decryption material works. Keep personal data and checksums private. This validates baseline recovery, not a repeat of full browser/Auth acceptance. Local Docker was restricted previously: a supervised local runner outside that restriction or compatible native PostgreSQL must be available and validated. Do not use production-data uploads to public CI as a workaround. No successful restore is claimed yet.
- A same-device encrypted copy is proportionate for migration-error rollback in this owner-only exercise, not disk-loss protection or daily service recovery. Preserve the pre-migration copy through verification; remove private staging/restore copies after use and expire the archive within seven days after successful validation unless an incident requires a documented extension. Obtain a fresh backup before subsequent risky changes. A second existing owner-controlled copy may be used if available; no purchase is required for Stage1.
- Recheck schema/grants/history for drift immediately before hosted writes. Record protected report counts/checksums before/after. Existing production reports can continue arriving: never restore an old whole database in place and discard later reports. Prefer closing tracker flags/app rollback while retaining additive tables; any data recovery needs separate approval and reconciliation of later writes/deletions.
- After restore passes, obtain explicit approval for legacy001 baseline repair and dry-run; obtain approval for the exact two-migration preview before application. Stop on mismatch. Backups and migration approval do not authorize deployment or enrollment.

## Reviewed command sequence

CLI 3.5.0 help was checked: local is default; `--remote=<ref>` selects hosted, and `--skip-vault` prevents incidental Vault changes. The commands below are a reviewable plan, not an instruction to run without approval.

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
