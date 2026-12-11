# Analytics consent (Option A, implemented)

Status: merged (PRs #22 and #23) and **live in production since 2026-12-10 20:28 UTC** (§10). This describes what the code does. It is **not legal advice, not a legal approval and not a claim of compliance**; the open review items are listed in §8. Production collection still needs the owner's master gate (§2).

Related: [analytics.md](analytics.md), [proposal](analytics-consent-proposal.md), [security audit](security-audit.md), public notice: `/privacidad#analitica` (`app/privacidad/page.tsx`).

## 1. What the visitor sees

- **Banner** (`components/analytics/AnalyticsConsent.tsx`), in Spanish, sticky at the bottom of the viewport, not modal. It never takes focus and never blocks the page; all study features work without answering it.
  - Title "Tu privacidad importa". Text (owner's copy, 2026-12-10): "Usamos cookies propias y de terceros y tecnologías similares para entender cómo se utiliza Cero Fallos y mejorar la experiencia de estudio. Puedes rechazar la analítica sin perder ninguna funcionalidad y cambiar tus preferencias en cualquier momento desde el pie de página." Link "Privacidad y cookies" → `/privacidad#analitica`, which names the tools (PostHog, Vercel Web Analytics), the pseudonymous identifier, retention and withdrawal.
  - Buttons "Aceptar analítica" and "Rechazar analítica": same component, same style and size (the site's secondary outline button), same order on every screen. No pre-selected option, no "accept by scrolling", no close-to-accept.
  - Shown automatically only when this build could collect (§2), no valid choice exists, no GPC/DNT signal is present, and the page is not a private route.
- **Footer control** "Preferencias de analítica" (`components/AppFooter.tsx`) on every page that has the footer (all except the full-screen `/jugar`). It opens the same panel, focused on its heading, with the current state ("Aceptaste/Rechazaste la analítica el …", "Todavía no has elegido", or the GPC/DNT notice) and both buttons. Focus returns to the footer control when it closes. A "Privacidad y cookies" footer link was added next to it.
- **Copy review.** On 2026-12-10 the owner replaced the banner text with the copy above: the tool names and the word "seudónima" moved out of the banner and stay in the linked notice, and the separate "you can change it later" hint was removed because the new text says it. `CONSENT_POLICY_VERSION` was not bumped: what is collected, by whom and for how long is unchanged. Claims that would be untrue are still avoided: the site does not say analytics is anonymous, does not promise deletion of already-sent data, and does not say anything is legally approved.

## 2. Rules (all must hold to collect)

`decideCapture` (PostHog) and `decideWebAnalytics` (Vercel) in `lib/analytics/env.ts`:

1. Master gate: production builds need `ANALYTICS_PRODUCTION_COLLECTION=approved` (unchanged from PR #22). Previews and development never collect.
2. Production hostname `www.cerofallos.es` (test builds: loopback only, never a PostHog cloud host).
3. No GPC / DNT signal, checked on every decision, **independently of and overriding** a stored acceptance.
4. A valid consent record with decision `granted`.
5. Not a private route (`/acceder`, `/cuenta`, `/mi-carnet`, `/api/account`), even after acceptance. The Vercel component is not rendered there at all.

Unit tests: `tests/analytics-privacy.test.mjs`, `tests/analytics-gate.test.mjs` (closed gate + valid acceptance = nothing), `tests/analytics-lifecycle.test.mjs`.

## 3. Consent record

`lib/analytics/consent.ts`, one `localStorage` entry, written only when the visitor clicks a button:

| Key | Value | Purpose |
| --- | --- | --- |
| `cero-fallos:analytics-consent` | `{"decision":"granted"\|"denied","policyVersion":"2026-12-10","decidedAt":"<ISO time>"}` | Remember the choice and prove when and for which notice it was given |

- **Fails closed.** Missing, malformed, unknown decision, other `policyVersion`, older than 12 months (`CONSENT_MAX_AGE_MS`), or dated more than 5 minutes in the future → treated as "no decision": nothing is collected and the banner shows again.
- **Expiry.** 12 months for both accept and reject, inside the AEPD guide's 24-month good-practice maximum. Checked on every event. While a page is open, a timer fires at the expiry moment and announces the change, so collection stops exactly then: the provider runs the withdrawal path (unsent batch discarded, analytics storage removed, Vercel reports dropped) and the banner shows again, without waiting for the next event or navigation. Events captured while consent was still valid but not yet sent are discarded too (fail closed).
- **Saving can fail** (storage full, blocked or throwing). The decision made on the page always takes effect in that page at once. For a rejection or withdrawal that cannot be written, the stored record is removed instead; if that fails too, an essential refusal cookie `cero-fallos-analytics-denied=1` (12 months, `SameSite=Lax`, `Secure` on https) is set and wins over any stored acceptance on later visits. A later acceptance that is saved clears it. Analytics storage is removed in every case.
- **Policy changes.** Bump `CONSENT_POLICY_VERSION` (and the date in `/privacidad`) when the analytics notice changes materially; every earlier choice lapses.
- **Tabs.** Changes are announced in the same tab (custom event) and reach other tabs through the browser's `storage` event; `PostHogProvider` and the Vercel component react immediately.

### Attempt-level analytics and consent periods

Complete attempt data (exam, challenge, topic or mistakes practice, trailer calculator, first-car quiz, driving game) is collected only for attempts that **started and finished within one uninterrupted period of valid consent**. Each acceptance in a page starts a new period (in memory); rejection, withdrawal, expiry, GPC/DNT or a change from another tab ends it. Every attempt id is registered with the period it started in (`beginAttemptScope` in `lib/analytics/client.ts`), and every event carrying `attempt_id` or `tool_attempt_id` is dropped unless that period is still the current one. Call sites with no id (challenge creation, quiz and game completion) check `isAttemptCollectable` first.

So an exam started before consent, or one that lives through a withdrawal and re-acceptance, sends no answers, completion or aggregates (such as `answered_count`) at any point, not even when it finishes under valid consent. The visitor's study session itself is never interrupted or reset; only analytics is skipped. The next attempt started after acceptance is collected in full. Page views and other non-attempt events resume immediately after acceptance.

## 4. What happens at each step

| Moment | PostHog | Vercel Web Analytics | Storage |
| --- | --- | --- | --- |
| No choice / rejected / expired / outdated | Not initialised. Events are dropped at the call site, **never queued**. | Script not requested. | Analytics keys from earlier visits or site versions (`ph_*`, `__ph_*`, `posthog*` cookies and storage, and our `cero-fallos:pwa-launched-tracked` session flag) are removed on load. |
| Accept | `posthog.init` runs. Only events **after** the click are captured. The page view of the page on which the visitor accepted is not sent (it happened before consent). | Script loads; its first report for the current page is dropped for the same reason; later navigations are reported. | PostHog writes its `ph_<token>_posthog` cookie and `localStorage` entry. |
| Later visits (valid acceptance) | Normal capture with the same pseudonymous id. | Normal. | Unchanged. |
| Withdraw (here or in another tab) | Status `withdrawn`: capture stops at once; persistence disabled; `reset(true)` replaces the ids in memory; the SDK's dispatcher is switched off (`__loaded = false`) and its own unload handler pushes the pending batch and retries into that switched-off dispatcher, so neither the 3 s flush nor the unload beacon can send them. `before_send` also refuses everything without consent. | Script cannot be unloaded; its `beforeSend` re-checks consent and drops every later report; the component unmounts. | Analytics cookies (all domain variants) and `localStorage`/`sessionStorage` keys removed. Essential keys untouched. |
| Accept again on the same page | Resumes with the new in-memory id (not linked to the earlier one), persistence back on. | Resumes for later navigations. | New identifier written. |
| GPC / DNT present | As "no choice", whatever is stored. The panel explains why and offers no "accept" button. | Same. | Analytics keys removed. |

posthog-js has no public API for discarding unsent events. The implementation relies on `__loaded` and `_handle_unload`, which are unmangled in the pinned 1.457.1 bundle. Browser test 7 proves the behaviour; re-run it on every posthog-js upgrade.

## 5. Essential storage (no consent needed, never removed by withdrawal)

Supabase auth session cookies (`sb-*`, only when signing in to Mi carnet); `cero-fallos:question-progress:v1`, `cero-fallos:streak:v1`, `cero-fallos:question-reports:v1` (study progress, mistakes, local reports); `cero-fallos:visit-count`, `cero-fallos:visit-counted`, `cero-fallos:exam-completed`, `cero-fallos:pwa-install-dismissed-at` (when to offer installing the app); the consent record; the refusal cookie `cero-fallos-analytics-denied` (only when a rejection could not be saved, §3). Whether each of these is "strictly necessary" under LSSI art. 22.2 is part of the legal review (§8); they stay on the device and are not sent to analytics.

## 6. Processing description (for the notice and the records of processing)

| | PostHog | Vercel Web Analytics |
| --- | --- | --- |
| Provider | PostHog Inc. (project 184321, EU Cloud: AWS `eu-central-1`, Frankfurt; PostHog says some processing, e.g. Cloudflare routing and support access, can happen outside the EU) | Vercel Inc. |
| Purpose | Product analytics: which public pages and study modes are used, study attempt outcomes, acquisition source, sharing, PWA adoption | Aggregate page views |
| Data sent | Normalised public path (no query strings, fragments or challenge tokens), referrer domain, allowlisted campaign labels, registry events and their allowlisted properties (`docs/analytics.md` §10), browser/OS/device type, screen size, timezone, app version, random device/session ids | Normalised public path, referrer, device OS, browser, device type; Vercel derives an approximate location |
| Not sent | Email, account id, auth codes, answer text, free text, raw errors, private routes, titles | Same |
| Device storage | Cookie and `localStorage` `ph_<token>_posthog` (random id, session id, SDK state), up to 365 days (`cookie_expiration` default) | None. Vercel says it identifies visits by a hash of the request that is discarded after 24 h |
| IP | Received with each request; project set to discard client IP; `$geoip_disable` sent on every event and the owner switched the GeoIP transformation off (2026-12-10) | Received by Vercel; used for the daily hash and approximate location |
| Identifiability | **Pseudonymous**, not anonymous: the random id links visits from one browser. Never linked to a Supabase account or identified (`person_profiles: "identified_only"`, no `identify` call) | Vercel describes it as anonymous and aggregated; we do not make that claim ourselves |
| Retention | Events: **12 months** (verified read-only on 2026-12-10: Free plan, `plan_retention_months = 12`, no project override, first deletion pass scheduled 2027-04-03) | Reporting window: **1 month** on Hobby; Vercel states it may keep data longer |
| Legal basis (proposed) | Consent (LSSI art. 22.2; GDPR art. 6.1.a) | Consent (same rule applied by choice; see §8) |
| Withdrawal | Footer control; effect as in §4 | Same |

**Retention options and pricing** (checked 2026-12-10, read-only):

- PostHog organisation is on the **Free** plan (`billing_plan: free`): 1,000,000 events/month included (current usage ≈ 6,000/month), events kept 1 year. PostHog's docs say customisable retention is not available on Free; the API reports a 1–12 month range for this plan, so a shorter period may or may not be selectable: check *Organization settings → Data retention* before relying on it. Shorter retention is documented for paid plans; pay-as-you-go has no fixed fee and the current volume would stay inside the free allowance, but it means adding billing details, so it is the owner's decision. Not changed here.
- Vercel Web Analytics: Hobby includes 50,000 events/month with a 1-month reporting window; Pro has 12 months ($0.03 per 1,000 events); no retention setting is offered. The team's plan was not readable through the API; confirm it is Hobby.
- Sources: [PostHog events retention](https://posthog.com/docs/data/events-retention), [PostHog pricing](https://posthog.com/pricing), [PostHog EU](https://posthog.com/eu), [Vercel Web Analytics pricing](https://vercel.com/docs/analytics/limits-and-pricing), [Vercel Web Analytics privacy](https://vercel.com/docs/analytics/privacy-policy), [AEPD cookie guide press note](https://www.aepd.es/es/prensa-y-comunicacion/notas-de-prensa/la-aepd-presenta-junto-la-industria-una-guia-sobre-el-uso-de).

## 7. Tests

- Unit (`pnpm test`): decisions, gate + consent, record parsing/expiry/version, which keys are analytics keys, no queue/replay before consent, rejection/expiry fail closed, withdrawal stops and resumes.
- Browser (`pnpm test:analytics:e2e`, `e2e/analytics/consent.spec.ts`): real posthog-js against the local collector; the browser's own requests for Vercel's script and page views. One test per acceptance criterion:

| # | Criterion | Test |
| --- | --- | --- |
| 1 | First visit: zero requests, no identifiers | 1 |
| 2 | Rejection: zero collection | 2 |
| 3 | Acceptance: only later eligible events | 3–4 |
| 4 | Pre-consent events never replayed | 3–4; 3b (exam started without consent, answered, consent accepted, exam finished: no attempt data at all; the next exam sends its full lifecycle once) |
| 5 | Persistence across refreshes and navigation | 5 |
| 6 | Withdrawal stops both providers, clears analytics storage | 6; 6b (saving the withdrawal fails: nothing is sent on the page or after a reload, and the panel shows the rejection) |
| 7 | Pending batches cannot send after withdrawal | 7 (control: after re-accepting, page views flow again, while the exam that lived through the withdrawal stays silent) |
| 8 | Changes propagate across tabs | 8 |
| 9 | Expired/outdated consent fails closed | 9 (also removes an old `ph_` cookie and storage entry); 9b (consent expiring on an open page: the batch pending at expiry is never delivered, the banner shows, storage is cleared, later navigation and unload send nothing) |
| 10 | GPC and DNT override acceptance | 10 |
| 11 | Private routes excluded | 11, and `analytics.spec.ts` privacy tests |
| 12 | Study unaffected | 12 (exam, mistakes, practice, privacy page), and the Mi carnet acceptance workflow |
| 13 | Closed gate + consent = nothing | `tests/analytics-gate.test.mjs` (the browser suite runs a `test` build, which has no production gate) |
| 14 | Real browser network behaviour for both providers | all of the above |

Vercel's real `script.js` is served only by Vercel's edge (not in the npm package, and not reachable from CI), so the browser suite serves a small stand-in that implements the documented `window.va` queue contract (`beforeSend`, one request per kept page view). What the tests check is our side: whether the script is requested at all, and what our `beforeSend` lets through. Whether Vercel's own script behaves as documented is not tested here.

Mutation checks (run locally, not committed), each made the named test fail: removing the per-event consent check (test 3–4); removing the skip of the pre-consent Vercel view (test 3–4); removing the dispatcher switch-off on withdrawal (test 7).

## 8. Open items for legal review (not resolved by this implementation)

- Whether the banner text, the notice and this record of choices meet LSSI art. 22.2 and the AEPD cookie guide in full, including the layered-information expectations.
- Whether Vercel Web Analytics needs consent at all (it is cookieless but processes IP and user agent); it is gated on consent here as the conservative choice.
- DPA/contract review and international-transfer safeguards for PostHog Inc. and Vercel Inc. (the existing notice already says this is pending).
- Whether 12-month PostHog retention is proportionate, or a paid plan with shorter retention is needed.
- Whether the essential storage list (§5) is complete and all of it is strictly necessary.
- Whether the account notice version (`ACCOUNT_NOTICE_VERSION = 2026-12-05`, used by Mi carnet sign-up) must change because `/privacidad` changed. It was **not** changed, because authentication and account data are out of scope; the account sections' content is unchanged apart from one sentence now saying analytics needs consent.
- Whether 12 months is the right re-ask interval for rejections.

## 9. Release checklist (owner)

Each step is the owner's. Status on 2026-12-10 is in §10.

1. Review and merge PR #22 (analytics v2) first, then this PR (it is based on #22's branch). Merging #22 alone keeps production collection off.
2. Legal review of §8 and the `/privacidad#analitica` text; adjust wording and bump `CONSENT_POLICY_VERSION` if the text changes after release.
3. Decide PostHog retention (keep 12 months on Free, or change plan); update §6 and the notice if it changes.
4. Confirm the Vercel plan (Hobby: 1-month window) and that Web Analytics is enabled for the project.
5. Confirm PostHog project settings stay as set on 2026-12-10 (recording, console logs, web vitals, heatmaps, autocapture and GeoIP off; discard client IP on).
6. Deploy to a preview and check: the banner never shows there (previews never collect), the footer control opens the panel, `/privacidad#analitica` renders.
7. When ready to collect: in Vercel *Project → Settings → Environment Variables*, set `ANALYTICS_PRODUCTION_COLLECTION=approved` for **Production** only, and redeploy (it is read at build time).
8. After the production deploy, in a private window on `https://www.cerofallos.es`: before answering the banner, DevTools → Network shows no requests to `eu.i.posthog.com` or `/_vercel/insights`, and Application shows no `ph_` cookie; after "Aceptar analítica" events appear in PostHog *Activity* within a minute; after withdrawing in "Preferencias de analítica" no further requests and the `ph_` cookie is gone.
9. Publish the consent rate alongside dashboard numbers: all metrics now cover consenting, non-GPC/DNT visitors only and cannot be compared in absolute terms with data before the cutover.
10. To roll back collection without a code change: remove `ANALYTICS_PRODUCTION_COLLECTION` (or set any other value) and redeploy.

## 10. Production activation and validation (2026-12-10)

**Activation date: 2026-12-10.** `ANALYTICS_PRODUCTION_COLLECTION` was created for **Production only** at 20:28:00 UTC, and production deployment `dpl_4cHWJFuou3fNa6do8DzPW4Bmm7sR` (commit `b58a8a0`, PR #23 merge) was built at 20:28:47 UTC and serves `www.cerofallos.es`. The deployed client bundle was read through the Vercel API: the collection gate is compiled in as on, `environment` is `production`, `app_version` is `b58a8a05f133`, the hostname allowlist is `www.cerofallos.es` and the PostHog host is `https://eu.i.posthog.com`. Preview builds are unaffected (the variable is not set for Preview, and previews never collect in code).

| Checklist step (§9) | Status |
| --- | --- |
| 1. Merge #22 then #23 | Done |
| 2. Legal review of §8 | Open, owner's decision; not a blocker for collection the owner has approved |
| 3. PostHog retention | Kept at 12 months on Free (unchanged; matches the notice) |
| 4. Vercel plan and Web Analytics | Plan still not readable through the API; the notice assumes Hobby (1-month window). Owner to confirm in the dashboard |
| 5. PostHog project settings | Re-read 2026-12-10: recording, console logs, web vitals, heatmaps and autocapture off; `anonymize_ips` on. `capture_performance_opt_in` is still on at project level; the client ignores it (no remote config is fetched, `capture_performance: false`, covered by browser test "remote opt-ins…") |
| 6. Preview check | Covered by code and unit tests (previews never collect) |
| 7. Set the variable and redeploy | Done 2026-12-10 20:28 UTC |
| 8. Manual check on `www.cerofallos.es` | Pending: needs a real browser (steps below) |
| 9. Publish consent rate with metrics | Ongoing |
| 10. Rollback | Remove the variable and redeploy |

### What was verified, and how

- **Notice vs implementation** (`/privacidad#analitica`). Three factual omissions were fixed; nothing else changed and `CONSENT_POLICY_VERSION` stays `2026-12-10` (no production acceptance had produced events before the fix, and the purposes, tools, retention and rights are unchanged):
  1. The data list now names everything the SDK allowlist sends (`lib/analytics/sanitize.ts`): operating system, browser language, screen and window size and timezone, besides device type, browser and app version.
  2. The essential-storage paragraph now mentions the refusal cookie `cero-fallos-analytics-denied` (§3), which is a cookie set without consent and was missing.
  3. PostHog storage is described as "the browser's storage" rather than only `localStorage`, because the SDK also uses session storage (cleared on withdrawal like the rest).
- **2026-12-11, foreign licence guides (PR #31).** The data list in `/privacidad#analitica` now names two kinds of anonymous interaction measured with consent: starting and finishing the public guide tools, and clicks on official procedure links (guide and link id, not the URL). It also states that amounts typed into calculators and individual checklist choices are not sent. `CONSENT_POLICY_VERSION` stays `2026-12-10`, following the precedent above: the purposes, tools, legal basis, retention and rights are unchanged and the change describes events of the same kind as those already listed. If the owner or legal review considers it material, bump the version per §3 "Consent record" (every earlier choice then lapses).
- **Acceptance, rejection, withdrawal; nothing before consent; no retrospective capture.** Browser suite on the merged code, real posthog-js against the local collector: 34/34 (tests 1–12, 3b, 6b, 9b in §7). The production bundle contains the same consent checks (`decideCapture` → `no_consent`, attempt periods).
- **v2 schema.** Every registry event carries `schema_version: 2`, `app_version`, `environment` and `display_mode` (`lib/analytics/client.ts`), `before_send` drops unregistered events, and both are present in the production bundle. In PostHog, no event has arrived since 13:01 UTC on 2026-12-10 (the last pre-v2 client); the first consented production events have not been seen yet, so the schema of real production events is checked in the manual step below.
- **Test traffic.** Automated tests cannot reach the production project: `test` builds only send to loopback and refuse PostHog cloud hosts and the `/ingest` proxy; preview and development builds never collect; every event carries `environment`. Only manual checks on the production site land in the production project. The project's "internal and test users" filter is a cohort on the person property `$internal_or_test_user`, which v2 can no longer match (no person profiles, no `identify`), so manual checks must be excluded by device id (below).
- **Historical data.** Re-run of the read-only queries in [analytics-historical-data.md](analytics-historical-data.md) on 2026-12-10: unchanged (87,364 events, none after 13:01 UTC). Additionally checked: no e-mail addresses or auth parameters (`code`, `token`, `access_token`, `token_hash`, `email`) in URLs; no `$ip`; no e-mail person properties. Nothing was deleted.

### First production events (2026-12-10)

The owner's first consented visit at 20:50 UTC (build `27cb6589a815`, the PR #24 merge) produced 28 events: `$pageview`, `study_recommendation_clicked`, `study_session_opened`/`activated`/`completed`, `practice_started`, 10 `practice_answered`, 10 `study_answer_finalized`, `practice_completed` and `practice_summary_viewed`, all with `schema_version = 2`, `environment = production`, `$geoip_disable = true`, no `$geoip_*`, no query strings or titles. Queries run a few minutes after the visit showed only part of the batch (no `practice_started`, 4 of 10 answers) although every event had been ingested within 3 s (`created_at`); the rest appeared on a later query. This was a PostHog query-side delay, not an instrumentation gap: a local replay of the same flow delivered all events in order. Allow a few minutes before judging completeness in PostHog.

### Manual production check (owner, about 5 minutes)

In a new private window of a desktop browser **without** GPC/DNT (GPC on correctly blocks everything):

1. Open DevTools → Network, filter `posthog|insights`. Load `https://www.cerofallos.es/`. Expect the banner and **zero** matching requests; Application → Cookies and Local storage show no `ph_` keys.
2. Start a test and answer two questions, still without answering the banner. Expect zero requests.
3. Click "Aceptar analítica". Expect `ph_phc_…_posthog` in cookies and local storage. In the console run `JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith("ph_")))).distinct_id` and write the id down. Navigate to `/temas` and start and finish a new practice. Expect POSTs to `eu.i.posthog.com/e/` (or `/i/v0/e/`) and `/_vercel/insights/view`. The test from step 2 must send no `exam_*` events.
4. In PostHog → Activity, filter by that distinct id: events appear within a minute, each with `schema_version = 2`, `environment = production`, `app_version = b58a8a05f133`, `$geoip_disable = true`, a `$current_url` without query string, and no `$geoip_*` properties.
5. Footer → "Preferencias de analítica" → "Rechazar analítica". Expect no further requests while navigating, and no `ph_` cookie or storage key.
6. Reload: no banner, no requests. Close the window.
7. Exclude the check from metrics: PostHog → Project settings → "Filter out internal and test users" → add the event filter `distinct_id` *is not* `<id from step 3>` (keep the existing cohort filter).
