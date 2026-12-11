> Updated acceptance evidence and rollout gates: [release acceptance](mi-carnet-release-acceptance.md). Earlier local-only blockers below are historical; consult that report for current results.

# Mi carnet — slice 02, revision 2

Local implementation only. No deployment or hosted migrations. Public signup stays disabled. Observatory, contributions, school directory, DGT ingestion and public comparisons are not implemented. Slice 01 identity and consent rules remain intact.

## Design and scope

The smallest isolated change adds a private tracker behind two closed gates, reusing verified account identity, private HTTP responses, session synchronization, origin checks, bounded rate limits and the existing export/deletion lifecycle. Existing questions, scoring, anonymous theory practice and on-device theory progress are unchanged. Risks are cross-account leakage, accidental public caching, double counting and stale-device overwrites; the schema, RLS, atomic mutation and tests address these independently. No new JavaScript dependency.

The v2 documents are product specifications, not authorization to deploy, change hosted settings or implement later slices. Source: `cero-fallos-mi-carnet-plan-v2/{REVISION-2,00-roadmap,02-private-licence-tracker}.md` supplied by the owner.

### Aggregate storage decision

One `licence_journeys` row stores a versioned, strictly validated JSONB document. Stable-ID arrays correspond to the candidate child tables: `periods`, `milestones`, `lessons`, `payments`, `exams`, plus `waits` and `summaries`. Their ownership is inherited from the parent, with profile FK/cascade. DB validation enforces internal links and scope; clients cannot create a child in another owner's journey. This deliberately refines the candidate table layout to make linked edits and reconciliation one atomic transaction. Nothing existed to backfill or rebuild; slice 01's migration is untouched.

Per-entry IDs are stable; retry identity and revision apply to the entire atomic journey mutation. Parent created/updated timestamps record aggregate changes; there is no per-entry audit log. Array membership explicitly distinguishes itemised records from retrospective summaries; each summary carries a dimension and scope. No inferred public observation, date, place, school or individual transaction is generated. Future public aggregation requires its own approved slice and schema design.

`pg_jsonschema` validates the strict structure generated from Zod; PostgreSQL additionally validates dates, chronology, cross-links, unique IDs and mutually exclusive summary/detail scope. The additional DB extension avoids hand-maintaining a second structural schema. The checked-in migration was created with Supabase CLI and populated using:

```sh
node --experimental-strip-types scripts/generate-tracker-schema.mjs supabase/migrations/20261204130832_private_licence_tracker_v2.sql
```

The readable source is `docs/sql/private-tracker-template.sql`. Do not regenerate an already-applied migration: future changes need a new additive migration. `lib/mi-carnet/database.ts` is currently a handwritten typed contract, **not CLI-generated database types**. Generate and reconcile real Supabase types before release.

### Behavior

- One active Permiso B journey per account, historical completed/abandoned journeys retained. Quick setup accepts unknown dates/place; private school labels and school locations belong to explicit periods.
- Date precision is exact, estimated, month or unknown. Month dates never become a fabricated day; exact interval calculations require exact endpoints. Calendar arithmetic uses date-only UTC day differences and today's Spanish calendar date.
- Paid expenses minus refunds, excluding quotes; lesson/exam links do not charge a payment again. Unknown differs from an explicitly recorded zero historical total. Price per 60 minutes uses only a payment's known purchased minutes.
- Retrospective cost and practice summaries have independent scope and precision. Changing from details to summary requires explicit replacement. DB and API reject overlap. Practice count remains usable with unknown duration.
- Expense/practice coverage are independent. Server timestamps reviews and resets affected coverage to partial after ledger changes. Completed status alone never makes partial expenses final.
- Waits separately retain readiness, request, school quote, service link, status and last confirmation. School transfers do not mutate old episodes. Cancelled/active waits never become completed; one actual service cannot complete two waits.
- Record edits/deletes recalculate totals. Linked deletion requires resolving links first. Offline saves fail visibly; no private localStorage fallback. Forms retain unsaved input, warn on exit, and retry with the same mutation ID. Stale revision gives a conflict rather than silently overwriting.

## Access, lifecycle and limits

`MI_CARNET_ENABLED=true` **and** `mi_carnet_rollout.enabled=true` are required. Both default false. The DB gate is included in RLS, protecting direct Data API requests as well as application endpoints. No authenticated user can change it. Normal reads/writes use the verified owner's client. Grants allow SELECT/INSERT/UPDATE only; deletion of individual entries is an atomic document edit. Parent removal occurs through account cascade.

The export helper is the narrow exception to owner-client reads: the existing verified-identity account export uses server-only admin access with an explicit owner filter on every page, so export still works when rollout is paused or deletion is pending. It includes every array and historical journey. A missing slice 02 table preserves slice 01 export. Other DB failures fail the export instead of returning a misleading partial download.

512 KiB maximum document/request; schema bounds each array and numeric/string field. API writes use the existing bounded per-instance limiter (120/10 minutes); this is not a distributed quota. Owner history is read in pages without silent truncation, then rendered as a personal aggregate; exceptionally large histories may require a separate paged dashboard later. No arbitrary free-text notes, receipt uploads, demographics or payment-card fields. User-entered school/place labels are bounded React text, never HTML.

Private routes remain dynamic/noindex/no-store and excluded from PWA caches/analytics. No tracker success events were introduced: those await the existing consent-aware analytics gate. Error logs contain fixed operation messages only.

## Local verification and remaining acceptance

Automated domain/API/lifecycle checks cover unknown/zero/partial totals, packs/refunds, date precision and calendar boundaries, wait links, invalid inputs, closed gates, verified identity, stale revision, rate limits, private responses and export pagination. Existing account and question regressions run with `pnpm test`.

An isolated PostgreSQL 18 instance also exercised SQL syntax, owner/missing/pending/deleted profiles, RLS, direct owner reassignment, one active journey, retry identity, concurrent revisions, coverage reset, domain constraints and cascade. **It used a temporary no-op substitute for unavailable pg_jsonschema, only in the disposable harness. It does not validate JSON Schema enforcement, Supabase Auth or the Data API.** The substitute is not in any migration. `scripts/test-tracker-postgres.mjs` accepts only an explicit disposable `/tmp/mi-carnet-pg-*` socket and is supplemental evidence, not release acceptance.

Real local acceptance script: `scripts/test-tracker-rls.mjs`. It explicitly accepts only localhost, creates synthetic Auth identities, exercises real JSON Schema and direct Data API ownership, then removes test identities and restores the rollout flag. It never loads `.env.local`. Docker is unavailable on this machine, so this script has not run. On a disposable local Supabase stack:

```sh
pnpm dlx supabase start
pnpm dlx supabase db reset --local
# Set ACCOUNT_TEST_URL, ACCOUNT_TEST_PUBLIC_KEY and ACCOUNT_TEST_SERVICE_KEY
# from that local stack only; never commit or paste their values into logs.
node scripts/test-account-rls.mjs
node --experimental-strip-types scripts/test-tracker-rls.mjs
pnpm dlx supabase gen types typescript --local > /tmp/mi-carnet-database.types.ts
```

Review generated types against the application contract. Local Auth config has signup disabled, email confirmation required and 10-minute OTP expiry. Follow the accounts runbook for local email template testing and provisioning test profiles.

Before enabling the tracker, verify both migrations on real Supabase with pg_jsonschema, generated types, security advisors/grants, and these browser scenarios with synthetic users:

1. Phone and laptop: create active por-libre journey, add expense/refund, lessons, failed/passed exams, wait and transfer; refresh the other device. Sign out/in preserves server records.
2. Completed retrospective journey: month-only dates, zero/unknown costs, known count with unknown minutes; summary replacement requires confirmation and never double counts. Review each coverage dimension independently.
3. Concurrent edits return conflict; dropped-response retry does not duplicate records. Offline error retains unsaved form, no local copy. Linked deletes explain the dependency.
4. Account switch, logout, pending deletion and expired session clear private UI; PWA offline/back history never reveals cached tracker records. Export includes all periods/episodes/summaries and historical journeys; deletion cascades them.
5. 320/360/430 px, keyboard and VoiceOver-equivalent checks, errors/empty state. Anonymous `/test`, practice/topic and question report fallback remain intact.

Full authenticated mobile/browser acceptance remains pending. Normal CI must pass. Accounts release prerequisites (operational privacy mailbox, production SMTP, published retention/provider details, direct Auth signup disabled) still apply; see `mi-carnet-accounts.md`. Do not enable public registration to test the tracker.

## Release and rollback

No hosted migration is authorized by this implementation. After review and approval, apply additive migrations in order with both rollout gates closed. Verify RLS/real integration first, then enable only for controlled acceptance. Signup remains separately disabled until its prerequisites pass. Roll back behavior by setting the app flag false **and** DB rollout false; preserve rows and migration. Export/deletion remain operational. Do not drop tables to roll back the UI.

Final local checks: 53 automated tests, lint, typecheck, structural security audit, dependency audit, source secret scan, supplemental PostgreSQL checks and built HTTP regression smoke passed. Webpack production build passed (existing Phaser warnings). Standard Turbopack build remains blocked by local worker-port permissions. Real Supabase and authenticated mobile/browser acceptance remain open as described above.

## Interface (feedback #001–#005)

The signed-in screen follows the approved prototype: guided onboarding for a first journey, then Resumen, Historial and Gastos tabs (`?vista=` keeps the tab in the URL and in browser history), quick actions for Clase, Gasto and Examen, and sheets for every edit. Components live in `components/mi-carnet/` (`Tracker` for state and saving, `screens`, `forms`, `onboarding`, `parts`, `ui`, `icons`); display logic is in `lib/mi-carnet/overview.ts` and `format.ts`. Saving still goes through POST `/api/account/tracker` with the same revision and mutation-ID rules: a lost session, a conflict, rate limiting and network errors each keep the user's input and explain what to do.

The history merges a passed exam with its milestone only when both dates are known and agree (same day, or same month when either is month-precision) and the schools do not differ. Unknown dates alone never merge two records.

Places use the full INE municipality list (8,132 municipalities, 52 provinces, period 2026-07, CC BY 4.0) in `lib/mi-carnet/municipalities.json`, loaded as a separate chunk only when a place field opens. Regenerate with `node scripts/build-ine-municipalities.mjs <path-to-data.js>`. Values typed before this list existed are kept and shown as typed.
