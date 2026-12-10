# Mi Carnet — measurement proposal (design only)

Status: proposal. **Not approved instrumentation.** This change adds no capture calls, no dormant tracking code, no identity joins and no account identifiers for Mi Carnet, and changes neither the privacy notice nor the rollout. Private routes (`/acceder`, `/cuenta`, `/mi-carnet`, `/api/account`) stay fully excluded from PostHog by the v2 client (see [analytics.md](analytics.md) §3), and that exclusion is covered by unit and browser tests.

## 1. What we want to learn

For the guided onboarding and tracker redesign: do people who start onboarding finish it, do they record their first journey and entries, do saves fail, and do they come back.

## 2. Preferred order of methods

1. **Qualitative pilot feedback first.** Stage 1–2 has at most a handful of owner-approved users. Short structured interviews or a voluntary feedback form answer "where did you get stuck?" better than events at this scale, and collect nothing automatically.
2. **Internal aggregate metrics from our own database**, computed server-side and reported only as counts, never exported per user. Examples: number of profiles with ≥1 journey; journeys with ≥1 entry; entries created per week; profiles active in the last 7/28 days (`updated_at`); save errors counted by a server-side counter by category. No third party, nothing leaves Supabase, no new identifier. Thresholds: suppress any cell below 5.
3. **Product analytics events (PostHog)** only if 1–2 cannot answer a specific question, and only after §4.

## 3. Candidate events (if ever approved)

| Candidate | Would mean | Allowed properties (sketch) | Never |
| --- | --- | --- | --- |
| `mi_carnet_onboarding_started` | Onboarding step 1 shown | `schema_version`, `environment` | user/journey ids, email |
| `mi_carnet_onboarding_step_completed` | A step submitted | `step` (enum) | values entered |
| `mi_carnet_onboarding_completed` | Last step submitted | `steps_count` | — |
| `mi_carnet_onboarding_abandoned` | Explicit "exit onboarding" confirmed | `step` | unload-based guesses |
| `mi_carnet_journey_created` | First/next journey saved | `journey_count_bucket` (1, 2–3, 4+) | journey id, licence type dates/results, driving school |
| `mi_carnet_entry_created` / `_updated` | Entry saved | `entry_kind` (enum) | amounts/expenses, dates, documents, free text |
| `mi_carnet_save_failed` | Save rejected | `failure_category` (enum: `network`, `validation`, `conflict`, `server`) | error text, stack, payload |
| `mi_carnet_returned` | Authenticated return after ≥24 h | `days_since_last_bucket` | exact timestamps |

All would be anonymous, not linked to the account (`identify` never called, no Supabase id, no hashed email), and use a separate analytics identity from public study analytics so private usage cannot be joined with study behaviour.

## 4. Required before any private-usage measurement

- **Permission/consent:** an explicit, granular opt-in shown inside Mi Carnet (off by default), withdrawable at any time, recorded server-side. No measurement before opt-in, no inference from public analytics.
- **Privacy review:** legal basis, DPIA-style assessment of whether event timing alone reveals licence progress; processor terms for PostHog (EU region) covering account-area data; update of the privacy notice **before** any capture.
- **Retention:** event retention limited (e.g. 12 months) and documented; aggregate counts kept longer only if non-identifying.
- **Deletion:** account deletion must also delete or orphan any analytics identity for that account (requires storing a mapping or using a per-account random analytics id that is destroyed on deletion); the export must list it.
- **Engineering:** the private-route block in `before_send` stays; Mi Carnet events would need an explicit, separately reviewed allowlist entry and their own tests proving nothing personal is sent.
- **Rollout:** gated behind the existing rollout flag and approved separately from public registration.

## 5. Observatory contributions

Any future "observatory" (community statistics on pass rates, waiting times, costs) requires a separate, voluntary, explicit consent per contribution. It must not be sourced from PostHog and must never be inferred from private journeys.
