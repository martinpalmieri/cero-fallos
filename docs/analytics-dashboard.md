# Analytics dashboards — migration spec and insight definitions

Companion to [analytics.md](analytics.md). Nothing in PostHog has been created or changed; this is the specification for the owner to apply after the v2 instrumentation is deployed.

## Conventions

**Project:** PostHog project 184321. Project timezone is **UTC**; product days and weeks are **Europe/Madrid**. Every query below converts with `toTimeZone(timestamp, 'Europe/Madrid')` and weeks start on Monday (`toStartOfWeek(…, 1)`). Native insights use the project timezone (UTC) unless the project timezone is changed; around midnight Madrid time their daily buckets differ from these queries. Changing the project timezone is a live setting change and was not done.

**Common filters for v2 insights** (written as `/* v2 */` below):

```sql
properties.schema_version = 2
AND properties.environment = 'production'
AND person_id NOT IN COHORT 135145          -- the project's test-account cohort
AND timestamp >= toDateTime('CUTOVER_UTC')  -- deployment instant of v2, e.g. '2026-12-15 09:00:00'
```

Further rules: exclude the current incomplete day/week from period comparisons; show absolute counts next to every percentage. Bot traffic: posthog-js drops known bot user agents in production by default (the filter is only disabled in the local `test` build), so no extra filter is needed; headless or unusual bots that spoof a normal user agent cannot be filtered reliably. Preview and development builds never send, so `environment = 'production'` plus the host check is sufficient for environment filtering.

Native insights: add the event property filters `schema_version = 2` and `environment = production`, and keep "Filter out internal and test users" on.

**Learner** = a PostHog anonymous device id (`person_id`). The site never identifies users. One person on two devices is two learners.

**Maturity:** any rate whose outcome can happen up to N hours after the start excludes starts younger than N hours (attempt metrics: 24 h; first-visit activation: 24 h; D1: 1 full Madrid day; D7: 8 full days).

**Small numbers:** at current traffic (about 20 new visitors/week) weekly rates move a lot from one learner. Show counts next to every rate and prefer 4-week rolling views.

All queries were run read-only against the project on 2026-12-10 to check syntax. The v2 events do not exist in production yet, so they return no rows; the acquisition, first-visit and SEO queries were also run against legacy data (results noted) to check the logic.

## 1. North star: weekly active learners (WAL)

Distinct learners with at least one accepted public study answer in a complete Monday–Sunday Madrid week. Exact event union (v2 only):

- `study_answer_finalized` where `study_mode` ∈ {`practice`, `topic`, `mistakes`, `mini_test`} (immediate-feedback answers are final when given), **or**
- `exam_answered` (v2) — any selection in an `exam` or `challenge` attempt, so unfinished exams count.

Identities are deduplicated across modes in one `count(DISTINCT person_id)`; per-mode uniques are never added. The current, incomplete week is excluded.

```sql
SELECT
  toStartOfWeek(toTimeZone(timestamp, 'Europe/Madrid'), 1) AS week,
  count(DISTINCT person_id) AS weekly_active_learners,
  count(DISTINCT if(properties.display_mode = 'standalone', person_id, NULL)) AS learners_in_installed_app,
  count() AS answer_events
FROM events
WHERE ((event = 'study_answer_finalized' AND toString(properties.study_mode) NOT IN ('exam', 'challenge'))
       OR event = 'exam_answered')
  AND /* v2 */
  AND toDate(toTimeZone(timestamp, 'Europe/Madrid')) < toStartOfWeek(toDate(toTimeZone(now(), 'Europe/Madrid')), 1)
GROUP BY week ORDER BY week
```

`study_session_activated` (first answer interaction of an attempt) gives the same learners and can be used as a native Trends shortcut ("Weekly active users" of `study_session_activated`), but the union above is the definition.

## 2. Organic acquisition

Distinct visitors and sessions whose session-entry channel is Organic Search (PostHog's `sessions.$channel_type`, computed from the session's entry referrer, UTM and click-id presence, all of which survive sanitisation in reduced form). Two complete, weekday-aligned 28-day periods ending on the last Sunday. Search Console remains the source for impressions and clicks; no PostHog proxy is invented for them.

```sql
SELECT
  if(toDate(toTimeZone($start_timestamp, 'Europe/Madrid')) >= toStartOfWeek(toDate(toTimeZone(now(), 'Europe/Madrid')), 1) - 28,
     'last_28d', 'previous_28d') AS period,
  count() AS organic_sessions,
  uniq(distinct_id) AS organic_visitors
FROM sessions
WHERE $channel_type = 'Organic Search'
  AND toDate(toTimeZone($start_timestamp, 'Europe/Madrid')) >= toStartOfWeek(toDate(toTimeZone(now(), 'Europe/Madrid')), 1) - 56
  AND toDate(toTimeZone($start_timestamp, 'Europe/Madrid')) <  toStartOfWeek(toDate(toTimeZone(now(), 'Europe/Madrid')), 1)
  AND session_id IN (
    SELECT toString(properties.$session_id) FROM events
    WHERE event = '$pageview' AND /* v2 */
  )
GROUP BY period ORDER BY period
```

The `session_id IN (…)` clause applies the production/test-account/v2 filters, which the `sessions` table cannot apply by itself. Checked on legacy data (with the host filter instead of v2): last 28 days 88 organic sessions / 43 visitors, previous 28 days 42 / 37. PostHog also classifies an `AI` channel (12 sessions in the same window); report it next to Organic Search, not inside it.

## 3. First-visit activation

Eligible new visitors (first `$pageview` ever for the device, at least 24 h ago) who submit a first study answer within 24 h, by the channel of that first session.

```sql
SELECT f.channel AS channel,
  count() AS new_visitors,
  countIf(a.first_answer_at >= f.first_seen AND a.first_answer_at <= f.first_seen + INTERVAL 24 HOUR) AS activated_24h,
  round(activated_24h / new_visitors, 3) AS first_visit_activation
FROM (
  SELECT e.person_id AS person_id, e.first_seen AS first_seen, coalesce(s.$channel_type, 'Unknown') AS channel
  FROM (
    SELECT person_id, min(timestamp) AS first_seen, argMin(toString(properties.$session_id), timestamp) AS sid
    FROM events
    WHERE event = '$pageview' AND properties.$host = 'www.cerofallos.es' AND person_id NOT IN COHORT 135145
    GROUP BY person_id
  ) AS e
  LEFT JOIN sessions AS s ON s.session_id = e.sid
) AS f
LEFT JOIN (
  SELECT person_id, min(timestamp) AS first_answer_at FROM events
  WHERE ((event = 'study_answer_finalized' AND toString(properties.study_mode) NOT IN ('exam', 'challenge'))
         OR event = 'exam_answered') AND /* v2 */
  GROUP BY person_id
) AS a ON f.person_id = a.person_id
WHERE f.first_seen >= toDateTime('CUTOVER_UTC') AND f.first_seen < now() - INTERVAL 24 HOUR
GROUP BY channel ORDER BY new_visitors DESC
```

"First ever" deliberately reads pre-cutover page views too, so returning devices are not counted as new at the cutover. Add `toStartOfWeek(toTimeZone(f.first_seen, 'Europe/Madrid'), 1)` to the grouping for a weekly series. Checked with legacy answer events as stand-in for 2026-11-02…12-06: Organic Search 32/52 (61.5%), Direct 13/35, AI 6/10, Paid Search 0/1.

## 4–5. Attempt activation and completion (with inferred abandonment)

Attempt-level, keyed by `attempt_id`, not person-level funnels. Attempts opened in the last 24 h are excluded.

```sql
SELECT study_mode, entry_point,
  count() AS opened,
  countIf(activated) AS activated_attempts,
  countIf(completed) AS completed_attempts,
  countIf(abandoned) AS explicit_abandoned,
  countIf(NOT activated AND NOT completed AND NOT abandoned) AS inferred_opened_not_activated,
  countIf(activated AND NOT completed AND NOT abandoned) AS inferred_activated_not_completed,
  round(activated_attempts / opened, 3) AS attempt_activation,
  round(countIf(activated AND completed) / activated_attempts, 3) AS attempt_completion,
  countIf(activated AND finish_reason = 'submitted') AS completed_submitted,
  countIf(activated AND finish_reason = 'timeout') AS completed_timeout
FROM (
  SELECT toString(properties.attempt_id) AS attempt_id,
    argMin(toString(properties.study_mode), timestamp) AS study_mode,
    argMin(toString(properties.entry_point), timestamp) AS entry_point,
    minIf(timestamp, event = 'study_session_opened') AS opened_at,
    countIf(event = 'study_session_opened') > 0 AS was_opened,
    countIf(event = 'study_session_activated') > 0 AS activated,
    countIf(event = 'study_session_completed') > 0 AS completed,
    countIf(event = 'study_session_abandoned') > 0 AS abandoned,
    anyIf(toString(properties.finish_reason), event = 'study_session_completed') AS finish_reason
  FROM events
  WHERE event IN ('study_session_opened', 'study_session_activated', 'study_session_completed', 'study_session_abandoned') AND /* v2 */
  GROUP BY attempt_id
)
WHERE was_opened AND opened_at < now() - INTERVAL 24 HOUR
GROUP BY study_mode, entry_point ORDER BY opened DESC
```

- **Attempt activation** = distinct activated attempt ids / distinct opened attempt ids, same start cohort. **Attempt completion** = distinct completed / distinct activated attempt ids, same cohort, 24 h maturity. Manual (`submitted`) and `timeout` completions are reported separately; practice-style modes always report `submitted`.
- `inferred_*` columns are inferred abandonment, not observed. They include lost telemetry (offline, blocked requests, tab killed). Label them "inferred" on the dashboard.
- Mini-test attempts open on visibility, so their activation rate is not comparable with full study modes; show `mini_test` separately.

## 6. Learner retention D1 / D7

Cohort = Madrid day of a learner's first v2 activation. D1 = activated again on the next calendar day; D7 = activated on day 7. `returned_within_7d` (any day 1–7) is shown because D7-exact is very sparse at this traffic.

```sql
SELECT toStartOfWeek(cohort_day, 1) AS cohort_week,
  count() AS learners,
  countIf(has(days, cohort_day + 1)) AS returned_d1,
  countIf(has(days, cohort_day + 7)) AS returned_d7,
  countIf(arrayExists(d -> d > cohort_day AND d <= cohort_day + 7, days)) AS returned_within_7d,
  round(returned_d1 / learners, 3) AS d1_retention,
  round(returned_d7 / learners, 3) AS d7_retention
FROM (
  SELECT person_id,
    min(toDate(toTimeZone(timestamp, 'Europe/Madrid'))) AS cohort_day,
    groupUniqArray(toDate(toTimeZone(timestamp, 'Europe/Madrid'))) AS days
  FROM events
  WHERE event = 'study_session_activated' AND /* v2 */
  GROUP BY person_id
)
WHERE cohort_day <= toDate(toTimeZone(now(), 'Europe/Madrid')) - 8
GROUP BY cohort_week ORDER BY cohort_week
```

Because the cohort is "first v2 activation", learners already active before the cutover enter a cohort in the first weeks. Exclude the first two cohort weeks after the cutover, or add `AND person_id NOT IN (SELECT person_id FROM events WHERE event IN ('exam_answered','practice_answered','topic_practice_answered') AND timestamp < toDateTime('CUTOVER_UTC'))` to restrict to genuinely new learners.

Native: Retention, start event `study_session_activated` (first time), return event `study_session_activated`, period Day. This keeps the old "Weekly visitor retention" (page-view based) as a separate, labelled tile; it is visitor retention, not learner retention.

### Returning homepage session activation

Use PostHog SQL with **Filter out internal and test users** on (`filterTestAccounts: true`) so `{filters}` applies the configured exclusions to both events. Keep the project's device-ID exclusions for manual production checks as described in the [consent guide](analytics-consent.md#manual-production-check-owner-about-5-minutes). The report uses consented v2 production traffic in the latest 28 mature Madrid days and leaves the most recent complete day for outcomes to arrive. It uses the SDK's existing session ID. An eligible session has a returning-homepage exposure. A session is activated when any first study answer occurs strictly after its first returning-homepage exposure in the same session. Reloads and further study attempts do not add another session to either count.

```sql
SELECT
  count() AS eligible_sessions,
  countIf(last_activation > first_exposure) AS activated_sessions,
  round(100.0 * countIf(last_activation > first_exposure) / nullIf(count(), 0), 1) AS activation_percent
FROM (
  SELECT
    toString(properties.$session_id) AS sid,
    minIf(timestamp, event = 'returning_homepage_viewed') AS first_exposure,
    maxIf(timestamp, event = 'study_session_activated') AS last_activation
  FROM events
  WHERE timestamp >= now() - INTERVAL 31 DAY
    AND event IN ('returning_homepage_viewed', 'study_session_activated')
    AND properties.schema_version = 2
    AND properties.environment = 'production'
    AND coalesce(toString(properties.$session_id), '') != ''
    AND {filters}
  GROUP BY sid
  HAVING countIf(event = 'returning_homepage_viewed') > 0
)
WHERE toDate(toTimeZone(first_exposure, 'Europe/Madrid')) >= subtractDays(toDate(toTimeZone(now(), 'Europe/Madrid')), 29)
  AND toDate(toTimeZone(first_exposure, 'Europe/Madrid')) < subtractDays(toDate(toTimeZone(now(), 'Europe/Madrid')), 1)
```

Show both counts beside the rate. An empty eligible cohort has an undefined rate. Keep `study_recommendation_clicked` as a separate CTA interaction measure.

## 7. Learning quality

```sql
SELECT toStartOfWeek(toTimeZone(timestamp, 'Europe/Madrid'), 1) AS week,
  toString(properties.study_mode) AS study_mode,
  countIf(event = 'study_answer_finalized') AS final_answers,
  round(countIf(event = 'study_answer_finalized' AND toString(properties.is_correct) = 'true') / final_answers, 3) AS answer_accuracy,
  countIf(event = 'study_session_completed') AS completed_attempts,
  round(countIf(event = 'study_session_completed' AND toString(properties.passed) = 'true')
        / countIf(event = 'study_session_completed' AND properties.passed IS NOT NULL), 3) AS pass_rate,
  round(avgIf(toFloat(properties.unanswered_count) / greatest(toFloat(properties.total), 1), event = 'study_session_completed'), 3) AS unanswered_share,
  round(countIf(event = 'study_session_completed' AND toString(properties.finish_reason) = 'timeout') / greatest(completed_attempts, 1), 3) AS timeout_share,
  quantileIf(0.5)(toFloat(properties.duration_seconds), event = 'study_session_completed') AS median_duration_seconds
FROM events
WHERE event IN ('study_answer_finalized', 'study_session_completed') AND /* v2 */
GROUP BY week, study_mode ORDER BY week, study_mode
```

- Accuracy uses final answers only (`study_answer_finalized`); `exam_answered` counts every selection including changes and must not be used for accuracy.
- `pass_rate` is only meaningful for `exam` and `challenge` (others send no `passed`).
- Add `count(DISTINCT person_id) AS measured_learners` next to every rate.
- By topic or question: replace `study_mode` in the grouping with `toString(properties.topic)` or `toString(properties.question_id)` (filter `event = 'study_answer_finalized'`); hide rows with fewer than 20 final answers.
- Exam pass rate is computed over distinct completed **normal** exams only: filter `study_mode = 'exam'` (challenges are separate).
- Mistakes recovery: `mistakes_review_completed.corrected / reviewed` (legacy, unchanged).
- The boolean comparison idiom (`toString(prop) = 'true'`) was checked on legacy `practice_answered.isCorrect`.

## 8. SEO conversion

Search landing visitors → first study answer within 24 h, same anonymous identity, split into mini-test and full study, by landing path and channel (Organic Search and AI).

Structured landing events (`seo_landing_viewed`) are only emitted by `StudyLandingPage` and `GuidePage` templates. In the last 90 days they covered 6 slugs (39 events), while search sessions also land on `/`, `/resumen-teorico-permiso-b`, `/preguntas-examen-permiso-b`, `/test-permiso-b`, etc. Coverage is therefore **not proven**, so the definition uses the session landing path (sanitised `$pathname` of the session's first page view). `seo_landing_viewed` slugs stay available as a breakdown for template pages. This replaces the hard-coded page lists in the current SEO funnels.

```sql
SELECT landing_path, channel,
  count() AS landing_visitors,
  countIf(full_24h) AS full_study_24h,
  countIf(mini_24h) AS mini_test_24h,
  round(full_study_24h / landing_visitors, 3) AS seo_to_study
FROM (
  SELECT l.pid AS pid, l.landing_path AS landing_path, l.channel AS channel,
    max(a.ts >= l.landed_at AND a.ts <= l.landed_at + INTERVAL 24 HOUR AND NOT a.is_mini) AS full_24h,
    max(a.ts >= l.landed_at AND a.ts <= l.landed_at + INTERVAL 24 HOUR AND a.is_mini) AS mini_24h
  FROM (
    SELECT e.pid AS pid, e.landing_path AS landing_path, s.channel AS channel, min(e.session_start) AS landed_at
    FROM (
      SELECT toString(properties.$session_id) AS sid,
        argMin(person_id, timestamp) AS pid,
        argMin(toString(properties.$pathname), timestamp) AS landing_path,
        min(timestamp) AS session_start
      FROM events
      WHERE event = '$pageview' AND /* v2 */ AND timestamp < now() - INTERVAL 24 HOUR
      GROUP BY sid
    ) AS e
    INNER JOIN (
      SELECT session_id, $channel_type AS channel FROM sessions
      WHERE $start_timestamp >= toDateTime('CUTOVER_UTC')
    ) AS s ON s.session_id = e.sid
    WHERE s.channel IN ('Organic Search', 'AI')
    GROUP BY pid, landing_path, channel
  ) AS l
  LEFT JOIN (
    SELECT person_id AS pid, timestamp AS ts, toString(properties.study_mode) = 'mini_test' AS is_mini
    FROM events
    WHERE ((event = 'study_answer_finalized' AND toString(properties.study_mode) NOT IN ('exam', 'challenge'))
           OR event = 'exam_answered') AND /* v2 */
  ) AS a ON l.pid = a.pid
  GROUP BY pid, landing_path, channel
)
GROUP BY landing_path, channel ORDER BY landing_visitors DESC
```

Do not alias an aggregate as `person_id` in the inner query: PostHog then rejects `person_id NOT IN COHORT` as an aggregate in `WHERE`. Checked on legacy data (2026-11-02…12-06, legacy answer events as stand-in): `/resumen-teorico-permiso-b` Organic 6/16, `/` Organic 10/14, `/test-dgt-permiso-b` AI 4/6.

Attribution of an attempt to an SEO control is separate: `study_session_activated` with `entry_point = 'seo'`. `seo_cta_clicked` by `page`/`target` gives the CTA view.

### 8b. Foreign licence guides (section of the SEO view, not a new dashboard)

Mapping (see [analytics.md](analytics.md) "Foreign licence guides"): 42 editions under `/carnet-extranjero/`, `/en/foreign-driving-licence/`, `/uk/inozemne-vodiiske-posvidchennia/`, `/ar/foreign-driving-licence/`. `seo_landing_viewed` with `page_type = 'guide'` and `slug = '<guide id>-<locale>'` (for example `exchange-cost-en`, `ukraine-uk`). Tools: `tool_started` / `tool_completed` with `tool_id IN ('exchange_document_checklist', 'exchange_cost_calculator')`, `entry_point = 'seo'`. Official CTA: `foreign_guide_official_link_clicked` (`guide_id`, `locale`, `source_id`). Guide family and language come from the slug or the sanitised `$pathname`; they describe the page, not the visitor.

1. **Consented landings by guide and language.** First `$pageview` of the session whose `$pathname` is a foreign guide path, by `pathname` (guide family = last path segment, language = path prefix). Use landings, not raw event counts.
2. **Discovery by channel and landing → study.** Reuse §8's query with the foreign guide prefixes in place of the Organic/AI filter if all channels are wanted (`$channel_type`: Organic Search, Direct, AI, Referral). Report the 24 h first-answer rate separately for the no-agreement and Venezuela guides (where studying is the next step) and for the exchange guides (where most visitors should not need to study).
3. **Tools.** Per `tool_id`: starts, completions (joined on `tool_attempt_id`), completion rate, and median `duration_seconds` only once there are 20 or more completions.

```sql
SELECT toString(s.properties.tool_id) AS tool,
  count() AS starts,
  countIf(c.id != '') AS completions,
  round(completions / starts, 3) AS completion_rate,
  quantileIf(0.5)(c.duration, c.id != '') AS median_seconds
FROM events AS s
LEFT JOIN (
  SELECT toString(properties.tool_attempt_id) AS id, any(toFloat(properties.duration_seconds)) AS duration
  FROM events WHERE event = 'tool_completed' AND /* v2 */ GROUP BY id
) AS c ON c.id = toString(s.properties.tool_attempt_id)
WHERE s.event = 'tool_started' AND /* v2 */
  AND toString(s.properties.tool_id) IN ('exchange_document_checklist', 'exchange_cost_calculator')
GROUP BY tool
```

This query was not run against PostHog for this change (the events do not exist in production yet); check its syntax before saving the insight.

4. **Official CTA clicks** by `guide_id` and `source_id`. A click is not a completed exchange or appointment.
5. **Rules.** v2 production data after the cutover only, test-account cohort excluded; no comparison with pre-consent history. Search Console impressions and clicks are not consent-dependent; PostHog counts are the consented subset, so do not divide one by the other as a rate. At low volume show counts next to every percentage and draw no conclusions from one or two visitors. No retention or plan change is needed.

Synthetic test counts from `e2e/analytics/foreign-guides.spec.ts` (local collector, test build): checklist 2 starts / 2 completions over two attempts after a reset; calculator 1 start / 1 completion (invalid input never completes, later edits in the same attempt do not complete again); 0 events without consent, after withdrawal and under GPC/DNT; 1 official CTA click.

## 9. Referral conversion

Per challenge link (`referral_id`): available → shared → opened, started, completed **by someone other than the origin device**.

```sql
SELECT origin,
  count() AS links_available,
  countIf(shared) AS links_shared,
  countIf(length(arrayFilter(p -> p != origin_person, landers)) > 0) AS links_opened_by_others,
  countIf(length(arrayFilter(p -> p != origin_person, starters)) > 0) AS links_started_by_others,
  countIf(length(arrayFilter(p -> p != origin_person, completers)) > 0) AS links_completed_by_others,
  round(links_shared / links_available, 3) AS share_rate,
  round(links_started_by_others / greatest(links_shared, 1), 3) AS referral_start_per_shared_link
FROM (
  SELECT toString(properties.referral_id) AS referral_id,
    argMinIf(toString(properties.origin), timestamp, event = 'challenge_available') AS origin,
    argMinIf(person_id, timestamp, event = 'challenge_available') AS origin_person,
    countIf(event = 'challenge_available') > 0 AS available,
    countIf(event = 'share_completed') > 0 AS shared,
    groupUniqArrayIf(person_id, event = 'challenge_landing_viewed') AS landers,
    groupUniqArrayIf(person_id, event = 'challenge_test_started') AS starters,
    groupUniqArrayIf(person_id, event = 'challenge_test_completed') AS completers
  FROM events
  WHERE event IN ('challenge_available', 'share_completed', 'challenge_landing_viewed', 'challenge_test_started', 'challenge_test_completed')
    AND properties.referral_id IS NOT NULL AND /* v2 */
  GROUP BY referral_id
)
WHERE available
GROUP BY origin
```

- `share_completed` means the share sheet succeeded or the text was copied, not that anyone received it.
- A link shared outside the browser without the share button (manual copy of the URL bar) has no `share_completed` but can still be opened; that is why "opened by others" is not restricted to shared links.
- Recipients who later become learners: join `starters` to §1.

Recipient side (unique visitors of valid challenge links → activated/completed challenge attempts):

```sql
SELECT
  count(DISTINCT if(event = 'challenge_landing_viewed', person_id, NULL)) AS link_visitors,
  count(DISTINCT if(event = 'challenge_landing_viewed', toString(properties.referral_id), NULL)) AS links_visited,
  count(DISTINCT if(event = 'study_session_activated', person_id, NULL)) AS visitors_activated_challenge,
  count(DISTINCT if(event = 'study_session_completed', person_id, NULL)) AS visitors_completed_challenge,
  count(DISTINCT if(event = 'study_session_activated', toString(properties.attempt_id), NULL)) AS activated_challenge_attempts,
  count(DISTINCT if(event = 'study_session_completed', toString(properties.attempt_id), NULL)) AS completed_challenge_attempts
FROM events
WHERE (event = 'challenge_landing_viewed'
       OR (event IN ('study_session_activated', 'study_session_completed') AND toString(properties.study_mode) = 'challenge'))
  AND /* v2 */
```

Share success per click: `share_completed / share_clicked` by `share_attempt_id` (one terminal event per click), with `share_cancelled` and `share_failed` (by `failure_category`) alongside.

Evidence of the old readiness bug: `challenge_landing_viewed` does not exist at all in the project's event taxonomy, although `challenge_test_started` (2) and `challenge_test_completed` (1) do. The landing event fires on mount, before PostHog was initialised, and was silently dropped. Legacy challenge funnels therefore have no first step.

Share outcome tile (replaces "Result sharing: attempts vs completed"): Trends of `share_clicked`, `share_completed`, `share_cancelled`, `share_failed` (breakdown `failure_category`), or per `share_attempt_id`.

## 10. PWA adoption

```sql
SELECT toStartOfWeek(toTimeZone(timestamp, 'Europe/Madrid'), 1) AS week,
  toString(properties.platform) AS platform,
  countIf(event = 'pwa_install_prompt_shown') AS prompts_shown,
  countIf(event = 'pwa_install_cta_clicked') AS cta_clicked,
  countIf(event = 'pwa_install_prompt_accepted') AS browser_prompt_accepted,
  countIf(event = 'pwa_install_prompt_dismissed' AND toString(properties.dismissal_type) = 'browser') AS browser_prompt_dismissed,
  countIf(event = 'pwa_install_prompt_dismissed' AND toString(properties.dismissal_type) = 'in_app') AS in_app_dismissed,
  countIf(event = 'pwa_install_confirmed') AS installs_confirmed,
  uniqIf(person_id, event = 'pwa_launched') AS standalone_launchers
FROM events
WHERE event IN ('pwa_install_prompt_shown', 'pwa_install_cta_clicked', 'pwa_install_prompt_accepted',
                'pwa_install_prompt_dismissed', 'pwa_install_confirmed', 'pwa_launched') AND /* v2 */
GROUP BY week, platform ORDER BY week, platform
```

Standalone active learners by platform: the WAL query of §1 with `toString(properties.$os) AS platform` added to the grouping and `properties.display_mode = 'standalone'`. Adoption = `learners_in_installed_app / weekly_active_learners`. Accepted ≠ installed; iOS never confirms installs, so iOS adoption is only visible through standalone use.

## 11. Existing dashboards: what to do with each tile

Read-only inventory on 2026-12-10. Keep legacy tiles for history with an explicit label; add v2 tiles next to them. Do not edit an old tile's events in place, which would silently change what its history shows.

| Dashboard / insight | Current definition | Action |
| --- | --- | --- |
| Growth · `LU9TNlfB` Search visitors over time | DAU of `$pageview` with `$search_engine` set | Keep (works after cutover; GPC/DNT browsers drop out). Add §2. |
| Growth · `R2TIAUhE` New SEO landing views | `$pageview` with fixed regex of 10 SEO paths | Keep, label "fixed list". Replace in practice by §8. |
| Growth · `5XZwFoAI` New SEO landing visitors by page | Same fixed regex, DAU | As above. |
| Growth · `7YynU2Pd` SEO CTA clicks | `seo_cta_clicked` total | Keep. From the cutover `page`/`target` are route labels (`/test-senales`, not `test-senales`); add `schema_version = 2` when breaking down. |
| Growth · `uBoXcRHn` / Analytics basics · Exam completion funnel | Person-level funnel `exam_started` → `exam_completed` | Label "legacy, person-level". Replace with §4–5 (`study_mode = exam`). Expect `exam_started` to rise at cutover because direct-load starts are no longer lost. |
| Growth · `Hd4eVv3v` Result sharing | `share_clicked` vs `share_completed` | Keep; add `share_cancelled`, `share_failed` (§9). |
| Growth · `iCVN69W1` Weekly visitor retention | `$pageview` first-time retention | Keep, label "visitor retention". Add §6 learner retention. |
| Growth · `z04qI0nX` PWA install prompt shown | `pwa_install_prompt_shown` | Keep (canonical name continues). Add §10. |
| Growth · `qakRGocJ` Challenge activity | `challenge_created`, `challenge_test_started`, `challenge_test_completed` | Rename the "Created" series to "Challenge link generated (automatic, not a share)". Add §9. |
| Growth · `kygfW2c0` SEO mini-tests started | `seo_mini_test_started` (first answer) | Keep (meaning unchanged). Add mini-test opened/activated from §4–5. |
| SEO→estudio · `xXKrTZcR`, `RsRJ2ivA`, `3DWb6y3N`, `i0krDPsD` | Person-level 7-day funnels from `$pageview` on a fixed path list | Label "legacy". Replace with §8 (session-level, all landing paths) and entry-point split of §4–5. |
| Analytics basics · `0moREZ8t` Result sharing rate | `result_copied` | **Already broken**: `result_copied` has had no events in 90 days and is now retired. Replace with §9 share tile. |
| Analytics basics · `imJXmrjA` Session completions | Started vs completed totals per mode | Keep as legacy; replace with §4–5 by `study_mode`. |
| Analytics basics · `sk84xO2A` Unique active users per day | DAU of start events | Replace with §1 (activation-based, weekly). Start-based DAU rises at cutover for a technical reason. |
| Analytics basics · `if8Bw53B` Study mode starts over time | Start totals per mode | Keep as legacy; add `study_session_activated` by `study_mode`. |

Suggested new dashboard "Producto v2" with tiles in this order: §1 WAL, §2 organic acquisition, §3 first-visit activation, §4–5 attempt activation/completion by mode, §6 retention, §7 learning quality, §8 SEO conversion, §9 referral, §10 PWA. Add a text tile with the cutover date and "v2 tiles start at the cutover; do not compare absolute counts across it (start events no longer lost; GPC/DNT and preview traffic excluded; web vitals removed)".

## 12. Cutover and verification (after an approved deployment)

0. Collection is off by default. The cutover is the first production deployment built with `ANALYTICS_PRODUCTION_COLLECTION=approved`, which requires an approved consent and persistence policy first ([analytics-consent-proposal.md](analytics-consent-proposal.md)). Deploying this branch without it produces **no** analytics, so expect a gap in all series between that deployment and the approved one.
1. Record the instant (UTC) when approved collection goes live as `CUTOVER_UTC` in the dashboard text tile.
2. In PostHog "Activity" / live events, with an ordinary browser on `www.cerofallos.es`, check:
   - a `$pageview` has `schema_version = 2`, `environment = production`, `$current_url` without query string, no `$title`, no `$geoip_*`;
   - one `/test` run yields `study_session_opened`, `study_session_activated`, one `study_answer_finalized` per answered question, `study_session_completed`, `exam_summary_viewed`, all with the same `attempt_id`;
   - visiting `/acceder` produces nothing;
   - no `$web_vitals` arrive.
   This is real production traffic from the owner's device and needs the owner's go-ahead; tag the device into the test-account cohort first.
3. Run §4–5 after 24 h and check there are no attempts with both completed and abandoned, and none with more than one completion.
4. Apply §11 dashboard changes.
5. Project-level session recording, console logs, web vitals, heatmaps, autocapture and the GeoIP transformation: switched off by the owner on 2026-12-10. Keep them off.
