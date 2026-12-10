# Analytics consent and persistence — proposal

Status: **Option A approved by the owner on 2026-12-10 and implemented** in the consent PR; see [analytics-consent.md](analytics-consent.md) for what was built (it differs from the sketch below in details: the record key is `cero-fallos:analytics-consent`, choices last 12 months, and withdrawal does not use `opt_out_capturing()`, which would itself write to storage). The text below is kept as the original proposal. It is not legal advice and not an approval.

## Current state (this branch)

- **Gate.** Production builds send nothing to PostHog or to Vercel Web Analytics unless the build has `ANALYTICS_PRODUCTION_COLLECTION=approved` (server-side Vercel environment variable, mapped in `next.config.ts`). Any other value, or no value, keeps both tools off. While the gate is off, PostHog is never initialised, so no cookie or `localStorage` identifier is created, and the Vercel script is never loaded. Previews and development builds never collect, whatever the gate says.
- **Browser signals.** Global Privacy Control and Do Not Track switch analytics off. This is **in addition to** consent, not a substitute: a browser without these signals has not consented to anything.
- **Persistence when enabled.** posthog-js would use `localStorage+cookie` (`ph_<token>_posthog`) holding a random device id, session id and SDK state. That is the behaviour before this branch, and the reason the gate exists.
- **No consent banner** and no consent record exist on the site today.

Turning the gate on without one of the options below reproduces the pre-existing situation: an analytics identifier stored on the device without consent.

## Why it matters

Spain's LSSI-CE art. 22.2 (ePrivacy) requires informed consent to store or read information on a user's device unless the storage is strictly necessary for a service the user asked for. Audience measurement is generally not treated as strictly necessary under the AEPD's cookie guidance, which follows the EDPB. The GDPR then applies to any personal data processed, such as pseudonymous device ids or IP-derived data. The owner should confirm the conclusion with legal advice.

## Options

| | A. Consent banner, opt-in (recommended) | B. Memory-only, no device storage | C. Server-side aggregates only |
| --- | --- | --- | --- |
| What runs before a choice | Nothing (gate logic as today) | PostHog with `persistence: "memory"` | Nothing in the browser |
| Device storage | Only after "Aceptar"; a consent record (`cf_analytics_consent=granted\|denied`, v1, date) in `localStorage` | None | None |
| Learner metrics | All of `analytics-dashboard.md` for consenting users | Per page load only: no WAL, retention or first-visit activation, because there is no stable id | Counts only (attempts, completions) |
| Legal risk | Low if banner is compliant | Lower, but still processing; needs review | Lowest |
| Effort | Small: banner component, consent helper, `opt_in_capturing()` call, privacy notice text | Very small: one config value | Medium: new endpoint and storage |
| Bias | Consenting users only; publish the consent rate | Undercounts returning users | None for counts |

### A. Minimal compliant implementation

1. Keep the production gate as the master switch.
2. Add a small, accessible banner on public pages only (never on `/acceder`, `/cuenta`, `/mi-carnet`). It needs "Aceptar" and "Rechazar" with equal prominence, a link to `/privacidad`, and no pre-ticked boxes or dark patterns.
3. Before a choice, or after "Rechazar", nothing is sent and PostHog is not initialised. After "Aceptar", call `initAnalytics()`. The existing readiness queue only holds events from the current page view, with a 30 s TTL, so nothing from before consent is backfilled beyond that page.
4. Store the choice as `cf_analytics_consent` with a version and date, and ask again after 13 months or when the version changes. "Rechazar" stores only the refusal.
5. Provide a footer link "Preferencias de analítica" that can withdraw consent at any time. Withdrawing calls `posthog.opt_out_capturing()` and `posthog.reset()`, and clears the `ph_*` cookie and `localStorage` keys.
6. GPC/DNT still switch analytics off. Optionally the banner can be skipped for those browsers, since the answer is already "no".
7. Update `/privacidad`. It must name the processors (PostHog EU, Vercel), the purpose, retention, the fact that no account linking happens, and how to withdraw.
8. Set the PostHog data retention to the shortest period the dashboards need (13 months for seasonal comparison) and record it in the notice.
9. Vercel Web Analytics should follow the same consent. It is cookieless, but it still processes IP and user agent to build its daily hash, so treat it the same way unless legal review clears it.

No new dependency is needed. The estimate is about 150 lines plus tests: a banner component, a consent helper and wiring in `PostHogProvider` and `PublicAnalytics`.

### B. Memory persistence (fallback if no banner is wanted)

Set `persistence: "memory"` and `disable_persistence: true`. No identifier survives a reload, so the north-star and retention metrics become impossible. Count only attempts, completions and outcomes per page load. Legal review still has to confirm the processing basis.

## Decisions needed from the owner

1. Choose A, B or C, or keep collection off.
2. Approve the banner wording and the privacy notice update. The legal text should be reviewed outside this repository.
3. Set the retention period in PostHog.
4. After approval: implement the option in its own PR, then set `ANALYTICS_PRODUCTION_COLLECTION=approved` in Vercel Production, and only then deploy.
