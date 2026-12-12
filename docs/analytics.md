# Analytics (PostHog) — measurement contract v2

Status: implemented on branch `claude/project-thread-s62rw5` (Feedback #007). Not deployed.
Baseline commit audited: `3ff23556956b7ec62ec77a809ccabbdabb5c60cb`.

This document is the source of truth for what the public site sends to PostHog, when, and what it means. The machine-readable contract is `lib/analytics/registry.ts`; every payload is validated against it at runtime. `tests/analytics-docs.test.mjs` fails if an event in the registry is missing from this file.

Related: [consent implementation](analytics-consent.md), [dashboard migration and insight definitions](analytics-dashboard.md), [consent and persistence proposal](analytics-consent-proposal.md), [historical data assessment](analytics-historical-data.md), [Mi Carnet measurement proposal](analytics-mi-carnet-proposal.md), [security audit entry](security-audit.md).

> **Collection needs two things.** A production build sends nothing to PostHog or Vercel Web Analytics unless it was built with `ANALYTICS_PRODUCTION_COLLECTION=approved` (master gate) **and** the visitor accepted analytics in the consent banner ([analytics-consent.md](analytics-consent.md)). GPC/DNT override an acceptance; they are not a substitute for consent.

## 1. Architecture

| Piece | File | Role |
| --- | --- | --- |
| Registry | `lib/analytics/registry.ts` | Event names, property types, allowed values, required properties, `v2` flag, retired names. |
| Client | `lib/analytics/client.ts` | `captureEvent()` (never throws), readiness queue, `posthog.init` options, `before_send`. |
| Sanitiser | `lib/analytics/sanitize.ts` | URL/referrer/campaign cleaning, SDK property allowlist, private-route and token checks. |
| Environment | `lib/analytics/env.ts`, `next.config.ts` | Build-time environment classification, hostname allowlist, GPC/DNT. |
| Wrappers | `lib/analytics/events.ts` | Typed `track*` functions used by components. |
| Attempt lifecycle | `lib/analytics/studyAttempt.ts` | One object per study attempt; guarantees one lifecycle per `attempt_id`. |
| Entry attribution | `lib/analytics/entryContext.ts` | In-memory `entry_point` hand-off between a tracked control and the attempt it starts. |
| Referral id | `lib/analytics/referral.ts` | Derives a non-reversible `referral_id` from a challenge token. |
| Provider | `components/PostHogProvider.tsx` | Route changes, one `$pageview` per public path, lazy init. |
| Vercel Web Analytics | `components/accounts/PublicAnalytics.tsx` | Loaded only when `decideWebAnalytics()` allows it (same gate, environment, host and GPC/DNT rules as PostHog); same URL normalisation. |

### Send pipeline

1. A component calls a `track*` wrapper. The wrapper calls `captureEvent(name, props)`.
2. `captureEvent` returns immediately if the browser is on a private route, if the event is not registered, or if a required property is missing after validation. Unknown keys and invalid values are dropped (only the key names are logged, and only when debug is on).
3. v2 events get `schema_version: 2`, `app_version`, `environment` and `display_mode`. Every event gets a sanitised `$current_url`/`$pathname` snapshot taken at call time, and `$geoip_disable: true`.
4. If PostHog is not initialised yet the event waits in an in-memory queue (max 50 events, 30 s TTL, cleared on private routes). Nothing is written to storage. The queue exists because `posthog.capture()` before `init` is a silent no-op in posthog-js 1.457.1: at baseline, start events fired by child effects on direct loads were lost.
5. posthog-js runs `before_send` (`beforeSend` → `sanitizeOutgoingEvent`) on every outgoing event, including SDK-generated ones. It drops: any event while the current path is private; any event name not in the registry (this removes `$web_vitals`, `$exception`, `$autocapture`, `$pageleave`, `$rageclick`, surveys, etc.); any event whose URL could not be sanitised. It then cleans `properties`, `$set` and `$set_once`, and does a final fail-closed scan for private paths and raw challenge tokens.

### SDK configuration (all explicit, see `initAnalytics`)

`autocapture`, `capture_pageview`, `capture_pageleave`, `rageclick`, session recording, performance/web vitals, exception capture, heatmaps, dead clicks, surveys, product tours, conversations, web experiments, feature flags (`advanced_disable_flags`), external dependency loading and scroll properties are all off. `person_profiles: "identified_only"`, and the site never calls `identify`, so events stay anonymous. `mask_personal_data_properties` is on. `posthog.debug()` is no longer called.

These local settings matter because the PostHog project (184321) had remote opt-ins enabled for web vitals, performance, session recording, console logs and heatmaps. Read-only inspection on 2026-12-10 found 5 `$web_vitals` events from `/acceder` and `/mi-carnet` in production (2026-12-06/07), which the privacy notice does not allow.

**Owner-performed project changes (2026-12-10, by the owner in the PostHog UI, not by this branch):** session recording, console log capture, web vitals autocapture, heatmaps, autocapture and the GeoIP transformation were switched off. "Discard client IP data" stays on. The separate backend property `capture_performance_opt_in` had been observed as enabled; the client keeps its explicit override regardless of project settings.

How the client stays safe whatever the project settings say (defence in depth):

1. `advanced_disable_flags: true`: the SDK never requests remote config (`/array/<token>/config`) or flags, so server-side opt-ins never reach the browser.
2. Explicit local `false` for every opt-in feature. posthog-js gives a boolean client value precedence over the server value (`WebVitalsAutocapture.isEnabled` in `@posthog/browser-common` 0.15.2: `isBoolean(clientConfig) ? clientConfig : enabledServerSide`).
3. `disable_external_dependency_loading: true`: no recorder, web-vitals, surveys or toolbar script can be loaded.
4. `before_send` drops any event that is not in the registry.

Browser evidence: the test "remote opt-ins cannot switch on web vitals, performance, recording, heatmaps or autocapture" runs against a collector that answers every config request with all opt-ins on, and asserts that only event ingestion is contacted, no extension script is fetched and no such event is sent. Mutation checks on 2026-12-10 (not committed): with layers 1 and 3 removed and `capture_performance: false` kept, the SDK fetched the opted-in config but loaded no web-vitals script; with `capture_performance` also unset, it fetched `/static/1.457.1/web-vitals-with-attribution.js`. With layer 1 removed alone, the test fails on the `/array/<token>/config` request.

## 2. Environments and when capture runs

`NEXT_PUBLIC_ANALYTICS_ENV` is decided at build time in `next.config.ts`:

| Build | Value | Capture |
| --- | --- | --- |
| Vercel production (`VERCEL_ENV=production`) | `production` | Only with `ANALYTICS_PRODUCTION_COLLECTION=approved` at build time **and** on `www.cerofallos.es`. Default: off. |
| Vercel preview (`VERCEL_ENV=preview`) | `preview` | Never. (At baseline previews could send to the production project.) |
| Local / CI build with `ANALYTICS_E2E=1` and no `VERCEL_ENV` | `test` | Only on `127.0.0.1`/`localhost`, and never to a `*.posthog.com` host or a relative `/ingest` host (which proxies to production). |
| Anything else (`next dev`, plain `next build`) | `development` | Never. |

`NODE_ENV` is never used for this decision. If production is ever built without `VERCEL_ENV=production`, capture fails closed (nothing is sent) — this is checked in the deployment checklist.

Consent: on top of the rules in this table, every capture needs a valid analytics consent (`lib/analytics/consent.ts`); events before consent are dropped, not queued. See [analytics-consent.md](analytics-consent.md).

Production collection gate: `next.config.ts` maps the server-side `ANALYTICS_PRODUCTION_COLLECTION` to `NEXT_PUBLIC_ANALYTICS_COLLECTION`. Only the exact value `approved` opens it, and a `NEXT_PUBLIC_` value set elsewhere is overwritten. With the gate closed, `posthog.init` is never called (so no cookie or `localStorage` id is written), queued events are discarded, and the Vercel script is not rendered. Debug status reason: `collection_not_approved`. Tests: `tests/analytics-gate.test.mjs` and `tests/analytics-privacy.test.mjs`.

Vercel Web Analytics follows the same decision (`decideWebAnalytics`): production build, approved gate, production host, no GPC/DNT, valid consent. It is never loaded in preview or development builds; `test` builds load it on loopback only so the browser suite can observe it (requests intercepted). It is not rendered on private routes, and its `beforeSend` drops private routes and strips query strings, fragments and challenge tokens.

Browser privacy signals: when Global Privacy Control (`navigator.globalPrivacyControl === true`) or Do Not Track (`"1"`/`"yes"`) is set, PostHog is not initialised and nothing is sent. This reduces measured volume from the cutover; dashboards must not compare absolute counts across the cutover without accounting for it.

Debug: `NEXT_PUBLIC_ANALYTICS_DEBUG=true` logs event names, environment decisions and dropped key names to the console. It never logs payload values.

## 3. Privacy boundary

Never sent: emails, auth codes, Supabase user ids, journey/entry ids, documents, expenses, licence dates/results, driving school names, free text, raw error messages or stacks, raw challenge tokens or `/reto/<token>` URLs, query strings, fragments, page titles, previous-page metadata, geolocation, search keywords.

| Data | Treatment |
| --- | --- |
| `/acceder`, `/cuenta`, `/mi-carnet`, `/api/account` (any case, any depth) | No `$pageview`, no custom events, queue cleared; `before_send` drops anything sent while there. SPA transitions into and out of these routes never carry their URL (no `$prev_pageview_*`). |
| `/reto/<token>` | Rewritten to `/reto/:id` everywhere (PostHog and Vercel). Correlation uses `referral_id` (below). |
| `$current_url`, `$pathname`, `$session_entry_url`, `$session_entry_pathname`, `$host` | Same-site URLs only, query and fragment removed. |
| `$referrer`, `$session_entry_referrer` | External referrers reduced to origin (`https://www.google.com/`), so organic search classification still works. Same-site referrers sanitised like URLs; private ones dropped. |
| `utm_source`, `utm_medium`, `utm_campaign` (+ `$initial_`/`$session_entry_` variants) | Lower-cased and kept only if they are short labels: `^[a-z0-9][a-z0-9._-]{0,39}$`, no run of 5+ digits, no 16+ character part containing digits. Values with `@`, `+`, `%` or spaces are dropped. `utm_medium` must also be a known medium (`cpc`, `email`, `social`, `organic`, … — `CAMPAIGN_MEDIUMS`). |
| Unknown path segments | Every path segment must be a lowercase hyphenated slug (≤60 chars, no run of 5+ digits, no 12+ character letter+digit run). Anything else becomes `:redacted`, and paths deeper than 3 segments end in `:redacted`. For example `/fake.person@example.test` → `/:redacted` and `/temas/600123456` → `/temas/:redacted`. A test checks that every real route (app directory, SEO and study slugs, topics) is unchanged. |
| `utm_term`, `utm_content`, `utm_id`, `mc_eid` | Dropped (free text). |
| Click ids (`gclid`, `fbclid`, `msclkid`, …) | Value replaced with `"redacted"`: presence is kept for paid-traffic classification, identifier is not. |
| Other `$` SDK properties | Explicit allowlist (`SDK_ALLOWED_KEYS` in `sanitize.ts`): browser/OS/device type, screen/viewport, language, timezone, SDK version, session/window/pageview ids, `$search_engine`, `$process_person_profile`. Everything else is dropped, including `$title`, `$prev_pageview_*`, `$geoip_*`, `$session_entry_ph_keyword` and anything a future SDK version adds. |
| IP / GeoIP | Project has `anonymize_ips: true`; every event also sets `$geoip_disable: true`, so no city, postcode or coordinates are derived (this also removes country). |
| Persistence | posthog-js uses `localStorage+cookie` for its pseudonymous device id, **only after the visitor accepts** analytics. Before a choice, after rejection or withdrawal, and with GPC/DNT, nothing is stored and earlier `ph_*` identifiers are removed ([analytics-consent.md](analytics-consent.md)). |

The browser suite caught one leak during this work: posthog-js derives `$session_entry_ph_keyword` from the search referrer's query (`q=`). The SDK property handling was changed from a denylist to the allowlist above.

### Referral id

`referral_id = hex(SHA-256("cero-fallos:challenge-referral:v1:" + canonical_token))[0:32]` (128 bits). The recipient's value is computed server-side on `/reto/[id]`; the origin's in the browser when the challenge link becomes available. The token is never sent. Same token ⇒ same id, so origin and recipient events can be joined without the token. It is pseudonymous, not anonymous: anyone holding the link can compute it.

## 4. Common v2 properties

Every v2 event (all registered events, including `$pageview`) carries: `schema_version` (always `2`), `app_version` (12-char commit SHA, `local` outside CI/Vercel), `environment` (`production`/`preview`/`development`/`test`), `display_mode` (`browser`/`standalone`/`unknown`).

`schema_version: 2` marks the payload contract (validation, sanitisation, common props). It does **not** change the meaning of legacy events: a `exam_answered` with `schema_version = 2` still means "an answer was selected". New meanings use new event names.

Filter every v2 insight with `properties.schema_version = 2 AND properties.environment = 'production'`.

## 5. Study attempts

An attempt is one run of a study mode from load to result. `attempt_id` is a random UUID v4 created per attempt in memory, never persisted. Retrying ("Hacer otro simulacro", "Practicar otra vez", "Repasar pendientes") creates a new attempt without a page view.

`study_mode`: `exam`, `practice`, `topic`, `mistakes`, `mini_test`, `challenge`.

| Event | Trigger | Dedup / guarantees | Purpose |
| --- | --- | --- | --- |
| `study_session_opened` | Questions are on screen and usable. Mini-test: when ≥40% of the block is visible (IntersectionObserver), or on first answer without IntersectionObserver. | Once per `attempt_id`. | Denominator for activation. |
| `study_session_activated` | First answer interaction. Opens the attempt first if needed. | Once per `attempt_id`. | Activation; WAL. |
| `study_answer_finalized` | The answer can no longer change: immediately in practice/topic/mistakes/mini-test; at completion for exam/challenge (from the final answer map). | Once per (`attempt_id`, `question_id`); never after completion/abandonment. | Learning quality (`is_correct`). |
| `study_session_completed` | Result reached. Exam/challenge: `finish_reason` = `submitted` or `timeout` (first wins; a zero-answer timeout completes). | Once per `attempt_id`; mutually exclusive with abandoned. `incorrect_answer_count = answered − correct`, `unanswered_count = total − answered`. | Completion, duration, pass rate. |
| `study_session_abandoned` | Explicit, confirmed exit/restart. | Once; only if opened and not ended. | — |
| `exam_summary_viewed` | Exam/challenge result screen shown. | Once per attempt. | Summary funnel. |
| `exam_summary_cta_clicked` | `review_mistakes`, `retry`, `topics`, `share` on the exam result. | Per click. | Next-step choice. |

**Abandonment.** The current study UI has no exit or restart control with a confirmation (that would be a UI change, out of scope), so `study_session_abandoned` is defined and tested at unit level but has no call site. Unload/unmount is deliberately not used. Unobserved abandonment is inferred: an attempt with `study_session_opened` but no `study_session_completed` after 24 h is "inferred abandoned"; split it into opened-not-activated and activated-not-completed, exclude attempts younger than 24 h from denominators, and note that offline or blocked telemetry looks like abandonment.

Cancelling the exam submit dialog does nothing (verified in the browser suite).

### Entry point

`entry_point` on attempts and tools: `home`, `seo`, `navigation`, `recommendation`, `summary`, `referral`, `direct`, `unknown`.

A tracked control (home CTA, study mode card, topic card, SEO CTA, header/mobile navigation, recommendation, summary CTA) records a pending entry for its destination path, in memory, for 60 s. The attempt on that path consumes it. Without one, an attempt on the first page of the document is `direct` (deep link, bookmark, external link, reload) and later ones are `unknown`. Challenge attempts are always `referral`. Nothing is put in the URL or storage. Known limitation: topic practice "repeat" reloads the page, so its next attempt is `direct`.

### Legacy study events (kept, meaning unchanged)

`practice_started/answered/completed/summary_viewed/summary_cta_clicked`, `exam_started/answered/completed`, `topic_practice_started/answered/completed`, `mistakes_opened/review_started/review_answered/review_completed/cta_clicked/cleared` keep their names, properties and trigger moments, and now also carry `attempt_id`, `study_mode`, `entry_point` (optional). Changes in what reaches PostHog, not in meaning:

- Start events on direct loads now arrive (the readiness queue fixes the pre-init drop). Expect `exam_started`/`practice_started`/`topic_practice_started` counts to rise at cutover without any real change in behaviour.
- `exam_answered` still fires on every selection, including answer changes; it now adds `is_answer_change` and `is_selection_correct`. Use `study_answer_finalized` for outcomes. Inside a challenge it carries `study_mode: "challenge"`.
- `exam_completed` adds `duration_seconds`, `answered_count`, `incorrect_answer_count`, `unanswered_count`, `finish_reason`. The legacy `wrong` keeps its old meaning (includes unanswered). It is not sent for challenge attempts (as before; those send `challenge_test_completed`).
- `seo_mini_test_started` still fires at the first answer (its historical meaning); the new `study_session_opened` for `mini_test` fires on visibility.
- `/resumen-teorico-permiso-b` embeds the same mini-test with one question per summary block. It sends `seo_landing_viewed` and the mini-test events with `page_type: "guide"`, `slug: "resumen-teorico-permiso-b"` and no `topic`, because the questions span several topics (each `study_answer_finalized` still carries its question's topic).
- `/examen-teorico-por-libre` sends `seo_landing_viewed` with `page_type: "guide"` and no `topic`; its CTAs use the existing `seo_cta_clicked`.
- "Hacer otro simulacro" fixed: at baseline it re-rendered the result with new questions and the old answers. `app/test/page.tsx` now keys `ExamClient` by the question set.

## 6. Acquisition, navigation and tools

| Event | Trigger | Key properties |
| --- | --- | --- |
| `$pageview` | One per public path change (deduplicated by normalised path; same-path retries do not count). Never on private routes. | Sanitised SDK properties only. |
| `returning_homepage_viewed` | Once per home view when the local study card appears first. Consent must already be on at exposure. | Common v2 fields and existing sanitised SDK metadata. |
| `home_cta_clicked` | Hero CTAs and hero text link (`hero`), final CTA (`final_cta`). | `section`, `target` (route label). |
| `navigation_clicked` | Header/mobile menu link to a public route. Account links are not tracked. | `source`, `target`, `placement`. |
| `study_mode_selected` | Study mode cards on home. | `study_mode`, `entry_point`. |
| `topic_selected` | Topic cards on home and `/temas`. | `topic`, `entry_point`. |
| `study_recommendation_clicked` | Daily/weak-topic recommendations on home. | `recommendation_type`, `target`. |
| `tool_started` | First interaction with a tool in a tool attempt. Trailer calculator: first interaction (entry point resolved from navigation). Foreign-licence checklist and cost calculator: first edit **with consent**; `entry_point` is always `seo` (both tools exist only on public guides). | `tool_id`, `entry_point`, `tool_attempt_id`. |
| `tool_completed` | A valid result stays on screen for 1.5 s; once per tool attempt. Reset starts a new attempt. Input values are never sent. Checklist: all six common items checked for 1.5 s (copy does not count). Cost calculator: a valid total visible for 1.5 s (blank or invalid medical amount never completes). Means a UI action, not a completed administrative procedure. | `tool_id`, `tool_attempt_id`, `duration_seconds`. |
| `foreign_guide_official_link_clicked` | Primary or secondary official CTA on a foreign licence guide (not citations, not the source list). A click, not a completed application. | `guide_id`, `locale`, `source_id` (fixed enums). |
| `seo_cta_clicked` | SEO CTA; `page`/`target` are route labels (`/test-senales`, never query strings). Sets entry `seo` for the destination. | `page`, `target`, `position`. |
| `seo_landing_viewed`, `seo_to_full_test_clicked`, `seo_to_topic_practice_clicked`, `seo_mini_test_completed` | Unchanged. | `page_type`, `slug`, `topic`. |

### Foreign licence guides (`/carnet-extranjero`, `/en/foreign-driving-licence`, `/uk/inozemne-vodiiske-posvidchennia`, `/ar/foreign-driving-licence`)

All 42 editions mount `TrackSeoLanding` with `page_type: "guide"` and
`slug: "<guide id>-<locale>"` (e.g. `exchange-cost-en`, `ukraine-uk`,
`morocco-ar`). The guide id is the content id in
`lib/foreign-licences/types.ts`, not the URL slug, so the same guide groups
across languages. It is editorial context, never a statement about the
visitor's nationality or status. One event per mount, consent-gated like
every other event; a visit before consent is not replayed on acceptance.

- The Spanish practice CTA (Venezuela, no-agreement) uses `SeoTrackedLink`:
  `seo_cta_clicked` with `page` = the guide's public path, `target` =
  `/practice`, `position` = `hero`, and the existing `seo` entry attribution.
- Official CTAs send `foreign_guide_official_link_clicked`. The DGT/MVS URL is
  never changed and never sent.
- Language switches and related-guide links rely on `$pageview` only.
- `ukraine-verification` gets nothing beyond the landing view and its CTA
  click.
- Tool events never carry checkbox ids, counts, amounts, totals or clipboard
  contents. Tool attempts are in-memory only; an attempt from an earlier
  consent period is discarded on the next edit (no retroactive start or
  completion), and route changes unmount the tool and its timer.

## 7. Sharing and challenges

Each share button click creates `share_attempt_id`. Exactly one terminal event follows `share_clicked`:

| Outcome | Event | `method` / `failure_category` |
| --- | --- | --- |
| Native share resolved | `share_completed` | `native_share` |
| Native share cancelled (`AbortError`) | `share_cancelled` | `native_share` |
| Native share error, clipboard fallback worked | `share_completed` | `copy` |
| Native share error, clipboard failed | `share_failed` | `native_share_failed` |
| No native share, clipboard API missing | `share_failed` | `clipboard_unavailable` |
| Clipboard write rejected | `share_failed` | `clipboard_rejected` |

`share_completed` means "the share sheet reported success or the text was copied", not that anyone received it. No error text is sent.

Challenges: `challenge_created` keeps its historical meaning (fires automatically when the exam result renders and a link can be built — it is **not** a share). The new `challenge_available` fires at the same moment with `attempt_id` and `referral_id`. Exam share events carry the same `referral_id`. Recipient events (`challenge_landing_viewed`, `challenge_test_started`, `challenge_test_completed`, and the challenge attempt's `study_session_*`) carry it too. Link format, preview image and the `/reto/<token>` URL are unchanged.

## 8. PWA

| Event | Meaning |
| --- | --- |
| `pwa_install_prompt_shown` | In-app install card became visible (once per card). Canonical "shown". |
| `pwa_install_instructions_viewed` | iOS card (manual instructions) became visible. Same moment as shown on iOS: do not add them. |
| `pwa_install_cta_clicked` | "Instalar"/"Entendido" pressed. Canonical "clicked". |
| `pwa_install_prompt_accepted` | Browser prompt returned `accepted`. **Not an install.** |
| `pwa_install_prompt_dismissed` | `dismissal_type: in_app` ("Ahora no") or `browser` (browser prompt dismissed). iOS "Entendido" is not a dismissal. |
| `pwa_install_confirmed` | Browser `appinstalled` event, once per page, from a global listener. The only confirmed install. iOS never reports installs. |
| `pwa_launched` | Started in standalone mode; now with `platform`. |
| `service_worker_registered` / `_registration_failed` | Unchanged. No error text. |

## 9. Retired events

These are no longer emitted. Historical data stays in PostHog and must be read with its original meaning. Never reuse these names.

| Retired | Historical meaning | Replacement |
| --- | --- | --- |
| `pwa_installed`, `pwa_install_completed` | Browser prompt *accepted* (not a confirmed install). | `pwa_install_prompt_accepted`; confirmed installs: `pwa_install_confirmed`. |
| `pwa_install_prompt_available` | Same moment as `pwa_install_prompt_shown`. | `pwa_install_prompt_shown`. |
| `pwa_install_prompt_clicked` | Same moment as `pwa_install_cta_clicked`. | `pwa_install_cta_clicked`. |
| `share_copied`, `result_copied` | Clipboard copy (no events in the last 90 days). | `share_completed` with `method = copy`. |
| `mistakes_started`, `mistakes_answered`, `mistakes_completed` | Older mistakes names (no events in the last 90 days). | `mistakes_review_*` + `study_session_*`. |

Retirement plan: (1) at cutover these names stop; (2) dashboards that use them switch to the replacement for dates after the cutover and keep the old series, labelled, for earlier dates; (3) after 13 months (a full seasonal comparison) the old tiles can be removed. The registry's `RETIRED_EVENTS` list is checked by tests so the names cannot come back.

## 10. Event inventory (generated from the registry)

**Bold** = required (event is dropped if missing or invalid). "uuid" = UUID v4; "hex32" = 32 lowercase hex chars; "route" = public route label such as `/test` or `/reto/:id`; "slug" = `^[a-z0-9][a-z0-9_-]{0,79}$`; "qid" = `^[A-Za-z0-9_-]{1,80}$`; integers have the stated range. `StudyMode`, `EntryPoint` as in §5. "+ctx" = optional `attempt_id` (uuid), `study_mode`, `entry_point`.

Privacy classification: all events are **anonymous product telemetry** (no personal data fields). Identifiers are random per attempt/device (`attempt_id`, `share_attempt_id`, `tool_attempt_id`, PostHog device id) or pseudonymous per challenge link (`referral_id`). Question/topic ids are public content ids.

| Event | v2 props | Properties |
| --- | --- | --- |
| `$pageview` | yes | SDK properties only (§3). |
| `study_session_opened` | yes | **attempt_id** uuid, **study_mode**, **entry_point**, **total** 0–100, topic slug, referral_id hex32 |
| `study_session_activated` | yes | **attempt_id**, **study_mode**, **entry_point**, **total**, **question_id** qid, topic, referral_id |
| `study_answer_finalized` | yes | **attempt_id**, **study_mode**, **entry_point**, **question_id**, **topic**, **question_index** 0–100, **is_correct** bool, **total** |
| `study_session_completed` | yes | **attempt_id**, **study_mode**, **entry_point**, **total**, **answered_count**, **correct_count**, **incorrect_answer_count**, **unanswered_count** (0–100), **duration_seconds** 0–86400, **finish_reason** `submitted`\|`timeout`, passed bool, topic, referral_id |
| `study_session_abandoned` | yes | **attempt_id**, **study_mode**, **entry_point**, **answered_count**, **total**, **duration_seconds**, **reason** `exit`\|`restart`, topic |
| `practice_started` | yes | total, +ctx |
| `practice_answered` | yes | questionId qid, topic, isCorrect, index, total, +ctx |
| `practice_completed` | yes | total, correct, wrong, percentage, +ctx |
| `practice_summary_viewed` | yes | correct, wrong, total, weakTopicCount, completed, +ctx |
| `practice_summary_cta_clicked` | yes | **cta** `review_mistakes`\|`new_practice`\|`exam`\|`topics`\|`share`, correct, wrong, total, +ctx |
| `exam_started` | yes | total, +ctx |
| `exam_answered` | yes | questionId, topic, index, total, is_answer_change, is_selection_correct, +ctx |
| `exam_completed` | yes | total, correct, wrong (includes unanswered), unanswered, percentage, passed, duration_seconds, answered_count, incorrect_answer_count, unanswered_count, finish_reason, +ctx |
| `exam_summary_viewed` | yes | **attempt_id**, **study_mode**, **entry_point**, total, wrong, passed |
| `exam_summary_cta_clicked` | yes | **attempt_id**, **study_mode**, **entry_point**, **cta** `review_mistakes`\|`retry`\|`topics`\|`share` |
| `topic_practice_started` | yes | topic, total, +ctx |
| `topic_practice_answered` | yes | questionId, topic, isCorrect, index, total, +ctx |
| `topic_practice_completed` | yes | topic, total, correct, wrong, percentage, +ctx |
| `mistakes_opened` | yes | pendingCount 0–5000, topicCount 0–200, resolvedCount 0–5000 |
| `mistakes_review_started` | yes | pendingCount, topicCount, +ctx |
| `mistakes_review_answered` | yes | questionId, topicId, wasCorrect, pendingCountAfter, +ctx |
| `mistakes_review_completed` | yes | reviewed, corrected, stillPending, +ctx |
| `mistakes_cta_clicked` | yes | **cta** `start_review`\|`retry_pending`\|`practice`\|`exam`\|`topics`\|`topic_practice`, pendingCount |
| `mistakes_cleared` | yes | pendingCountBefore, resolvedCountBefore |
| `driving_game_started` | yes | version, total, totalQuestionsLoaded, questionCount, correctToWin, maxMistakes, timerSeconds (legacy, route hidden, not migrated to attempts) |
| `driving_game_answered` | yes | version, questionId, topic, isCorrect, index, total, questionIndex, selectedOptionId, correctOptionId, outcome, counts (legacy) |
| `driving_game_completed` | yes | version, total, correct, wrong, percentage, passedRoute, result, questionsAnswered, timed (legacy) |
| `first_car_quiz_started` | yes | — |
| `first_car_quiz_completed` | yes | budget, useCase, confidence, fuel, priority (enumerated tokens), resultIds |
| `first_car_cta_clicked` | yes | source `hero`\|`quiz_result`\|`review_listing_placeholder`\|`homepage` |
| `question_reported` | yes | questionId, topic, reason (token), saved `remote`\|`local` — never the report text |
| `share_clicked` | yes | **source**, **target** (`practice`\|`exam`\|`game`\|`mistakes`\|`homepage`\|`challenge`), **share_attempt_id**, correct, total, wrong, passed, attempt_id, referral_id |
| `share_completed` | yes | as `share_clicked` + **method** `native_share`\|`copy` |
| `share_cancelled` | yes | as `share_clicked` + **method** |
| `share_failed` | yes | as `share_clicked` + **failure_category** `clipboard_unavailable`\|`clipboard_rejected`\|`native_share_failed` |
| `seo_cta_clicked` | yes | **page** route, **target** route, **position** token |
| `seo_landing_viewed` | yes | **page_type** `topic`\|`question`\|`guide`\|`data`, **slug**, topic |
| `seo_mini_test_started` | yes | **page_type**, **slug**, topic, attempt_id |
| `seo_mini_test_completed` | yes | **page_type**, **slug**, topic, total, correct, attempt_id |
| `seo_to_full_test_clicked` | yes | **page_type**, **slug**, topic |
| `seo_to_topic_practice_clicked` | yes | **page_type**, **slug**, topic |
| `returning_homepage_viewed` | yes | Common v2 fields only |
| `home_cta_clicked` | yes | **section** `hero`\|`final_cta`, **target** route |
| `navigation_clicked` | yes | **source** `header`\|`mobile_menu`, **target** route, **placement** `primary`\|`secondary` |
| `study_mode_selected` | yes | **study_mode**, **entry_point** |
| `topic_selected` | yes | **topic**, **entry_point** |
| `study_recommendation_clicked` | yes | **recommendation_type** `daily_primary`\|`daily_secondary`\|`weak_topic`, **target** route |
| `tool_started` | yes | **tool_id** `trailer_eligibility`\|`exchange_document_checklist`\|`exchange_cost_calculator`, **entry_point**, **tool_attempt_id** uuid |
| `tool_completed` | yes | **tool_id**, **tool_attempt_id**, **duration_seconds** |
| `foreign_guide_official_link_clicked` | yes | **guide_id** (18 guide ids), **locale** `es`\|`en`\|`uk`\|`ar`, **source_id** (official source ids) |
| `challenge_created` | yes | total, wrong, passed, origin `exam`\|`challenge` |
| `challenge_available` | yes | **attempt_id**, **origin**, referral_id, total |
| `challenge_landing_viewed` | yes | total, challenger_wrong, referral_id |
| `challenge_test_started` | yes | total, referral_id, attempt_id, entry_point |
| `challenge_test_completed` | yes | total, wrong, passed, beat_challenge, referral_id, attempt_id, correct, duration_seconds, answered_count, incorrect_answer_count, unanswered_count, finish_reason |
| `pwa_install_prompt_shown` | yes | source `practice_summary`\|`exam_summary`\|`mistakes_summary`\|`manual`, platform `android`\|`ios`\|`desktop`\|`unknown`, mode `native_prompt`\|`ios_hint` |
| `pwa_install_cta_clicked` | yes | source, platform, mode |
| `pwa_install_prompt_accepted` | yes | source, platform, mode |
| `pwa_install_prompt_dismissed` | yes | source, platform, mode, dismissal_type `in_app`\|`browser` |
| `pwa_install_instructions_viewed` | yes | source, platform, mode |
| `pwa_install_confirmed` | yes | platform |
| `pwa_launched` | yes | displayMode, platform |
| `service_worker_registered` | yes | — |
| `service_worker_registration_failed` | yes | — |

## 11. Event volume estimate

Last 90 days in production (read-only query, 2026-12-10, before test-account filtering): about **14,700** events, of which `exam_answered` 7,111, `topic_practice_answered` 1,805, `$pageview` 1,360 (since 2026-10-21), `$web_vitals` 904.

Expected change per 90 days at the same traffic:

| Change | Approx. events |
| --- | --- |
| `study_answer_finalized` (≈30 per completed exam × 227, + practice 495, topic 1,805, mistakes 208) | +9,300 |
| `study_session_opened/activated/completed` (≈770 starts, ≈500 completions) | +2,000 |
| `exam_summary_viewed`, `challenge_available`, share terminal events | +350 |
| Navigation / home / mode / topic / recommendation clicks (bounded by page views) | +500 to +1,400 |
| Start events no longer lost before init | +100 to +300 |
| `$web_vitals` and other SDK auto-events dropped | −900 |
| Retired duplicates (`pwa_install_prompt_available`, `pwa_install_prompt_clicked`, `pwa_installed`, `pwa_install_completed`) | −75 |
| GPC/DNT browsers no longer measured | small reduction, unknown |

Net: roughly **+11,000 to +13,000 per 90 days** (≈ 4,000/month), i.e. total volume about 1.8× today, around 9,000–10,000 events per month. This is far below PostHog's free monthly product-analytics allowance (check the current figure on the organisation's billing page before deploying). No paid usage is enabled by this change; session recording stays off.

## 12. Known gaps and limitations

- Measured audience is consenting, non-GPC/DNT visitors only. Absolute counts cannot be compared across the consent cutover; publish the consent rate with any metric.
- Discarding unsent events on withdrawal uses two unmangled posthog-js internals (`__loaded`, `_handle_unload`); re-run the consent browser suite on every posthog-js upgrade ([analytics-consent.md](analytics-consent.md) §4).
- The owner switched the PostHog project opt-ins off on 2026-12-10 (§1). `capture_performance_opt_in` was observed enabled earlier; the client override does not depend on it.
- `study_session_abandoned` has no call site (no confirmed exit UI); abandonment is inferred (§5).
- `entry_point` is per tab and in memory; a new tab or a reload is `direct`. Topic practice "repeat" reloads.
- `referral_id` is pseudonymous (derivable from the link).
- Learners are devices: one person on two devices counts twice; clearing storage creates a new learner.
- iOS installs cannot be confirmed; measure iOS adoption with `pwa_launched` (standalone).
- If a production build lacks `VERCEL_ENV=production` or `ANALYTICS_PRODUCTION_COLLECTION=approved`, capture is off (fails closed). Merging this branch therefore stops production analytics until the owner sets the variable.
- Unload beacons are best-effort in every browser. The browser suite checks their content deterministically by firing the SDK's `pagehide` path; real unload delivery is not guaranteed.
- Production's `NEXT_PUBLIC_POSTHOG_HOST` must stay a PostHog cloud host (default `https://eu.i.posthog.com`). Evidence that it currently is: none of the 7,241 production events in the last 30 days carry `$lib_custom_api_host`, which posthog-js sets for non-PostHog hosts such as `/ingest`. If it is switched to the same-origin `/ingest` rewrite, `sendBeacon`/XHR requests are same-origin, so the browser sends the **full page URL, including query string, as `Referer`** to our own server, and the rewrite may forward it to PostHog. Body sanitisation cannot remove a header. Treat a switch to `/ingest` as a privacy change needing its own review (for example a `Referrer-Policy: no-referrer` header on `/ingest`). posthog-js `fetch` sets `referrerPolicy: 'strict-origin'` (origin only).
- Attempt metrics cover only attempts that started and finished within one uninterrupted consent period ([analytics-consent.md](analytics-consent.md) §3). Attempts begun before acceptance, or spanning a withdrawal or expiry, are absent entirely (not partially counted), so completion rates are computed on attempts started after consent.
- Driving game events are legacy and not part of the attempt model (route hidden from navigation).
- Historical data before the cutover contains raw `/reto/` tokens in `$current_url` (≈21 events), query strings (e.g. 46 `$pageview`), titles and GeoIP fields. Not modified here (no live changes allowed); deleting or restricting them is an owner decision.

## 13. Test harness

- `pnpm test` covers the registry, sanitiser, environment, gate, lifecycle and docs inventory.
- `pnpm test:analytics:e2e` builds an isolated `test` build (`.next-analytics-e2e`) with a synthetic key. posthog-js runs with the **production configuration**: request batching, bot filtering and retries, nothing relaxed for tests. It sends over the real network stack to a local collector (`scripts/analytics/e2e-collector.mjs`, `127.0.0.1:3312`), which records every request, including `sendBeacon` unload flushes that Playwright interception cannot see, and can delay responses. The browser presents an ordinary user agent so the SDK's bot filter does not drop it. CI runs this suite in the `analytics-e2e` job of `.github/workflows/security.yml`, with no secrets.

### CI root cause (2026-12-10)

The first CI run of `analytics-e2e` ([run 48559411526, job 149197537283](https://github.com/martinpalmieri/cero-fallos/actions/runs/48559411526/job/149197537283)) failed 18 of 19 tests: no events reached the collector.

- Cause: Playwright 1.65 launches the separate `chromium-headless-shell` build for headless runs unless a channel is set. That build exposes `HeadlessChrome` in `navigator.userAgentData.brands`. posthog-js's production bot filter (`opt_out_useragent_filter: false`, the default) checks those brands as well as the user agent string, so it silently dropped every capture. The test's ordinary `userAgent` override changes the string, not the client-hint brands. Locally the suite used the full Chromium binary, which reports `Chromium`, so it passed.
- Reproduced locally by pointing the suite at the headless-shell binary: the same tests time out.
- Fix (`acf14e5`): `channel: "chromium"` in `playwright.analytics.config.ts`, which runs full Chromium in new headless mode. The bot filter and every other SDK setting are unchanged, no test was skipped or relaxed, and `retries` is 0.
- Result: [run 48560760619](https://github.com/martinpalmieri/cero-fallos/actions/runs/48560760619) `analytics-e2e` 19/19 passed in 3.0 min on the first attempt.

To run the suite locally against a specific browser binary, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`; it must be a full Chromium build, not the headless shell.
