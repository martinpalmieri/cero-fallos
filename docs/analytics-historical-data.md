# Historical analytics data — read-only assessment and remediation proposal

Date: 2026-12-10. PostHog project 184321 (EU). Every query below was read-only (HogQL via the PostHog API). **Nothing was deleted or changed.** Counts cover the project's whole history: 87,364 events from 1,655 devices since 2026-05-21, with 2 person profiles. The proposal needs the owner's decision.

**Re-checked 2026-12-10 at production activation:** counts unchanged; no event after 13:01 UTC; additionally 0 e-mail addresses or auth parameters in URLs, 0 `$ip`, 0 person profiles with e-mail (both profiles still carry `$geoip_*`; one is marked internal). Still nothing deleted; options 2–4 below remain the owner's decision.

## Findings

| # | Data | Events | Fields | Sensitivity |
| --- | --- | --- | --- | --- |
| H1 | Private-route context | 5 (`$web_vitals`, 2026-12-06 14:16 → 12-07 09:07 UTC) | `$current_url`/`$pathname` on `/acceder` (1) and `/mi-carnet` (4) | High: contradicts the privacy notice. Shows the device visited the account area, with no account data. |
| H2 | Raw challenge URLs `/reto/<token>` | 21 (`exam_answered` 12, `$web_vitals` 3, `$pageview` 2, `challenge_test_started` 2, `challenge_test_completed` 1, `challenge_created` 1) | `$current_url`, `$pathname`, `$referrer` | Medium: the token encodes question ids, the wrong count and the duration, and links the challenger's result to the recipient. No identity. |
| H3 | Fine location | 87,361 with coordinates and country; 68,966 with city; 68,729 with postcode. 2 person profiles also carry GeoIP properties | `$geoip_city_name`, `$geoip_postal_code`, `$geoip_latitude/longitude` and others | Medium: derived from IP at ingestion. The IP itself is not stored (`anonymize_ips` on; 0 events with `$ip`). Not needed by any metric. |
| H4 | Advertising click ids in URLs and properties | 40,808 events with a click-id property; 11,068 with a click id in `$current_url` (`gclid` 10,925, `gbraid` 5,492, `gad_source`/`gad_campaignid` 11,059) | `gclid`, `gbraid`, `$session_entry_gclid`, `$current_url` | Low–medium: per-click identifiers that Google can join to an ad click. Only their presence is needed. |
| H5 | Query strings in URLs | 14,957 events: mostly H4 click ids and `utm_source`; `session=<epoch ms>` (2,966; the practice retry timestamp); 12 with in-app-browser parameters (`loader_name`, `sec_link_scene`, …) | `$current_url` | Low, apart from H4 |
| H6 | Page titles | 1,386 | `title` | Low: titles are public page titles, but include challenge result text on `/reto` pages |
| H7 | Search keywords | 0 | `utm_term`, `ph_keyword` | None found |
| H8 | Session recordings | 0 sessions | — | None. The owner switched the project-level recording opt-in off on 2026-12-10 |

Checks that found nothing: person properties with private paths (0) or raw challenge URLs (0); search terms (0); recordings (0).

## Why it happened

- H1: project-level remote config enabled web vitals. The client had no `before_send` filter. Fixed in this branch: events are allowlisted, nothing is sent on private routes, and performance capture is off.
- H2, H5, H6: raw URLs and titles were sent as-is. Fixed in this branch: sanitised URLs, no titles.
- H3: PostHog's GeoIP enrichment runs at ingestion. This branch sends `$geoip_disable: true` on every event. The owner switched the project-level GeoIP transformation off on 2026-12-10.
- H4: click ids came from paid campaign landing URLs. This branch keeps only `"redacted"` as a presence marker.

## Remediation options (owner decision; none executed)

1. **Stop new collection first.** Merge this branch, then keep the collection gate off until the consent decision ([analytics-consent-proposal.md](analytics-consent-proposal.md)). Independently of the gate, switch off in PostHog project settings: web vitals and performance autocapture, session recording, console log capture, heatmaps, and the GeoIP transformation (Data pipeline). These are live settings; this branch did not change them. **Done by the owner on 2026-12-10** (autocapture too); "Discard client IP data" stays on. Only the historical data remains.
2. **H1 (5 events): delete.** They're the only events that break the privacy notice. PostHog can only delete by person, or by query through support. For anonymous events, the documented route is to give the distinct id a person profile with a server-side `$set` and then bulk-delete that person with `delete_events: true`. That would delete **all** events from those devices, not only the 5. The narrower route is to ask PostHog support to delete events matching `event = '$web_vitals' AND properties.$pathname IN ('/acceder','/mi-carnet')` in project 184321 (expected match: 5). Source: [PostHog data storage docs](https://posthog.com/docs/privacy/data-storage). Deletions run asynchronously and survive in backups for about two weeks.
3. **H2 (21 events): delete through support,** using `match($current_url, '/reto/[A-Za-z0-9_%-]{8,}')` (expected 21), or accept them until retention expiry. Even if kept, dashboards from the cutover on use `/reto/:id`.
4. **H3, H4, H5, H6 (most of the history): don't mass-delete.** Deleting 87k events would remove all historical baselines. Instead:
   - set a **data retention period** in the PostHog organisation settings (for example 13 months, matching the consent proposal), so the history expires. PostHog deletes a whole calendar month once every event in it has expired, so an event can outlive the period by up to about two months;
   - restrict who can view raw events in the project (members/roles) until it expires;
   - don't export this history to other tools;
   - for the 2 person profiles, remove the `$geoip_*` person properties or delete those persons if they are test identities.
5. **Document** the incident (H1) and the remediation decision in `docs/security-audit.md` once decided.

## Queries used

```sql
-- H1 private-route context (any URL-bearing field)
SELECT event, count(), min(timestamp), max(timestamp) FROM events
WHERE match(concat(coalesce(toString(properties.$current_url), ''), ' ', coalesce(toString(properties.$pathname), ''), ' ',
  coalesce(toString(properties.$referrer), ''), ' ', coalesce(toString(properties.$prev_pageview_pathname), ''), ' ',
  coalesce(toString(properties.$session_entry_url), '')), '(?i)/(acceder|cuenta|mi-carnet|api/account)([/?#]|$| )')
GROUP BY event

-- H2–H7 counts
SELECT countIf(match(concat(...same URL fields...), '/reto/[A-Za-z0-9_%-]{8,}')) AS raw_challenge,
  countIf(match(coalesce(toString(properties.$current_url), ''), '[?#]')) AS url_with_query_or_fragment,
  countIf(properties.$geoip_city_name IS NOT NULL OR properties.$geoip_postal_code IS NOT NULL OR properties.$geoip_latitude IS NOT NULL) AS fine_location,
  countIf(properties.title IS NOT NULL) AS with_title,
  countIf(coalesce(toString(properties.gclid), '') != '' OR coalesce(toString(properties.fbclid), '') != '' OR coalesce(toString(properties.$session_entry_gclid), '') != '') AS with_click_ids,
  count() AS total, min(timestamp) AS oldest
FROM events

-- H5 parameter names only (values not read)
SELECT param, count() FROM (SELECT arrayJoin(extractAll(coalesce(toString(properties.$current_url), ''), '[?&]([A-Za-z0-9_]+)=')) AS param
  FROM events WHERE match(coalesce(toString(properties.$current_url), ''), '[?]')) GROUP BY param ORDER BY count() DESC

-- Person properties and recordings
SELECT count(), countIf(match(toString(properties), '(?i)/(acceder|cuenta|mi-carnet)')), countIf(match(toString(properties), '/reto/[A-Za-z0-9_-]{8,}')) FROM persons
SELECT count(DISTINCT session_id) FROM session_replay_events
```
