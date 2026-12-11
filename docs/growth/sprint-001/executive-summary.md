# Growth Sprint 01: executive summary

11 December 2026. Research and planning only. Nothing was implemented, deployed or changed in PostHog, Vercel or production. Amended the same day after Martín's review: the direction is approved with eight amendments, reflected in all six files.

## The position, plainly

- **Cero Fallos has about 35–45 visitors a week and about 70 organic search visits a month** (Vercel, last 30 days; PostHog, September to November). Organic search has been **flat since September**, even though 10 study pages and an SEO update shipped in October and November.
- **The traffic in May and June was bought.** About 950 paid-search sessions and roughly 11,000 events carrying Google Ads click ids. When the ads stopped in July, activity fell by about 85 %. Those months are not evidence of traction.
- **One page does the work.** `/resumen-teorico-permiso-b` brings about 30 % of organic entries. The eight "test DGT / examen DGT" landing pages and the three guides, all live since May, bring almost nothing. The 10 study pages (live since 24 November) and the foreign-licence guides (since 11 December) are too new to judge. Cero Fallos is not on Google's first page for any of 20 non-brand queries checked on google.es.
- **Provisional** (legacy instrumentation gaps, internal devices included):
  - **People who arrive do try it.** About half of organic sessions started a study mode (138 of 261), which is an upper bound. Volume looks like the problem, not activation.
  - **Retention looks thin.** In September to November, 48 of 299 devices came back on a second day, and 14 completed three or more exams.
  - **Sharing shows no effect so far.** Since September: 6 share clicks, 2 completed shares, 1 challenge attempt and no challenge landing view, plus 1 app install from 36 prompts. The challenge loop is only 17 days old.
- **The decision data is missing.** There are no Search Console numbers anywhere. Since 10 December website analytics only count visitors who consent. Search Console measures Google Search impressions and clicks independently of that consent. It does not count every visitor, and it hides anonymised queries.

## What competitors show

- Head terms ("test DGT", "examen teórico", "simulacro") belong to the **DGT itself (which offers free official tests)**, Practicatest and Todotest, plus about ten new 2026 sites. More landing pages will not change that. Cero Fallos' bank (732 questions) is a tenth of what competitors advertise. A size race can't be won.
- Pass-rate and school-directory pages are saturated (dgtexamen.es, autoescuelas.fyi, driveiq.es, Zonauto). That is the programmatic model this sprint rules out.
- B2B is slow and occupied. PracticaVial reports 27 schools in its first year. CarnetYa (leads) and IAMESS (software) already sell to schools.
- **The opening:** questions about the exam *process* and about *failing* are won by ordinary pages from small driving-school blogs. Practicatest gates explanations behind signup, and Cero Fallos doesn't.

## What learners need and don't get from Cero Fallos

The most frequent recent need (five r/askspain threads in the last 2–10 months, plus Google "People also ask") is **sitting the theory exam "por libre"**: steps, fee, documents, appointment, and where to practise for free. Close behind is **"he suspendido otra vez"**: what happens now, and how to study differently ("250 tests and I still can't pass"). Cero Fallos has no public page for the first and only the rules for the second, yet its free explanations and mistakes review are exactly the answer to both.

## Recommendation

**Adopted hypothesis: the independent learner.** Cero Fallos grows by serving people preparing on their own, with free theory preparation, sourced explanations, no mandatory registration and a meaningful mistakes review. Make fewer, better pages and get the existing work in front of people. Speculative feature development stays frozen.

**Adopted priority order:** Search Console → resumen page → por libre guide → failed-exam guide → internal linking → distribution of existing resources.

**Three actions now:**

1. **Search Console and Bing baseline** (Martín, about 1 hour). Without it, nothing below can be judged.
2. **Upgrade `/resumen-teorico-permiso-b`**: embed the existing mini test, add a review date, and link to the study pages (about 1 day, same URL).
3. **Freeze work on sharing, challenges, the install prompt and the game** until 30 days of v2 data are in.

**Next 30 days:** one "examen teórico por libre" guide, extend the failing guide, link the study pages from the resumen page, at most three hand-written and disclosed community answers a week, and 20 personal emails offering the foreign-licence guides to newcomer-support organisations. Full ranking (15 items, ICE): [opportunities.md](opportunities.md). Schedule and criteria: [90-day-growth-plan.md](90-day-growth-plan.md).

## How to decide at day 90 (14 March 2027)

These are starting thresholds, not forecasts. They will be calibrated to the real Search Console baseline, minimum sample sizes, seasonality and indexing delays. Each reading reports absolute counts next to percentages.

- **Invest further** if non-brand Search Console clicks are **≥ 2× baseline and above an agreed absolute minimum**, at least two target pages rank in the top 10 for a real query, activation is **≥ 35 %**, and weekly active learners are **≥ 1.5×** the first v2 fortnight with **≥ 15 %** returning within 14 days.
- **Stop growth investment** if clicks are **under 1.3× baseline** with no target page reaching 100 impressions a week, or weekly learners are flat with **under 10 %** returning, even though the plan was carried out.
- **In between:** keep only the one activity that moved its number.
- **Inconclusive:** if the samples are too small or the key pages have not been indexed for 6 weeks, extend by 30 days instead of deciding.

## What I'd challenge

- The long-term ecosystem (marketplace, B2B) assumes consumer traction that does not exist yet. On today's numbers it is not a near-term plan.
- So far, shipped features have not visibly moved acquisition (challenges, PWA, game, the first-car advisor, Mi Carnet still private), although the evidence is provisional. The 42 foreign-licence guides risk the same outcome if nobody distributes them.
- The 800-question milestone is good for learners, but it is not an acquisition lever. Competitors claim 3,500–10,000 questions.

## Confidence and gaps

Verified: PostHog and Vercel numbers, live-site checks, google.es results on 11 December. Inferred: everything about why traffic is flat. Missing: Search Console, Bing, Core Web Vitals field data, backlink data and keyword volumes. I could not reach Reddit directly, so threads were read through Google listings. Zonauto was down for maintenance. Autoescuelas10 was confirmed afterwards as [autoescuelas10.es](https://autoescuelas10.es/) and not reviewed, as agreed. This public repository holds no Search Console exports or outreach records. Those go in the private strategy location. Sources and dates are in each file.

Files: [current-state.md](current-state.md) · [competitor-research.md](competitor-research.md) · [user-demand-research.md](user-demand-research.md) · [opportunities.md](opportunities.md) · [90-day-growth-plan.md](90-day-growth-plan.md)
