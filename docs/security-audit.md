# Security audit — Cero Fallos

Last checked: 2026-12-04. Baseline: `9973fde5c5d8360a6ddae8766e91dcc286e3da98`.
Branch: `codex/security-hardening`. **Not deployed to production.** PR #13 automatically triggered a successful Vercel preview; this does not establish that production is patched.

## 2026-12-11 — private-beta enrollment (feedback #008, PR A)

Checked: invitation/redirect flow, OTP routes, profile provisioning, new table/functions grants and RLS, URL-borne tokens, analytics exposure. Applied AGENTS.md security, production-risk and API checklists and `skills/tdd.md`.

| Finding / priority | Status | Change / evidence | Residual risk / owner action |
| --- | --- | --- | --- |
| P0 invited collaborator cannot activate | FIXED in code | Owner-approved `beta_enrollments` + OTP; atomic `activate_beta_enrollment`; `/acceder/activar`; route and disposable-Postgres tests | Apply migration and deploy with approval |
| P0 exposed invitation session tokens | OPEN (owner action) | Read-only check: two invited identities without profile, three live sessions. Tokens were in a URL fragment | Revoke sessions per [runbook](mi-carnet-private-beta-enrollment.md#resolve-the-current-collaborator-identities) |
| P1 URL-borne sessions | FIXED | Browser client `detectSessionInUrl:false`; `AuthLinkCleanup` drops auth params unused; analytics already strips query/fragment | Set Site URL to `/acceder`; replace Invite template |
| P1 email verification granting access | PASS | Profile requires approval + verified OTP + declarations in the same request; new table/functions denied to anon/authenticated | Keep approvals ≤ 30 days; purge expired rows |



Applied `skills/tdd.md`, AGENTS.md security, production-risk, API/rate-limit, server/client boundary and data-access checklists, plus the Supabase skill. Changes target dependencies, defensive API boundaries, bounded throttling and prevention. Existing public draft/published visibility, scoring, anonymous study, challenge format, UI copy/layout, analytics event shapes and PWA logic are preserved.

Checked: tracked/historical secrets and env files; server-only service-role boundary; source RLS policies and live policy access; input validation and public writes; generic errors without submitted/provider text; dataset loading and cached public lookup; analytics payloads and rendered notes; no new auth/admin/upload/payment capability; no new runtime dependency. Mobile layout code is unchanged; device-level acceptance remains pending.

## Evidence and disposition

| Finding / priority | Status | Change / evidence | Residual risk / owner action |
| --- | --- | --- | --- |
| P0 credential exposure | PASS within recorded coverage | Gitleaks 8.30.1, official binary checksum verified; history, source tree, historical SQLite dump, public PRs/comments and Actions logs: zero findings | Deleted/unreachable remote objects, forks/caches and expired artifacts cannot be certified |
| P0 dependencies | PASS locally; deployment pending | Next 16.2.6 → 16.5.0; React/DOM 19.2.4 → 19.3.1; matching eslint-config-next; compatible security patches in pnpm lock | Deploy after review; recheck advisories and production version |
| P1 report validation | PASS | Reports route and validation helper: public ID lookup, canonical source, bounded note/agent, same-origin path context; mocked storage tests | Service-role remains server-only; no new write credential/infrastructure |
| P1 bounded bodies | PASS | `lib/http/readJsonBody.ts`: 32 KiB actual-byte limit, early Content-Length check, streamed cancellation, JSON media-type gate | Byte limit does not replace platform connection/time limits |
| P1 rate limits | PASS per-instance; distributed BLOCKED | 5 reports / 60 lookups per 10 minutes; namespace isolation, 10,000 total bucket cap, incremental cleanup (32 entries/request), fail-closed overflow, Retry-After | Multi-instance bypass remains possible; see WAF checklist |
| P1 ingress trust | PASS code; topology BLOCKED | Forwarded IP accepted only with server-side VERCEL=1, validated/canonicalized | Verify production/preview/custom-domain topology; other hosts share conservative unknown bucket |
| P1 live Supabase policies | BLOCKED | Source migration enables RLS, creates no public policy. Project metadata reports ACTIVE_HEALTHY; two read-only metadata SQL requests timed out | Confirm live RLS, grants and policies; no project resume or DB writes performed |
| P2 development reports | PASS production build | Development-only guard and lazy dataset import after guard; real HTTP 404 | This page contains browser-local reports, not remote report rows |
| P2 health disclosure | PASS | Minimal `{ok, app}`; README/OpenAPI updated; HTTP 200 | Configuration health must be checked privately |
| P2 secondary surfaces | PASS source/local checks | Existing bounded unsigned challenge tokens and OG; PostHog rewrite unchanged; nosniff/referrer headers added | CSP/framing policy deferred pending compatibility requirements |
| P1 repository protections | PASS settings readback | Secret scanning/push protection/private reporting enabled; no secret alerts returned; Dependabot security updates already enabled | Recheck asynchronous scans; optional non-provider/validity detection not enabled |
| P1 preventive CI | PASS local and hosted | Pinned actions/scanner, read-only permissions, full refs, redacted output, synthetic detector proof, frozen install/audits/lint/tests/typecheck/build/smoke | Required branch checks deferred until first reliable hosted run |

## Credential audit coverage

Full (non-shallow) local repository, all fetched branches and tags. `git fetch --all --tags` succeeded; `git rev-parse --is-shallow-repository` returned false. Gitleaks reported 53 commits with scanned patches (merges need not produce a patch). No real secret values are included in this report.

Initial refs: local `main`, `cursor/remove-legacy-home-components`, `cursor/topic-pages-and-challenges`, `codex/security-hardening`; origin `main`, `cursor/remove-legacy-home-components`, `cursor/topic-pages-and-challenges`, `codex/analyze-button-click-issue-in-chrome-emulator`, `codex/fix-mobile-responsiveness-for-juego-section`; origin HEAD and the accessible local Codex capture ref. No tags were present.

Commands: `gitleaks git --log-opts=--all --redact=100 --max-archive-depth=2 .` and `gitleaks dir --redact=100 --max-archive-depth=2 <clean-source-tree>`. No broad allowlist or suppression was introduced. Directory snapshot includes all question data, scripts and new files; excludes local ignored build/dependency caches.

Historical filenames were reviewed for private env/key/certificate/PDF/dump/archive artifacts. The one historical `.pnpm-store/v11/index.db` blob (`7f9770bd25137067815560f9ef52a33e713f2b53`) is an 8 KiB SQLite database: one `package_index` table, zero rows. Opened offline using SQLite immutable mode and scanned its full SQL dump; zero findings. No accompanying historical WAL was found. Binary/archive detection is bounded, not a proof over all encodings.

Public coverage: 12 accessible PR patches, open/closed issue and PR descriptions, issue/review comments, 11 downloadable Actions log archives (archive depth 2); all scanned with zero findings. No releases or Actions artifacts were present. Secret-scanning alerts were initially inaccessible because scanning was disabled; after enablement the alert list returned empty. Dependabot alerts were readable. Deleted remote refs/objects, expired logs/artifacts and external forks/caches remain outside coverage.

Ignored local `.env.local` was separately scanned: two detections classified as local configuration (service credential) and an intentionally public PostHog project ingestion token. The actual local privileged credential had **zero exact matches across every accessible historical Git blob**. Public project URLs/ingestion tokens are not privileged credentials. No discovered credential was used to test access; no rotation/history rewrite is justified by these results alone. Temporary reports were kept outside Git with restricted directory permissions; the temporary copy of local env was removed.

Synthetic detector proof: an initial sequential example token was ignored by scanner heuristics; replaced with a generated, never-issued high-entropy GitHub-format token outside Git. Scanner exited 1 with the fixture and 0 after removal. CI repeats this proof without printing the token or uploading results.

## Dependency remediation

Node 22.22.3; pnpm 11.22.0. Repository instructions/README already select pnpm. Prior deployed dashboard install settings could not be read; `packageManager`, Node engine, `.nvmrc`, `vercel.json` and CI now explicitly select pnpm/frozen installation, so the competing npm lockfile was removed. No claim is made about which lockfile an earlier deployment used.

Before: full audit 6 critical / 33 high / 32 moderate / 10 low; production audit 5 critical / 19 high / 27 moderate / 10 low. After: full and production audits both **zero advisories**, exit 0. Counts are audit findings, not distinct exploitable vulnerabilities.

Next 16.5.0 and React 19.3.1 stable registry tags and vendor releases were verified. The app uses `ImageResponse`, making the cited next/og advisory relevant to remediation; no exploit was attempted. Other affected paths include PostHog → DOMPurify/telemetry, Supabase → realtime/protobuf, Next → Sharp/PostCSS/Babel and ESLint tooling. Compatible parent/transitive updates resolve these paths. No force audit fix or unrelated major update was used.

A **narrow** pnpm override selects Browserslist 4.29.6 only for vulnerable `<4.28.7` resolutions. Babel's `^4.24.0` range permits it; repeated update/dedupe retained 4.28.2. The patched tarball/version were independently checked. Remove this override when ordinary resolution stays patched; owner review at the next monthly dependency review. ESLint 9 emits an end-of-support warning; current audit is clean, and migration to ESLint 10 is deferred as an unrelated major change.

## Verification

- PASS: initial seven tests and lint. Initial sandbox build failed fetching Google Fonts; network-enabled patched build succeeded.
- PASS: frozen installation, lint, test (22 tests: 16 helper/domain + 6 route tests), typecheck, production build, structural security audit, production dependency audit and full dependency audit.
- PASS: byte/media/JSON limits; raw ID array cap before dedup; unknown/reference-only report rejection; canonical provenance; note rules; safe storage 503/500; no write on rejection; threshold/reset/namespaces/capacity/cleanup/IP handling/Retry-After.
- PASS: production HTTP smoke for homepage, dynamic test/practice/topics/mistakes, SEO landing, robots/sitemap/manifest/offline/service-worker asset, valid challenge and OG, invalid challenge 404, dev reports 404, minimal health, public-only lookup and unavailable report storage. Synthetic service-key marker absent from `.next/static`.
- PASS: desktop browser homepage and quick-practice answer feedback. Browser testing found an internal-hostname mismatch in report page-context validation; a failing route regression test reproduced it and now passes. The fix uses routed Host only for page-context validation (never authentication/outbound requests), and new clients send pathname only. Queries/fragments are discarded.
- PASS: browser fallback recheck at 360 px; full 30-question exam completion at 430 px; saved mistakes loaded and review started. Clean isolated copy without local env/node_modules passed frozen install, lint, 22 tests, typecheck, structural audit and build.
- PASS: development server `/dev/reports` returned 200 with its expected heading; production-build route returned 404.
- PASS: [hosted Security workflow](https://github.com/martinpalmieri/cero-fallos/actions/runs/47330984831) on implementation commit `30e01ea`: full scans and synthetic detector proof, frozen install, both audits, structural audit, lint, 22 tests, typecheck, build and HTTP smoke. CodeQL and automatic Vercel preview build also passed on [PR #13](https://github.com/martinpalmieri/cero-fallos/pull/13).
- BLOCKED / manual acceptance: physical-device coverage beyond the 360/430 px browser checks, offline navigation and actual install prompt on supported devices, analytics receipt in a nonproduction project. Analytics keys are disabled locally to avoid polluting production. Event payload code is unchanged; report notes never enter analytics.

## Owner checklist and distributed limits

- DONE: [GitHub security settings](https://github.com/martinpalmieri/cero-fallos/settings/security_analysis): secret scanning/push protection on, private reporting on, Dependabot security updates on. [Secret alerts](https://github.com/martinpalmieri/cero-fallos/security/secret-scanning) returned none. Weekly version updates for npm/pnpm and Actions are proposed in `.github/dependabot.yml`; no auto-merge.
- PENDING: review [Dependabot alerts](https://github.com/martinpalmieri/cero-fallos/security/dependabot) after merging the patched lock. Configure required `Security / verify` only after successful hosted runs; retain sole-maintainer recovery access.
- BLOCKED: live RLS/grants check in the existing [Supabase project](https://supabase.com/dashboard/project/abiogynllijyynitcuqr/database/tables). Metadata says active; SQL timed out. Verify RLS enabled, no anon/authenticated SELECT/INSERT/UPDATE/DELETE policy, and no unexpectedly permissive grants/definer helpers. Do not resume/recreate/upgrade the project just for this checklist.
- BLOCKED: Vercel plan/allowances and firewall settings were not accessible. In the project's Firewall, check current free allowance and billing before adding rules. Prefer one rule for **POST /api/question-reports**, keyed by client IP, 5 requests/10 minutes with 429 blocking (no CAPTCHA). If a second free rule exists, use **POST /api/questions/by-ids**, 60/10 minutes. Confirm supported window granularity; do not silently substitute stricter limits. Scope rules to all project domains including direct deployment URLs. The bounded in-app limiter is the no-cost fallback and is explicitly not distributed.
- PENDING: owner-approved preview validation of thresholds, reset/Retry-After and direct-URL coverage; no production load tests. Roll back a problematic WAF rule by disabling only that rule while retaining in-app validation/rate limits. Do not buy Redis/WAF features.
- PENDING: review PR, authorize deployment, verify deployed commit/framework version, health/dev 404/study/challenge/SEO routes and analytics/PWA on production. No production deployment was initiated; opening PR #13 automatically triggered the existing Vercel preview integration.

## Secondary review and accepted risks

Source report migration enables RLS without public policies; service-role client and env modules retain `server-only`. Rendered local notes use React text nodes. No report rows were read and no real report was submitted. Public data paths retain `getPublishedQuestions()` or the index built exclusively from it; draft policy and stable IDs are unchanged.

PostHog proxy remains unchanged: the SDK host is configurable, so default direct ingestion alone does not establish unused routes. Added `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`. Production already returns HSTS; it was not duplicated. CSP/framing restrictions need a separate compatibility review rather than risking analytics/PWA/embed behavior.

Challenges remain unsigned and fabricable; no leaderboard/reward exists. Existing token bounds (4,000 chars, 10–30 public IDs, bounded score/duration), invalid-token handling, no private fields, noindex/sitemap exclusion and dynamic rendering remain unchanged. No signing secret or account system was added.

Contributor docs/question bank are retained. Historical public identifiers are not credentials; this audit is not a licensing opinion on every source. No source material was added or copied from commercial banks.

## Maintenance

Review weekly Dependabot PRs without auto-merge. Run frozen install, both audits, lint/tests/typecheck/build and structural audit on each PR. CI scans full fetched history and the tree with pinned Gitleaks, redacts output and uploads no reports. Monthly: verify settings/alerts, scanner/action releases/checksums, rate-limit metrics without persisting raw IPs, and outstanding owner items. For a confirmed exposed credential, privately notify the owner and coordinate revocation first; do not merely delete it or rewrite history automatically.

References: [Next 16.5.0](https://github.com/vercel/next.js/releases/tag/v16.5.0), [React 19.3.1](https://github.com/react/react/releases/tag/v19.3.1), [next/og advisory](https://github.com/vercel/next.js/security/advisories/GHSA-vcvr-r3jv-pc5j), [Vercel request-header trust](https://vercel.com/docs/headers/request-headers), [WAF rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting), [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Dependabot options](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference).

## Resolved advisory IDs

All were absent in the final full and production audit.

- `@babel/core`: `GHSA-4x5r-pxfx-6jf8`
- `@opentelemetry/core`: `GHSA-8988-4f7v-96qf`
- `baseline-browser-mapping`: `GHSA-w5vr-8v7q-w6rv`
- `brace-expansion`: `GHSA-3jxr-9vmj-r5cp`, `GHSA-6j4f-fj2g-mc7p`, `GHSA-mh99-v99m-4gvg`, `GHSA-q2hr-2g5m-vwhr`, `GHSA-qhr7-859c-m2p7`, `GHSA-rgw5-rvv9-x895`
- `browserslist`: `GHSA-73wf-gq98-2v4g`, `GHSA-c83g-rgw3-j3cx`
- `cross-spawn`: `GHSA-ghv9-86vm-4v8m`, `GHSA-m6qr-m48x-3xhh`
- `dompurify`: `GHSA-55q2-fjhq-7xh7`, `GHSA-6688-9rhm-gjv2`, `GHSA-76mc-f452-cxcm`, `GHSA-c2j3-45gr-mqc4`, `GHSA-c6gr-qvv4-5v3f`, `GHSA-cg2g-xh64-v4q7`, `GHSA-cmwh-pvxp-8882`, `GHSA-gvmj-g25r-r7wr`, `GHSA-hpcv-96wg-7vj8`, `GHSA-hrxw-jjj6-2g2j`, `GHSA-mrv2-3pqr-j5jr`, `GHSA-qm7q-q8h9-jg8q`, `GHSA-r47g-fvhr-h676`, `GHSA-rp9w-3fw7-7cwq`, `GHSA-vxr8-fq34-vvx9`, `GHSA-x4vx-rjvf-j5p4`
- `fflate`: `GHSA-px8p-9vwx-vf98`
- `js-yaml`: `GHSA-2883-xcg3-v3hh`, `GHSA-52cp-r559-cp3m`, `GHSA-5p4m-2wfm-xmqj`, `GHSA-h67p-54hq-rp68`
- `minimatch`: `GHSA-c859-jr93-m5j4`, `GHSA-g3hv-75wg-m249`
- `nanoid`: `GHSA-28wg-ghj8-5hjv`, `GHSA-2v37-7h3g-55p8`
- `next`: `GHSA-2464-fhr4-w9xw`, `GHSA-2xp9-vwfh-vxw4`, `GHSA-39w2-rjm5-chcv`, `GHSA-4633-3j49-mh5q`, `GHSA-4c39-4ccg-62r3`, `GHSA-4jqv-mc3x-m676`, `GHSA-673q-mjm6-r5xr`, `GHSA-68g3-v927-f742`, `GHSA-6gpp-xcg3-4w24`, `GHSA-7qx7-33qx-rqx2`, `GHSA-89xv-2m56-2m9x`, `GHSA-955p-x3mx-jcvp`, `GHSA-cjq9-62q9-8jv4`, `GHSA-f3mh-rxg3-f5g2`, `GHSA-f87g-xv8r-7p7x`, `GHSA-m99w-x7hq-7vfj`, `GHSA-mcj8-r9mp-w47p`, `GHSA-p293-qw3h-jr36`, `GHSA-p3m5-59mp-jv5r`, `GHSA-p9j2-gv94-2wf4`, `GHSA-pc58-hwjq-p385`, `GHSA-q8wf-6r8g-63ch`, `GHSA-rhh4-g77r-r9qj`, `GHSA-vc7v-qv4w-wrv8`, `GHSA-vcvr-r3jv-pc5j`
- `postcss`: `GHSA-6g55-p6wh-862q`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-qx2v-qp2m-jg93`, `GHSA-r28c-9q8g-f849`
- `protobufjs`: `GHSA-f38q-mgvj-vph7`, `GHSA-j3f2-48v5-ccww`, `GHSA-wcpc-wj8m-hjx6`
- `sharp`: `GHSA-f88m-g3jw-g9cj`, `GHSA-rgj7-g3m4-5g8c`, `GHSA-wq5f-xc86-pv6w`
- `source-map-js`: `GHSA-68fv-2mgg-jv7q`
- `zod`: `GHSA-mrhx-c7xc-m3w5`

## Mi carnet accounts follow-up — 2026-12-04

Local implementation after `3d998b7`; not deployed. Detailed contracts, evidence, migration sequence, retention proposals and rollback: [accounts runbook](mi-carnet-accounts.md).

Applied `skills/tdd.md`, Supabase skill and AGENTS.md API/rate-limit, production-risk, server/client, analytics and data-access checklists. Checked new credentials boundaries, strict input schemas, origin enforcement, public-write throttles, generic error handling, explicit ownership, missing profiles, immutable audit fields, stale JWT/deletion handling, PWA response caching, client bundle and anonymous study regressions. No changes to question visibility/scoring or report fallback; no personal/free-text analytics, HTML rendering, new question dataset imports or unnecessary storage.

High findings fixed in source: service-worker navigation/RSC caching now excludes accounts and private/no-store responses, old cache version invalidated; SSR refresh cookies preserved with private headers; owner-only profiles with explicit grants and no direct client writes; deletion marks access blocked before provider operations. Privileged initialization/export/delete derive identity from verified Auth, never metadata or submitted UID. Wrong-origin requests fail before Auth/storage. All account analytics suppressed, including PWA event calls.

High release blockers: actual RLS/grant/Auth verification unavailable; no Docker for local replay or Data API adversarial test; SMTP/non-team delivery and direct Supabase signup disablement unverified; incomplete production privacy mailbox/provider/retention review. Keep signup false. The application flag requires Supabase public signup disabled so direct Auth calls cannot bypass it. Unverified accounts created by the controlled admin path need an approved 24-hour cleanup workflow before launch. No production settings modified.

Medium residuals: in-memory limits are per-instance; distributed limits still need verification. Real authenticated multi-tab, account switch, offline/cache upgrade and 360–430 px acceptance are pending. Generic Supabase JWTs outlive logout until token expiry; active-profile RLS additionally blocks pending/deleted accounts. Future tables must reuse active-profile ownership, and export/deletion coverage must expand with each slice. Backup/log retention proposals are not verified settings. No claim of immediate backup deletion.

Low/deferred: account success metrics await a consent-aware analytics gate. Existing Phaser Webpack warnings are unrelated to this slice. Standard Turbopack build blocked by worker port permissions; fallback Webpack production build passes, but normal CI remains required.

Evidence: 40 automated tests, lint, typecheck and structural audit pass. Existing production HTTP regression smoke passes against fallback build; synthetic privileged marker absent in static assets. Gitleaks scanned 55 accessible commits plus current source snapshot with no findings. Full dependency audit and open GitHub security alert checks returned no findings. Hosted table metadata timed out; advisor tool reported hibernation; no automatic infrastructure recovery attempted. Normal build and live integration are explicitly not claimed to pass. No manual key rotation indicated by these checks. Review the announced December 15 Next.js security release before a later public launch.

## Private tracker v2 follow-up — 2026-12-04

Local slice 02; no hosted changes or deployment. Applied repository TDD, Supabase and Postgres skills, plus API/rate-limit, production-risk, server/client, analytics and data-access checklists. Detailed model/limits, evidence and acceptance: [tracker runbook](mi-carnet-tracker.md).

Checked: additive schema and grants, parent ownership/cascade, active-profile RLS, immutable owner, invoker RPC, direct REST rollout gate, strict request and document schemas, bounded input/rate limit, generic errors, cross-device revisions/idempotency, coverage invalidation, no double counting, export across historical journeys, private cache/session boundary and anonymous practice. No changes to question visibility/scoring or report fallback. No private tracker analytics, localStorage, uploads, HTML rendering or new JS dependency.

High fixes in source: DB validation denies mismatched school/payment/service links and summary/detail overlap; atomic updates use row locks and revision checks; DB and app rollout both default closed. Ordinary reads/writes never use service role. Existing lifecycle export explicitly scopes its privileged read to the verified owner on every page and handles the not-yet-migrated installation safely. Auth deletion cascades all embedded records through the profile FK.

High release blockers: real pg_jsonschema + Supabase Auth/Data API migration/RLS tests and generated type reconciliation have not run (Docker unavailable); production authentication/mailbox and original slice 01 prerequisites remain open. Supplemental PostgreSQL tests passed but deliberately stubbed JSON Schema and Auth infrastructure; they are not full Supabase acceptance. No claim that production is ready.

Medium residuals: authenticated phone/laptop, 320px/keyboard/screen-reader, account-switch and PWA/offline acceptance pending; in-memory throttling is per-instance; full owner history rendering may need UI pagination for unusually large accounts. Aggregate documents are bounded to 512 KiB with per-array limits; future public queries require a separately reviewed extraction design. No production recovery, key rotation or settings change was attempted.

Low/deferred: analytics success events await a consent-aware gate. Typed database contract is handwritten pending CLI generation. No observatory or community consent mechanism implemented.

Validation evidence for this slice: 53 tests passed (25 pure/domain + 28 route/lifecycle), `pnpm lint`, `pnpm typecheck`, `pnpm security:audit` and `git diff --check` passed. Full `pnpm audit` returned no known vulnerabilities; Gitleaks scanned the current tracked and untracked source snapshot with no findings. Isolated PostgreSQL checks passed with the limitation above, and the temporary server was stopped. `pnpm build` remains blocked by local Turbopack worker-port EPERM; `pnpm exec next build --webpack` passed with pre-existing Phaser warnings. Production HTTP smoke passed for public study/content routes, question visibility/report fallback, private no-store headers and closed tracker API. Normal CI and authenticated browser acceptance remain required.

## Release acceptance follow-up — 2026-12-05

Applied TDD, Supabase and repository API/server-boundary/production-risk checklists. The [release acceptance report](mi-carnet-release-acceptance.md) supersedes earlier local-environment blockers: real isolated Supabase migrations, pg_jsonschema 0.3.3, Auth/Data API account/tracker RLS scripts, generated types and standard Turbopack build passed in GitHub Actions run 47345513679. Its browser stage failed and is not accepted as a pass. No hosted mutations or deployments occurred; Vercel deployments are disabled only for the acceptance branch.

Fixed the invalid exact OTP-label locator; split browser acceptance into independent synthetic-account scenarios and bounded operations. Cleanup can no longer replace the original test exception. Safe reporter artifacts allow only fixed step/scenario names, timings/status and source locations; no auth/session traces or raw errors. Reconciled the application database client with real CLI-generated types, including nullable generated status and actual relationships; runtime Zod still validates JSONB. CI now detects type drift. Full dependency audit is clean. Remaining production SMTP/privacy/provider controls require separate release approval and evidence; Mailpit cannot establish production delivery.

Read-only hosted catalog review found PostgreSQL 17.11, pg_jsonschema 0.3.3 available but not installed, no new-table/function collisions, and the expected legacy reports table with RLS and no public policies. Empty hosted migration history needs explicit baseline handling, not an automatic repair. Future public contribution/statistics models must be structured and separate from private journeys; no direct private-journey public aggregation is authorized.


## Final slices 01–02 automated acceptance — 2026-12-05

The full acceptance run [47524428334](https://github.com/martinpalmieri/cero-fallos/actions/runs/47524428334) and normal security run [47524558158](https://github.com/martinpalmieri/cero-fallos/actions/runs/47524558158) passed at `952527ce9ee610d869405d05124606b10de6aca0`. This supersedes historical database/type/build/browser blockers above: real Supabase migrations and pg_jsonschema, Auth/RLS, type drift comparison, 53 tests, standard Turbopack, all 12 authenticated desktop/mobile scenarios and public HTTP regression checks passed. Secret scans and dependency audits passed; downloaded safe artifacts were separately scanned with no findings.

The WebKit harness now uses isolated HTTPS because production Secure cookies must remain secure. A sign-in hydration race was corrected by disabling the fieldset until React attaches handlers; tests assert retained declarations/email and actual authenticated access. This affects only pre-hydration form interactivity, not auth validation, signup permissions, question visibility/scoring, analytics or environment handling. No arbitrary sleeps, increased global timeout, mocked authentication or weakened assertions were used. Tests retain real provider cooldowns and cleanup cannot mask the primary failure.

No new high/medium security finding remains from these acceptance failures. Existing release prerequisites remain: production SMTP/privacy mailbox, retention/provider/cleanup decisions, distributed abuse protection, physical-device/accessibility and actual-origin validation, approved migration baseline/backup and explicit rollout approvals. No hosted migrations, deployment or registration/tracker enablement occurred. See the [release report and rollback procedure](mi-carnet-release-acceptance.md) for precise evidence and limits.


## Hosted OTP and operational controls follow-up — 2026-12-05

**High: hosted direct public signup is enabled.** Read-only Auth settings returned `disable_signup: false`; application registration remains closed. Requested operator disablement and independent readback. No signup probe was sent and no hosted account was created. This finding supersedes any earlier implication that both hosted and app signup gates were confirmed closed.

Eight-digit UI inputs were already supported; CI now exercises eight-digit Mailpit OTPs for real sign-in and deletion. Added a loopback-only manual hosted Auth probe because the email connector withholds codes. SMTP inbox receipt and SPF/DKIM/DMARC were confirmed from message metadata; hosted authentication, actual expiry and throttle proof remain separate checks.

Prepared scoped retention batches and real local Supabase tests. Cleanup is operator-only, row-locked, bounded and not scheduled/applied to hosted data. Newly app-created identities receive a server-owned source marker; user metadata cannot trigger deletion. Supabase confirms Free plan; included managed backups cannot be assumed. No new runtime dependency, public endpoint, schema migration, deployment or platform setting change. Applied TDD/Supabase/security and production-risk checks; question visibility/scoring, analytics and anonymous study are unaffected. See [operational controls](mi-carnet-operations.md) for precise policy, provider evidence and unresolved activation requirements.


Hosted readback after owner correction: `disable_signup: true`, anonymous signup false and autoconfirm false. The earlier public-signup finding is resolved by settings readback, not merely by the app flag. Hosted eight-digit authentication succeeded with `getUser` confirmation and successful local-scope test-session signout; immediate resend returned 429. Expiration remains a separate unused-code test. Provider-aware privacy notice revision 2026-12-05 distinguishes documented Free/Hobby retention (24 hours / 1 hour / 30 days), billing confirmation, forwarding retention and unactivated backups/cleanup; no unenforceable blanket seven-day promise. Backup/recovery proposal uses existing owner-controlled storage only and requires a restore/deletion-replay drill before activation. No paid plan or provider was introduced.


## Reconciled release acceptance — 2026-12-05

Merged latest main without losing Actions upgrades, Analytics2, guide/calculator or SEO. Applied repository TDD/Supabase and API, rate-limit, server/client, production-risk and privacy checklists. Acceptance47553189912 and Security47553189204 passed on227f644: 69 tests, real migrations/pg_jsonschema/RLS/retention/types, standard build, all12 authenticated browser scenarios and public smoke. No new runtime dependency or app behavior introduced by the operational documentation/probe correction.

High rollout gates remain operational: saved OTP600/resend60/quota readback, recovery proof, hosted migration authorization/verification, privacy processing/receipt and approved enrollment. Direct hosted signup independently remains disabled. The claimed expiration result follows a recorded successful redemption of that probe issuance; it is not independent proof of600s expiry. Probe now disallows further verification after success until a fresh issuance. No OTP/session values are logged.

Distributed edge throttling is now independently observed (request61 and both hostnames429; anonymous study200; spoofed forwarding values ineffective). Exact saved600s/header-logging/environment settings remain owner-confirmed. Direct Supabase and distributed email quota exhaustion remain outside this WAF rule. No duplication or settings change was made. Hosted legacy grants/history reviewed read-only; no private rows read, no migration applied. New runbook requires approved legacy001 baseline repair only after DDL/backup verification, preserves reports, and limits enrollment through approved active profiles. No deployment, main merge, paid upgrade or tracker/public-registration enablement occurred.

Security47553820614 stopped on one generic-api-key false positive: the literal documentation boolean `disable_signup=true` after “Auth readback”. No credential was present. Reworded the current text and added only its exact historical commit/path/rule/line fingerprint to `.gitleaksignore`; no detector, rule or path was disabled. Local all-ref history and tracked-source snapshot scans pass. The normal workflow retains its synthetic secret-detection proof.

Owner dashboard readback resolves the OTP discrepancy: saved3600s, not600s; correction awaits confirmation. Supplied mailbox receipt passes delivery acceptance; billing tiers and finite Auth quotas are now owner-verified.30emails/hour still permits exhaustion of Resend Free100/day, so broader quota protection remains a public-registration gate. Updated draft privacy copy to remove obsolete billing-verification caveat; export/log inventory and processor terms remain pending. No runtime gate changed.

Final tested implementation1e776b8: Acceptance47554345570 and Security47554345389 PASS, all69 tests/all12 browser scenarios and real database/type/build checks. Safe artifacts scanned clean and generated types compared locally. Subsequent changes only record evidence and owner-requested infrastructure options. Confirmed operational gaps: no always-on backup destination/runner or verified restore; consumer Gmail lacks DPA and ImprovMX Free coverage unconfirmed. No service provisioned. OTP600s still awaits owner save confirmation before a fresh expiry test.


## Staged zero-cost release policy — 2026-12-05

Documentation-only change applying the Supabase skill and repository production-risk, privacy, API/rate-limit and server/client checklists. No runtime, schema, auth settings, dependency or workflow changes; accepted CI at1e776b8 is reused without rerun. Owner confirms saved600s OTP expiry/eight digits; exact timing is not independently retested and is not an owner-only blocker.

Stage1 is limited to existing approved owner identities and synthetic journey data, signup closed. Supervised encrypted pre-migration backup and actual isolated restore protect existing production reports/Auth before any hosted write; paid/always-on infrastructure, mailbox migration, automation and a new expiry investigation are not required. Same-device disk-loss risk and lack of daily recovery guarantee are explicit. Real-user Stage2 (maximum five) retains processor coverage, accurate privacy notice, proportionate manual backup/deletion-replay and quota oversight requirements. Stage3/public signup remains a separate decision. EUR0 budget excludes the older paid proposals; no purchases, migrations, deployment or tracker enablement occurred.


### 2026-12-06 — owner-only encrypted recovery rehearsal

Applied Supabase and repository security/production checklists to temporary local recovery tooling. Strict verify-full TLS with supplied CA; hosted sessions read-only; credentials never persisted; data/logs confined to encrypted image outside Git. Fixed leaked diagnostic handle preventing unmount.18 safe parser tests reused/passed. Real28-table Auth/public restore, protected checksums, ownership/ACL/constraint/function comparisons and baseline RLS passed; local database removed and volume detached. No product/API/env/migration changes or new dependencies. No new high/medium findings from this narrow check. Limit: native18.6 logical restore of hosted17.11, not managed Auth-runtime restoration. Hosted repair/application/deployment/enablement still require separate approval; full CI not rerun for operational/documentation-only work.


### 2026-12-06 — approved baseline reconciliation and preview

Exact ten-column legacy schema/constraints/RLS matched001 before repair. Owner-approved pinned CLI repair recorded only001; Session pooler used verify-full TLS and ephemeral password environment. Dry-run with skip-vault exited0, exactly two expected additive migrations. Independent readback confirmed only001 history, onlyquestion_reports public table, unchanged reports RLS/zero policies, and pg_jsonschema absent. No pending application, data rewrite, deployment or enablement; no unexpected destructive operation. Existing implementation/security CI reused; documentation-only update. Next manual action: explicit approval to apply the two reviewed migrations, separate from deployment/enablement.


### 2026-12-06 — approved hosted migrations and independent post-checks

Applied only the two owner-approved, hash-checked migrations after exact dry-run, using strict TLS and ephemeral credentials. Supabase and repository production/security checklist applied: expected schema/generated type semantics, five RLS policies, restrictive grants,13 constraints, indexes, invoker/search_path function protections and guard trigger verified. Read-only role/validator checks passed. Report counts/checksums match encrypted verified backup; no report content exposed. Direct signup disabled, database rolloutfalse, no accounts enrolled. Live anonymous routes200, tracker/account UI404 (not deployed). Local helper failed parsing boolean after successful application; no retry or destructive recovery, independent checks completed. No new high/medium finding; Vercel env flag values must be explicitly checked/set during separately approved closed deployment. Existing implementation/security CI reused; no code change or full rerun.


### 2026-12-06 — owner navigation correction

Applied TDD, Supabase auth checklist and production risk checklist. Verified identity remains distinct from active profile; anonymous/unconfirmed identities and pending-deletion profiles cannot reach tracker data. Export/deletion remain independently authorized by existing handlers. No RLS, grants, APIs, environment handling, analytics, question visibility or SEO behavior changed. Private/no-store response regression passed. Shared cursor CSS changes no click/keyboard behavior. No new dependencies or secrets. No new high/medium findings; production smoke and tracker enablement approval remain outstanding.


## Analytics instrumentation v2 (Feedback #007) — 2026-12-10

Applied AGENTS.md analytics rules, security review and production-risk checklists, `skills/tdd.md` (privacy/lifecycle tests first, then browser acceptance). Detail: [analytics.md](analytics.md), [dashboard spec](analytics-dashboard.md), [Mi Carnet proposal](analytics-mi-carnet-proposal.md).

Checked: every analytics call site; posthog-js 1.457.1 init options and `before_send`; Vercel Web Analytics `beforeSend`; URL, referrer, campaign and SDK property handling; private routes (`/acceder`, `/cuenta`, `/mi-carnet`, `/api/account`); challenge tokens; environment/hostname gating; GPC/DNT; client bundle (only `NEXT_PUBLIC_*` used); no new dependency, API route, schema, auth, RLS or rollout change. Read-only PostHog inspection of project settings, events and dashboards.

High (fixed in source, not yet deployed):
- `$web_vitals` reached production from `/acceder` and `/mi-carnet` (5 events, 2026-12-06/07) because project-level remote opt-ins enable web vitals/performance; the privacy notice excludes private routes. Fixed: performance, exceptions, heatmaps, dead clicks, surveys, flags and remote dependency loading disabled locally; `before_send` drops every unregistered event and anything sent while on a private route.
- Raw challenge tokens in `$current_url`/`$pathname` (≈21 historical events) and in Vercel page views. Fixed: `/reto/:id` everywhere; correlation via a truncated SHA-256 `referral_id`.

Medium (fixed): query strings and fragments in URLs (46 `$pageview`, 127 `practice_answered`…), page titles, `$prev_pageview_*`, GeoIP city/postcode/coordinates, search keyword (`$session_entry_ph_keyword`, found by the new browser suite), free-text `utm_term`/`utm_content`, raw click ids. Fixed by an SDK property allowlist, origin-only external referrers, bounded campaign values, click-id presence only, `$geoip_disable`. Preview builds could send to the production project; now only production builds on `www.cerofallos.es` send. Runtime allowlist validation of every custom property (types, enums, bounds); invalid payloads dropped without logging values.

Low / deferred (owner decisions, nothing changed live):
- PostHog project opt-ins for session recording, web vitals/performance, console logs and heatmaps remain enabled in project settings; neutralised client-side, recommended to turn off.
- No consent banner; anonymous device id persisted in localStorage+cookie as before.
- Historical events containing tokens, query strings, titles and GeoIP remain in PostHog; deletion is an owner decision.
- `referral_id` is pseudonymous (derivable from the link).
- If `NEXT_PUBLIC_POSTHOG_HOST` is ever switched to the same-origin `/ingest` proxy, browsers send the full page URL as `Referer` on beacon/XHR requests; needs its own review.

Verification (local, synthetic data only): `pnpm lint`, `pnpm typecheck`, `pnpm test` (101/101), `pnpm build`, `pnpm security:audit`, `node scripts/security-smoke.mjs`, `pnpm test:analytics:e2e` (15/15; real SDK in a production build, transport intercepted at a non-routable host). Existing Mi Carnet browser suite needs a disposable local Supabase and was not run here. No push to `main`, no deployment, no PostHog/Vercel setting or dashboard change, no production traffic.

Manual actions required: none for keys (no secret involved; PostHog ingestion token is public by design). Before deployment: confirm production builds with `VERCEL_ENV=production`, otherwise capture is off (fails closed).

### 2026-12-10 — review follow-ups on PR #22

These changes respond to the owner's review. The production-risk, analytics and privacy checklists and `skills/tdd.md` were applied.

**Changes**
- Default-off production collection gate. PostHog and Vercel Web Analytics stay off unless the build has `ANALYTICS_PRODUCTION_COLLECTION=approved`, which is pending approval of a consent policy ([proposal](analytics-consent-proposal.md)). GPC/DNT remain an additional off switch, not consent.
- Vercel Web Analytics now uses the same environment, host, approval and privacy-signal rules as PostHog.
- Stricter path and campaign sanitisation. Unknown segments become `:redacted`, campaign values must be short labels, and `utm_medium` must be a known medium. A test checks that every real route is unchanged.
- The browser suite now uses the production SDK configuration (batching, bot filter) against a local collector. It covers delayed delivery, unload beacons and public/private transitions. CI job `analytics-e2e` was added with no secrets. It runs full Chromium (new headless), because the headless-shell build reports a `HeadlessChrome` brand that PostHog's production bot filter drops.
- The local collector clamps its test-only response delay to 10 s (CodeQL resource-exhaustion alert).

**Read-only historical assessment** ([details](analytics-historical-data.md))
- 5 private-route events.
- 21 raw challenge URLs.
- GeoIP city, postcode or coordinates on almost every event (87,361 of 87,364).
- 40,808 events with ad click ids.
- 0 search terms and 0 recordings.

Nothing was deleted. The remediation options above need the owner's decision.

**Mi Carnet regression (disposable local Supabase via Docker, no hosted access)**
- Migrations replayed; pg_jsonschema 0.3.3 is present.
- Account RLS, retention and tracker RLS scripts: PASS.
- Generated types: identical.
- Browser suite: desktop-chromium 4/4 and mobile-320 4/4.
- mobile-430-webkit was not run locally because WebKit isn't installed in this environment. It is covered by the GitHub "Mi carnet acceptance" workflow, which passed on this branch (run 48559054797 at `593e89d`: 12/12 scenarios across desktop-chromium, mobile-320 and mobile-430-webkit).

No production setting, data, deployment or merge changed.

### 2026-12-10: final verification of PR #22

- **CI root cause.** The first `analytics-e2e` run failed 18/19 because Playwright's default headless shell reports a `HeadlessChrome` client-hint brand, and posthog-js's production bot filter dropped every event. Fixed by running full Chromium (`acf14e5`), with no change to SDK settings, tests, assertions or retries (0). Details: [analytics.md §13](analytics.md).
- **Owner-performed PostHog changes (2026-12-10).** Session recording, console logs, web vitals, heatmaps, autocapture and GeoIP transformation are off; "Discard client IP data" stays on. This branch made no live change.
- **`capture_performance: false` verified in a browser.** A new e2e test serves an opted-in remote config; the client fetches no config, loads no extension script and sends no such event. Mutation checks showed that the explicit `false` alone prevents loading web vitals when the server opts in.

### 2026-12-10: analytics consent (Option A)

**Checked areas:** analytics payloads and storage, env handling (master gate unchanged), client bundle (one small client component), privacy notice. No API route, Supabase schema, RLS, auth, rollout flag or dependency change.

**What changed:** opt-in consent banner and footer "Preferencias de analítica"; PostHog and Vercel Web Analytics both require the master gate **and** a valid consent; GPC/DNT override consent; no capture, queue, SDK init or analytics storage before consent; withdrawal stops both providers, discards unsent PostHog batches and removes analytics storage (including identifiers from earlier site versions); private routes never load analytics. Details and the release checklist: [analytics-consent.md](analytics-consent.md).

**Findings:**
- Medium (fixed): before this change, a production build with the gate approved would store a PostHog identifier without consent.
- Medium (fixed): the PWA "launched" de-duplication flag was written to `sessionStorage` for analytics without consent.
- Low (accepted, monitored): discarding unsent PostHog events relies on two unmangled SDK internals; covered by browser test 7, re-run on SDK upgrades.
- Low (deferred, owner): legal review items in [analytics-consent.md](analytics-consent.md) §8.

Review follow-up (same day):
- Medium (fixed): an exam started before consent sent its full answer map and aggregates on completion after acceptance. Attempt-level events now require the attempt to start and finish within one uninterrupted consent period, across all study modes and challenges.
- Medium (fixed): consent expiring on an open page only took effect at the next event; a timer now stops collection and discards the pending batch at the expiry moment.
- Medium (fixed): a withdrawal that could not be saved left the stored acceptance in place for the next visit. The decision now applies in the page at once, then the stored record is removed, then an essential refusal cookie is set as a last resort.
- Verification: browser tests 3b, 6b and 9b, unit tests in `tests/analytics-lifecycle.test.mjs`; each safeguard was removed once and its test failed.

**Manual actions:** none required for safety; collection remains off until the owner sets `ANALYTICS_PRODUCTION_COLLECTION=approved`.

## Foreign licence guides Wave 2 — 2026-12-11

**Checked areas:** analytics payloads (two new tool ids, one new event), client bundle (two small client tools and a CTA link), static Open Graph image route, vendored font assets, outbound links. No API route, Supabase, auth, env handling, rollout flag, dependency or production analytics gate change.

**What changed:** `TOOL_IDS` gains `exchange_document_checklist` and `exchange_cost_calculator`; new `foreign_guide_official_link_clicked` with three enum properties (`guide_id`, `locale`, `source_id`), all validated by the registry allowlist at runtime. Tools keep state in memory only: no storage, upload, network call or personal field. Amounts, checkbox labels, counts and URLs are never sent. Official links are plain `<a>` elements with unchanged URLs; no iframe and no data passed in links. `/og/foreign-licence/[locale]/[guide]` is prerendered (`force-static`, `dynamicParams = false`), takes no user input and returns 404 for anything else.

**Findings:**
- Low (accepted): Open Graph fonts (Inter, IBM Plex Sans Arabic, OFL) are committed as binary assets in `lib/og/fonts` (about 380 KB, server-side only, not shipped to browsers). Copyright notices and the full SIL OFL 1.1 text are in `lib/og/fonts/OFL.txt`; provenance in that folder's README.
- Low (fixed after owner review): the privacy notice did not mention use of the guide tools or clicks on official links. `/privacidad#analitica` now names both and states that entered amounts and checklist choices are not sent; `CONSENT_POLICY_VERSION` unchanged (see [analytics-consent.md](analytics-consent.md)).

**Verification:** `tests/foreign-licences-wave2.test.mjs` (allowlists drop injected properties, payload contents), browser tests in `e2e/analytics/foreign-guides.spec.ts` (consent accepted, none, withdrawn, GPC, DNT, no retroactive events, one start/completion per attempt, no amounts or URLs in payloads), `pnpm security:audit`.

**Manual actions:** none.


## Session revalidation without reloads and Mi cuenta (Feedback #008, P1) — 2026-12-11

Checked: `SessionSync`, `/cuenta`, `/mi-carnet`, `POST /api/account/logout`, router cache after sign-out, cross-tab broadcast, analytics on private routes.

- Fixed (UX, no security loss): tab return, history restore and `online` now revalidate with `router.refresh()` (server `getUser()` per request, `Cache-Control: private, no-store` unchanged) instead of `location.reload()`. Revocation from another device is still detected on return (browser test). Unsaved input is never revalidated away.
- Kept as full navigations on purpose: sign-out (this tab, other tabs via broadcast, Supabase `SIGNED_OUT`), sign-in in another tab (possible account switch), 401 on save, 409 "Cargar versión guardada". These purge the in-memory router cache of private pages.
- Broadcast messages carry only `{ type, from }` with a random per-tab id; no account identifier. Own-tab messages are ignored (a tab used to reload itself after its own logout or deletion).
- The history-cache privacy mask is released only after the restore check. A refresh triggered by an ordinary tab return or by discarding a draft cannot unmask a cached page.
- Logout accepts an optional strict `scope` enum (`local` | `global`); missing scope keeps the old global behaviour; unknown keys or values answer 400. Same origin check and rate limit.
- Tracker is keyed by account id in the private RSC payload; nothing new reaches analytics (private routes stay excluded).
- Low residual: between a revocation and the next tab return, an open page keeps showing what it already showed (as before). No shared caching added; no `staleTimes` change.

## 11 December 2026 · Question dataset workflow

The TDD and architecture audit skills guided the CLI-only changes. The structural audit compares approved source batches with the combined seed and checks stable question IDs, option IDs, answer keys and reference status. The runtime loader and question data were preserved.

- **High — deferred for owner approval.** The current public loader serves `draft` and `published` records in the runtime seed. The approved-batch directory therefore serves as a release boundary. Drafting uses the existing ignored private directory. The discovery and rebuild regression test verifies that candidates kept there are skipped. The exact combined seed check catches a runtime record that has no matching source batch. Human approval is required to promote candidates into that directory. The existing public editorial findings are tracked by ID in the [coverage report](question-coverage-report.md).
- **Medium — fixed.** Structural QA now catches content drift under matching question IDs, including altered answer keys, as well as duplicate question or option IDs and mismatched reference records. Malformed batches fail visibly. The rebuild checks source data before an atomic replacement.
- **Production checklist.** The tracked-env and direct server/client boundary audit passed. The CLI uses data JSON and existing schemas, and introduces no service-role usage, env handling, new dependency or application-side dataset loading. The diff adds no API handlers, writes, report text, analytics events, user-controlled HTML, client code, mobile UI or route/SEO changes. Existing endpoint validation, rate limiting, RLS, error handling and service-role fallback are outside the changed paths. The combined data files have no diff.
- **Manual release action.** The owner reviews the identified public content corrections and explicitly approves any question-bank promotion or visibility change before release. No deploy or key rotation was required for this work.

### Remediation PR

The TDD and production-risk checklists were applied to the question-selection, feedback and progress paths. The original options and correct-answer IDs remain the basis for scoring, reporting and recorded progress. The seeded challenge uses the existing ordered public question IDs and the same token format. The server sends only the selected questions for each attempt. Reference records stay outside the public question surfaces. The PR adds no endpoint, dependency, database operation, credential, analytics property or free-text payload. Topic and mini-test rendering remain dynamic and static respectively. The earlier workflow section documents the pre-remediation audit. The [remediation register](question-bank-remediation.md) records the approved correction scope and official sources.

### Wave B integration

The production-risk review covered batch discovery, public eligibility, canonical IDs, source metadata and the combined data boundary. The owner approved all 84 additions for runtime. All 647 other existing exam records were compared against main field by field. The 25 reference records, game bank and runtime loader were preserved. The change adds no code, API write, credentials, database operation, analytics fields or dependencies. The private candidate manifest stays outside Git and the runtime dataset.

### Wave C integration

Applied the repository TDD and production-risk checks to the existing dataset tooling and public loader. The 68 approved records match staging in all fields. One existing answer explanation and source were corrected with the same question ID and key B. The validator and public loader return 800 unique eligible items. Reference and game data were preserved. The change touches no application code, client data-loading path, API write, credentials, database operation, analytics fields or dependencies. The review package stays in the ignored private directory outside the release worktree.

## Retention Sprint 01 — returning homepage

Applied the repository's `skills/tdd.md` and the AGENTS.md production-risk, server/client, data-access, and analytics checklists. The homepage remains static and the same server-side public ID/topic projection supplies the progress card. Current public eligibility excludes reference-only IDs. Local study history, raw answers, progress counts and account data stay on the device. The home bootstrap reads only the existing study key, marks its own script element and handles parsing and storage failures. Its source is static and never interpolates a storage value into HTML or JavaScript. No CSP directives are added or relaxed. A blocked or disabled script leaves the home content visible, and the marker expires if hydration does not finish. The fallback keeps the acquisition hero first when hydration completes late.

The new event accepts only common v2 fields and existing sanitised SDK metadata. It enters the existing registry, consent, GPC/DNT and production collection pipeline at exposure, with no replay on acceptance. Existing study and recommendation event contracts are retained. The change adds no privileged client imports, env values, new dependencies, APIs, public writes, logs, SQL migrations or RLS paths. Existing request validation, rate limits and error handling stay outside the homepage changes.

Risk addressed is unexpected first-paint movement or an inaccessible CTA when local history is available. The card and hero are reordered together in the DOM, so keyboard and reading order follow the visible layout. Production traffic will populate the returning-session metric only after deployment. No credentials, policy changes or key rotation are required by this change.
