# 90-day growth plan

Prepared: 11 December 2026. Nothing here is implemented. Every step that changes the site, sends an outside message or touches a live setting needs Martín's approval first.

**Purpose:** find out within 90 days whether Cero Fallos can attract and keep real learners without paid traffic. The answer may be no. The plan is built so that a "no" is recognisable at day 60 and certain at day 90.

**Dates:** day 0 = Monday 14 December 2026 · day 30 = 13 January 2027 · day 60 = 12 February 2027 · day 90 = 14 March 2027.

**Seasonality (assumption, not checked):** late December is probably a low period for exam preparation, and January a high one. Check Google Trends (free) for `test dgt` and `examen teorico` over 5 years before reading the day-30 numbers, and compare periods year on year in Search Console where possible.

## Three actions to take immediately

| # | Action | Owner | Time | Why now |
| --- | --- | --- | --- | --- |
| 1 | **Search Console and Bing baseline** (opportunity 1): confirm the property, check sitemap and coverage, export 16 months of query and page data, request indexing for the resumen page, the 10 study pages and the four guide hubs, and add Bing | Martín (needs his Google login) | ~1 h | Every later decision depends on it. It is also the only consent-independent source now |
| 2 | **Upgrade `/resumen-teorico-permiso-b`** (opportunity 2): embed the existing mini test, add a review date and sources line, link topic blocks to the study pages, and state "explicaciones gratis sin registro". Same URL, H1 and canonical | Agent, after approval; Martín reviews | ~1 day | It is the only content page with proven demand (77 organic sessions since September) |
| 3 | **Freeze PLG feature work** (opportunity 7): no more work on challenges, share copy, install prompt or game until the day-30 data is read | Martín (decision) | 0 | It frees the time the content work needs |

## 30-day sprint (14 Dec 2026 → 13 Jan 2027)

| Week | Work | Output |
| --- | --- | --- |
| 1 | Actions 1–3. Fill the **baseline table** below from Search Console (28 days ending 13 Dec) and from the first v2 week in PostHog | Baseline recorded |
| 1–2 | Write the **"examen teórico por libre"** guide (opportunity 3). Owner checks the facts against the DGT sede and BOE | One page, approved, deployed |
| 2–3 | Extend the **failing guide** (opportunity 4) with what happens after a fail and how to change method | One updated page |
| 2 | **Re-link the 10 study pages** from the resumen page and topic pages (opportunity 5) | Internal links only |
| 2–4 | **Community answers** (opportunity 6): at most 3 a week, by hand, disclosed, chosen from the existing monitoring | A private log of threads and replies |
| 3–4 | **Foreign-guide outreach** (opportunity 9): 20 personal emails, approved by Martín before sending | A private log of contacts and replies |
| 4 | Read the **day-30 checkpoint** | A short note in this folder |

Not in the 30 days: consolidating head-term pages (11), video (13), school interviews (14), English (15). The video test (13) can start in week 3 if Martín wants to put about 3 hours a week into it. It is the only item aimed at people who are not searching yet.

### Day-30 checkpoint (13 January 2027)

These are not targets. They are checks that the work is live and measurable:

- [ ] The baseline table is filled.
- [ ] The resumen upgrade, the por-libre guide and the failing-guide update are deployed and indexed (Search Console URL inspection).
- [ ] The v2 dashboard ([analytics-dashboard.md](../../analytics-dashboard.md)) shows WAL, activation and organic sessions with at least 2 complete weeks of data.
- [ ] Sharing has 30 days of v2 data. **Decide:** keep sharing only if `share_completed / exam_summary_viewed` ≥ 5 % and there is at least one non-internal `challenge_test_started` a week. Otherwise stop working on it. Removing it is a separate decision.

## 60-day evaluation (12 February 2027)

Compare 28-day windows (Search Console) and 4-week rolling windows (PostHog) against the baseline.

| Question | Data | Action if yes | Action if no |
| --- | --- | --- | --- |
| Did the new or updated pages earn impressions? (≥100 non-brand impressions a week for at least one of resumen, por libre, failing guide) | Search Console | Keep going. Write at most one more guide in the same pattern (failing → method, or canje-country questions where impressions show up) | Stop writing new guides. Put the time into distribution (9, 12, 13) |
| Did readers become learners? (guide or resumen landings → `study_session_activated` ≥ 30 %) | PostHog v2 (consent-sampled) | No change | Rework the CTA and embedded practice on those pages, then stop |
| Are head-term pages splitting impressions? | Search Console, queries × pages | Decide on consolidation (opportunity 11) | Leave them alone |
| Did community answers or outreach produce links or visits? | Private logs, referral sessions | Continue at the same low rate | Stop |
| Video (if started): median views ≥ 300 and ≥ 10 tracked visits after 12 videos? | Platform analytics, UTM sessions | Continue to day 90 | Stop |

## 90-day decision point (14 March 2027)

### Minimal KPI set

| KPI | Definition | Source | Why |
| --- | --- | --- | --- |
| **A1 Non-brand organic clicks** | Google clicks in 28 days, excluding queries containing "cero fallos", "cerofallos" or "cero fallo" | Search Console | Acquisition, consent-independent |
| **A2 Non-brand impressions on target pages** | 28-day impressions for the resumen page, the por-libre guide, the failing guide and the 10 study pages | Search Console | Early signal before clicks |
| **B1 Activation** | Share of v2 sessions with `$pageview` that reach `study_session_activated`, organic entry only. Report the count next to the rate | PostHog v2 | Visitors becoming learners |
| **R1 Weekly active learners (WAL)** | As defined in [analytics-dashboard.md](../../analytics-dashboard.md) §1. 4-week rolling average | PostHog v2 | The north star |
| **R2 14-day return** | Of learners activated for the first time, the share active again 2–14 days later | PostHog v2 | Retention |
| Watch only: **S1 Share rate** | `share_completed / exam_summary_viewed` | PostHog v2 | Confirms or retires the PLG loop |

PostHog figures are **consent-sampled from 2026-12-10**. Compare them only with each other (v2 vs v2), never with earlier periods. Show counts next to every rate. At current volumes one learner moves a weekly rate by several points.

### Baseline to fill in during week 1

| KPI | Baseline window | Value |
| --- | --- | --- |
| A1 | 28 days ending 13 Dec 2026 | _to fill from Search Console_ |
| A2 | same | _to fill_ |
| B1 | first 2 complete v2 weeks | _to fill_ |
| R1 | first 2 complete v2 weeks | _to fill_ |
| R2 | learners first activated in the first 2 v2 weeks | _to fill (mature after 14 days)_ |

For context only (legacy, unconsented, includes internal devices, not comparable): about 70 organic search sessions a month from September to November; 299 active devices in that quarter; 48 of them active on 2 or more days (PostHog). Vercel: 67 visitors from google.com in the 30 days to 11 December.

### Decision criteria

The thresholds are **my proposal for a decision rule**, not forecasts. Martín should agree or change them in week 1, **before** seeing results.

**Invest further** (more content in the same pattern, plus possibly the English validation in opportunity 15). All of these must hold:

- A1 over the 28 days ending 14 March is **at least 2× the baseline**, and
- at least **two** target pages have an average position of 10 or better for a non-brand query with 50 or more impressions in 28 days, and
- B1 is **≥ 35 %**, and
- R1's 4-week average is **at least 1.5× the first two v2 weeks**, with R2 **≥ 15 %**.

**Stop growth investment** (keep the site running as it is, make no more growth work or features until something external changes). Any of these:

- A1 is **under 1.3× the baseline**, and no target page reached 100 non-brand impressions a week, or
- R1 is flat or falling, and R2 is **under 10 %**, despite the content and distribution work being done on time.

**In between:** continue only the one activity that moved its KPI (for example community answers or video) for another 60 days, and stop everything else.

**Conditions that make the result invalid:** the 30-day work did not ship, Search Console was not set up, or the measurement broke. In that case, extend by 30 days instead of deciding.

## What the plan deliberately does not do

- No new features, accounts, school partnerships, widgets, translations or games.
- No mass-generated pages and no blog feed.
- No automated or undisclosed community posting.
- No change to the question bank or to Wave C work.
- No spending.

## Notes for whoever implements

- Keep Search Console exports and community or outreach logs **out of the public repository**. Query data can contain personal or sensitive search terms, and the outreach log has contact names. Use a private location.
- Content changes touch SEO-sensitive routes. Follow the live-site checklist in [AGENTS.md](../../../AGENTS.md): no URL, canonical or H1 changes on ranking pages, bump `siteContentLastModified` or page-specific `lastmod`, and run `pnpm lint` and `pnpm build`.
- Any new guide uses the facts-and-sources pattern of the foreign-licence guides (`lib/foreign-licences/facts.ts`, `sources.ts`): the fee amount sits in one place, with a review date and the official source.
