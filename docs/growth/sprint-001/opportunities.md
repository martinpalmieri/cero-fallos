# Growth opportunities, ranked

Prepared: 11 December 2026. Based on [current-state.md](current-state.md), [competitor-research.md](competitor-research.md) and [user-demand-research.md](user-demand-research.md). Amended the same day after the owner's review.

## Adopted direction (owner, 11 December 2026)

**Primary growth hypothesis: the independent learner.** Cero Fallos grows by serving people preparing for the theory exam on their own: free theory preparation, sourced explanations, no mandatory registration, and a meaningful mistakes review.

**Priorities, in order:**

1. Search Console baseline (opportunity 1)
2. The resumen page (opportunity 2)
3. The por libre guide (opportunity 3)
4. The failed-exam guide (opportunity 4)
5. Internal linking (opportunity 5)
6. Distribution of existing resources (opportunities 6, 9 and 12)

**All speculative feature development stays frozen** (opportunity 7 and the rejected list).

The ICE ranking below is kept as the reasoning behind these choices. Where it differs, the adopted order above wins.

## Scoring

**ICE = Impact × Confidence × Ease**, each scored 1–5 (maximum 125).

- **Impact:** the plausible effect on the number of *real learners* (people who answer questions and come back), not on page views. At about 70 organic visits a month, "high impact" means changing the trend, not a stated number of visitors. **No traffic projections are made.**
- **Confidence:** how much verified evidence supports it. 5 = measured here, 1 = plausible idea.
- **Ease:** effort, risk and dependencies. 5 = under a day and no production risk.

The scores are my judgement. They exist to make the reasoning arguable, not to look precise.

**Type:** **Quick win** (cheap, low risk, do now) · **Experiment** (time-boxed, with a kill criterion) · **Long-term** (a decision for after day 90).

Every opportunity costs **0 € of money**. The cost is the owner's or an agent's time, which is stated as effort. None needs new infrastructure, advertising or paid tools.

## Ranked list

| Rank | Opportunity | Type | I | C | E | ICE |
| ---: | --- | --- | :-: | :-: | :-: | ---: |
| 1 | Get Search Console and Bing data, and set a baseline | Quick win (enabler) | 3 | 5 | 5 | 75 |
| 2 | Upgrade `/resumen-teorico-permiso-b`, the one page that already ranks | Quick win | 3 | 4 | 4 | 48 |
| 3 | Write one "examen teórico por libre" guide | Experiment | 4 | 3 | 4 | 48 |
| 4 | Turn the failing guide into "he suspendido el teórico: qué pasa y cómo cambiar de método" | Experiment | 4 | 3 | 3 | 36 |
| 5 | Re-link and retitle the 10 study pages in learner wording | Quick win | 2 | 3 | 5 | 30 |
| 6 | Manual, disclosed answers in learner communities, using the existing monitoring | Experiment | 2 | 3 | 4 | 24 |
| 7 | Stop investing in sharing, challenges, PWA prompt and game; measure and decide | Quick win (stop-doing) | 1 | 3 | 5 | 15 |
| 8 | State the differentiator ("explicaciones gratis, sin registro, con fuentes") in snippets | Quick win | 2 | 2 | 5 | 20 |
| 9 | Distribute the foreign-licence guides to organisations that serve newcomers | Experiment | 3 | 2 | 3 | 18 |
| 10 | Keep the mobile consent banner off the answer options | Experiment | 2 | 2 | 4 | 16 |
| 11 | Consolidate the eight head-term landing pages (after Search Console data) | Long-term / decision | 2 | 2 | 3 | 12 |
| 12 | Get into resource lists and app roundups | Experiment | 2 | 2 | 3 | 12 |
| 13 | Short-form video from existing questions, as a 4-week test | Experiment | 3 | 2 | 2 | 12 |
| 14 | Validate driving-school demand with 8–10 conversations, no build | Long-term (validation) | 2 | 1 | 3 | 6 |
| 15 | English-language exam preparation: validate demand only | Long-term (validation) | 4 | 1 | 1 | 4 |

---

### 1. Get Search Console and Bing data, and set a baseline

- **Description:** confirm the Search Console property for `https://www.cerofallos.es` (Domain property if possible). Check the sitemap submission and coverage report. Export 16 months of queries and pages and keep the export privately (not in the public repository; see the note under the 90-day plan). Add Bing Webmaster Tools (it can import from Search Console). Inspect and request indexing for the resumen page, the 10 study pages and the four foreign-guide hubs. Record annotations: Google Ads stopped (around July 2026), SEO pages shipped (2026-10-21, 2026-11-24), analytics v2 and consent (2026-12-10), foreign guides (2026-12-11).
- **Evidence:** no Search Console numbers exist anywhere in the repository or PostHog (checked 2026-12-11). Since 2026-12-10 all website analytics are consent-gated ([analytics.md](../../analytics.md) §2). Search Console measures **Google Search impressions and clicks**, and it does so independently of website analytics consent. It does not count every website visitor: direct visits, other search engines, AI assistants and referrals are outside it. Google also omits anonymised (rare) queries from query-level reports, so non-brand clicks cannot be read off the query table exactly (see the KPI notes in [90-day-growth-plan.md](90-day-growth-plan.md)). Bing sent 55 sessions since July (PostHog) and is not set up ([indexing.md](../../indexing.md)).
- **Audience:** internal (decision-making).
- **Expected impact:** no traffic by itself. Without it, opportunities 2–5 and 11 cannot be judged, and the 90-day decision would rest on consent-sampled data.
- **Confidence:** high. **Effort:** about 1 hour of owner time. Only the owner can sign in. **Cost:** 0 €.
- **Measurement:** the baseline table in the 90-day plan is filled in.
- **Dependencies:** owner access to the Google account that verified the site.
- **Time to results:** immediate for historical data. Indexing requests take days to weeks.

### 2. Upgrade `/resumen-teorico-permiso-b`

- **Description:** improve the page that already earns about 30 % of organic entries instead of creating new ones:
  1. Embed the existing 10-question mini test (the component used on the study pages) near the top, so readers can practise without leaving.
  2. Add a visible "Revisado el …" date and the sources line.
  3. In each topic block, link to the matching study page (for example Prioridad → `/prioridad-rotondas`, Velocidad → `/distancia-seguridad`, `/velocidad-maxima-via-urbana`).
  4. Add one sentence on the differentiator: free explanations, no signup.
  5. Check the title and meta against the queries Search Console shows for the page.
- **Evidence:** 77 organic sessions since 2026-09-01, 44 % of which started studying, versus 84 % for home (PostHog). No embedded practice and no review date (live page, 2026-12-11). Google's #1 for the query is the official easy-read manual. The difference Cero Fallos can offer is *practice inside the summary*.
- **Audience:** learners starting or revising theory.
- **Expected impact:** more readers become learners. A better page may also improve its ranking, but that is uncertain.
- **Confidence:** medium-high. The traffic is measured. The lift from embedding a test is a hypothesis.
- **Effort:** about 1 day. It reuses existing components. SEO-sensitive, so keep the URL, H1 and canonical unchanged. **Cost:** 0 €.
- **Measurement:** for sessions landing on the page: `study_session_opened` / `study_session_activated` with `study_mode = mini_test` and `seo_cta_clicked` (v2), compared before and after over 4-week windows. Search Console clicks, impressions and CTR for the page.
- **Dependencies:** #1 for the query list. Owner approval and deployment.
- **Time to results:** activation in 2–4 weeks. Ranking in 4–12 weeks.

### 3. Write one "examen teórico por libre" guide

- **Description:** one carefully sourced Spanish page, written and checked by a person. Contents: eligibility, the steps (psicotécnico, fee 2.1, application, appointment, exam centre, documents to bring), what the fee covers, what to do if you fail, and an honest cost comparison against a school, using official figures only. It ends in free practice and mistakes review. Every fact cites the DGT sede or the BOE and carries a review date, as the foreign guides do.
- **Evidence:** five r/askspain threads in the last 2–10 months ask exactly these questions. Four PAA questions on `examen teorico por libre`, including "¿Dónde hacer test de la DGT gratis?". The SERP is DGT sede plus teorico.net, maximuxdriver.es and YouTube. Practicatest sells exactly this path (30–40 € course). Cero Fallos has nothing public on it ([user-demand-research.md](user-demand-research.md) §1C).
- **Audience:** cost-conscious self-study learners. They need a free practice tool most.
- **Expected impact:** a high-intent entry point that leads naturally into the product. It is one page, not a cluster.
- **Confidence:** medium. Demand is clear. Ranking is uncertain against the DGT sede and several 2026 sites.
- **Effort:** 1–2 days, including fact-checking. **Cost:** 0 €.
- **Measurement:** Search Console impressions, clicks and positions for `por libre` queries. Guide landing → `seo_cta_clicked` → `study_session_activated`.
- **Dependencies:** #1. Owner fact review.
- **Time to results:** 6–12 weeks for search.
- **Kill criterion:** under 100 page-level impressions a week after the guide has been indexed for 6 weeks means stop writing guides of this type. Before 6 weeks, it is too early to judge.

### 4. "He suspendido el teórico": rules plus a change of method

- **Description:** extend `/guias/cuantos-fallos-examen-teorico` with a section on what happens after a fail (retake rules, fee validity, waiting time), or add a single sibling guide if the intent is too different. Then give an evidence-based "change your method" routine that uses the product's own mechanisms: mistakes review, topic practice on weak topics, explanations before the next simulacro. No promises about pass rates.
- **Evidence:** "over 250 tests" and still failing (r/askspain, ~6 months old, 50+ comments). Repeat-fail threads in r/sevilla and r/es. PAA on two SERPs. About 50 % of theory attempts in 2025 were "apto" (DGT figures reported by driveiq.es and traficotest.es). Competitors answer only the rules (todotest.com, school blogs). `mistakes_opened` is the most-used feature after tests (63 devices since September).
- **Audience:** repeat failers, about half of all theory candidates.
- **Expected impact:** acquisition of the learners most likely to *return*, because they have an active problem.
- **Confidence:** medium. **Effort:** 1–2 days. **Cost:** 0 €.
- **Measurement:** as #3. Also D7 return rate for learners whose first session landed on the guide.
- **Dependencies:** #1. Retake rules checked against the DGT sede.
- **Time to results:** 6–12 weeks.

### 5. Re-link and retitle the 10 study pages

- **Description:** the study pages (`/prioridad-rotondas`, `/distancia-seguridad`, `/test-senales`…) answer confusing-rule questions. They have had no organic entries since they shipped on 2026-11-24, which is too short a period to judge them. Link them from the resumen page (#2) and from the relevant `/temas/*` pages. Where Search Console shows impressions, align titles with learner wording ("¿Quién tiene prioridad en una rotonda?" rather than a label). Do not create new pages.
- **Evidence:** 0 organic entries since 2026-11-24 (PostHog). That is insufficient observation time, not demonstrated failure. Linking them from the page that does get traffic is cheap either way. PAA questions on `prioridad en rotondas` and `distancia de seguridad dgt` use question wording. The internal-link audit is in [current-state.md](current-state.md) §9.
- **Audience:** learners searching for specific rules.
- **Impact:** low to medium. These SERPs are dominated by the DGT and the press, so the main gain is internal flow from the resumen page.
- **Confidence:** medium. **Effort:** half a day. **Cost:** 0 €.
- **Measurement:** Search Console impressions for the 10 URLs. Internal clicks from the resumen page (`$pageview` paths).
- **Dependencies:** #1 for retitling. Linking can go first.
- **Time to results:** 2–8 weeks.

### 6. Manual, disclosed answers in learner communities

- **Description:** use the **existing** daily Reddit monitoring to pick at most 2–3 threads a week (r/askspain, r/spain, r/Barcelona, r/valencia, r/GoingToSpain) where Cero Fallos has a page that directly answers the question: por libre, failing, canje, English. Write by hand. Give the useful answer in the comment itself. Disclose affiliation ("I built a free practice site"), and link only when the page adds something. Follow each subreddit's self-promotion rules. Do not automate posting, and do not post in threads without a direct fit.
- **Evidence:** Reddit threads rank on Google for these topics (for example the `examen teorico dgt reddit` SERP has 8 threads). Threads from 2–5 months ago keep getting answers. The monitoring already exists, so there is no duplication.
- **Audience:** learners asking for help right now.
- **Impact:** low direct traffic. It also tests the wording that resonates.
- **Confidence:** medium. **Effort:** about 1 hour a week. **Cost:** 0 €.
- **Measurement:** Referral sessions from reddit.com (PostHog channel, consent-sampled). Replies and upvotes kept in the private location, not in this repository. `utm_source=reddit` on links if the subreddit allows it.
- **Dependencies:** owner's personal Reddit account and judgement.
- **Time to results:** days.
- **Risk:** bans or reputational damage if it looks like spam. Stop immediately at any moderator warning.

### 7. Stop investing in sharing, challenges, PWA prompt and game; measure and decide

- **Description:** freeze work on `/reto` challenges, share copy, the install prompt and `/jugar`. Use 30 days of v2 data to decide whether to keep, simplify or remove them. Proposed thresholds: keep sharing if `share_completed / exam_summary_viewed` ≥ 5 % **and** there is at least one non-internal `challenge_test_started` a week.
- **Evidence (provisional):** since September: 6 share clicks, 2 completed shares, 1 challenge attempt from one device, and **0 `challenge_landing_viewed` in the project's history**. 1 install from 36 devices prompted. 1 game start ([current-state.md](current-state.md) §12). Legacy instrumentation with internal devices included, and the challenge loop is only 17 days old.
- **Audience:** internal.
- **Impact:** it protects time for 1–5. Removing features is not proposed until the 30-day data is in.
- **Confidence:** medium. The freeze is justified by priorities, not by proof of failure. **Effort:** none. **Cost:** 0 €.
- **Measurement:** the dashboard in [analytics-dashboard.md](../../analytics-dashboard.md).
- **Time to results:** 30 days.

### 8. State the differentiator in snippets

- **Description:** where the title or meta of a page that gets impressions talks only about "test DGT", add what is different: "explicaciones gratis sin registrarte". Change only pages that have impressions. Measure CTR.
- **Evidence:** Practicatest gates explanations behind registration (practicatest.com, 2026-12-11). Cero Fallos' `/test-dgt` meta does not mention free explanations (fetched 2026-12-11).
- **Impact:** CTR only. Small at today's impression volume (unknown).
- **Confidence:** low until Search Console shows impressions. **Effort:** an hour. **Cost:** 0 €.
- **Measurement:** Search Console CTR per page, 28 days before and after.
- **Dependencies:** #1.

### 9. Distribute the foreign-licence guides

- **Description:** the 42 guides (es/en/uk/ar) shipped on 2026-12-11. They have not had any evaluation period yet. Instead of adding pages, send a short, personal email to organisations that help newcomers and might list a free, sourced resource: immigrant-support NGOs (Accem, CEAR, Cruz Roja, local Spanish-for-foreigners programmes), Ukrainian community associations, and municipal immigrant-information offices. Also do the Search Console indexing requests. Use the Ukrainian guides only after native-speaker review, which [foreign-licence-guides.md](../../foreign-licence-guides.md) says is still needed.
- **Evidence:** the canje SERP has the DGT plus two generalist pages (burocraciazero.es, caixabank.es). PAA questions name Venezuela and Morocco, which match existing guides. Reddit threads about appointments and documents ([user-demand-research.md](user-demand-research.md) §1F). The guides have had no visitors yet (Vercel, last 30 days).
- **Audience:** foreign-licence holders. Non-agreement-country holders need the theory exam, so they are potential learners.
- **Impact:** medium if a few organisations link. Each link is a durable backlink from a relevant site.
- **Confidence:** low. It is untested whether organisations reply. **Effort:** about 4 hours for 20 personalised emails. **Cost:** 0 €.
- **Measurement:** replies and links obtained (log kept in the private location, not in this repository). Referral sessions. Guide `seo_cta_clicked` → `/practice` for the Venezuela and no-agreement guides.
- **Dependencies:** owner sends the emails. A message from Cero Fallos to outside organisations needs the owner's approval.
- **Time to results:** 2–8 weeks.
- **Kill criterion:** zero positive replies from 20 emails.

### 10. Keep the mobile consent banner off the answer options

- **Description:** on a 390 px screen the consent banner covers the bottom quarter of the screen, including the third answer option of the first question on `/temas/senales` (screenshot, 2026-12-11). Test a version that does not cover the question area. Keep accept and reject equally prominent, and change no legal text.
- **Evidence:** visual, one page, lab only. Any conversion loss is not measured, and *cannot* be measured with consent-gated analytics for those who do not consent.
- **Impact:** possibly higher first-answer rate on mobile. **Confidence:** low. **Effort:** half a day plus a review against [analytics-consent.md](../../analytics-consent.md). **Cost:** 0 €.
- **Measurement:** weak. Vercel and PostHog are both consent-gated, so the only comparison possible is the first-answer rate among consenting mobile visitors, before and after. Do this only if it stays cheap.
- **Dependencies:** owner and legal-sensitivity review.

### 11. Consolidate the eight head-term landing pages

- **Description:** `examen-dgt`, `test-dgt`, `permiso-b`, `test-dgt-permiso-b`, `test-permiso-b`, `test-carnet-de-conducir`, `examen-teorico-permiso-b` and `preguntas-examen-permiso-b` target almost the same intent with about 400 words each. If Search Console shows them splitting impressions for the same queries without first-page positions, merge them into 2–3 stronger pages with 301 redirects.
- **Evidence:** none of them reaches the first page for its head term (SERPs, 2026-12-11). Together they had about 40 organic entries in 3 months. The thin, templated structure was observed on `/test-dgt`.
- **Impact:** uncertain. It could help the remaining pages, and it could also lose the long-tail entries the pages get today (`preguntas-examen-permiso-b` 23, `test-permiso-b` 11).
- **Confidence:** low without Search Console. **Effort:** 1 day plus monitoring. Redirect work is SEO-risky. **Cost:** 0 €.
- **Measurement:** Search Console clicks and impressions for the merged set, 4 weeks before and 8 weeks after.
- **Dependencies:** #1, with at least 4 weeks of query data.
- **Decision:** at day 60, not before.

### 12. Get into resource lists and app roundups

- **Description:** identify 10–15 pages that list free study resources for the theory exam (motoring media roundups such as the MAPFRE list, youth and Carné Joven portals, public library and adult-education guides). Ask once, politely, to be considered. Lead with the free, no-signup explanations and sourced content.
- **Evidence:** the MAPFRE roundup ([15 Nov 2025](https://www.motor.mapfre.es/consejos-practicos/seguridad-vial/5-apps-sacarte-carnet-conducir/)) lists 10 apps and sites. No Cero Fallos mentions were found.
- **Impact:** a few backlinks if any accept. **Confidence:** low. Roundups favour apps with store ratings. **Effort:** about 4 hours. **Cost:** 0 €.
- **Measurement:** links obtained (log kept in the private location). Referral sessions.
- **Dependencies:** owner sends the emails.

### 13. Short-form video, 4-week test

- **Description:** the owner records 12 short videos (3 a week), each explaining **one original Cero Fallos question** and the rule behind it. Post them on TikTok and YouTube Shorts with a link in the bio. Use only Cero Fallos' own questions and official sources, never copied bank questions ([AGENTS.md](../../../AGENTS.md)).
- **Evidence:** TikTok and YouTube teachers appear on most informational SERPs. Learners reference them on Reddit ("ver el vídeo de Igor"). Cadena SER (21 Jan 2025) reported on teachers preparing learners through these platforms. Video is the channel where learners already are.
- **Impact:** potentially the largest of any item, because it reaches people before they search. **Confidence:** low. The space is personality-driven and crowded. **Effort:** high, about 3 hours a week of owner time. **Cost:** 0 € (phone camera).
- **Measurement:** views and follows (platform analytics). Sessions with `utm_source=tiktok` / `youtube` on the bio link (consent-sampled).
- **Kill criterion:** median views under 300 after 12 videos, or fewer than 10 tracked visits.
- **Dependencies:** owner willing to appear or narrate.

### 14. Validate driving-school demand (no build)

- **Description:** 8–10 short conversations with small independent driving schools and teachers. Ask: what do your students use for theory? Do you pay for AEOL or Practicatest? Would you point students to a free site with explanations and a mistakes review, and what would stop you? Do not offer school accounts, widgets or partner features.
- **Evidence:** competitors monetise schools: CarnetYa from 29 €/month for leads; IAMESS 450 €/year software with free tests as content marketing; PracticaVial with "27 autoescuelas" in its first year (its own press quote). AEOL ranks for `test dgt` and serves schools. Reddit shows strong learner distrust of school pricing ("El robo a mano armada de las autoescuelas", 280+ comments).
- **Assessment:** schools already pay incumbents and sell their own theory courses. Recommending a free outside tool undercuts that. Expect resistance, except from schools that do not sell theory or that teach mainly practical lessons. The learner-side anger at schools also means a school-endorsed position could cost Cero Fallos credibility with learners.
- **Confidence:** low. **Effort:** 4–6 hours of owner time. **Cost:** 0 €.
- **Measurement:** the number of schools that say they would recommend it unprompted. A pre-agreed bar: 3 of 10 or more.
- **Time to results:** 4–6 weeks.

### 15. English-language exam preparation: validate demand only

- **Description:** do not translate the bank. Measure: (a) English foreign-guide readers who click through to Spanish practice; (b) English Reddit and SERP demand ([user-demand-research.md](user-demand-research.md) §1E). Decide at day 90 whether a reviewed English bank is worth building.
- **Evidence:** a recurring English-speaker need since at least 2021. Several specialists already exist (Practicatest EN, dentrotest, englishdrivingschool, dgtexam.es). The DGT's own free practice is available in English.
- **Impact:** potentially large audience. **Confidence:** low. **Effort to build:** very high (translation plus review of 800 questions). **Cost:** 0 € in money, high in time.
- **Measurement:** `seo_cta_clicked` from `/en/foreign-driving-licence/*` to practice.

## Considered and rejected

| Idea | Why not |
| --- | --- |
| Pass-rate pages per driving school / city / province | Saturated (dgtexamen.es "4.839 autoescuelas", autoescuelas.fyi CSV/JSON, driveiq.es, zonauto.es, testautoescuela.es, all 2026). Programmatic. Violates "no mass-generated SEO pages". |
| One indexable URL per question | Zonauto-style (7,414+), conflicts with the no-mass-pages rule, and the bank is a tenth the size of competitors'. |
| More head-term landing pages ("test DGT 2026", "examen DGT online gratis"…) | Eight already exist with no first-page result. The SERPs belong to the DGT, Practicatest and Todotest. |
| "Preguntas más falladas" statistics page | No anonymous aggregate and no 100-answer minimum ([growth-baseline.md](../../growth-baseline.md)). Publishing it would be invented data. Revisit only with real aggregates. |
| Arabic exam preparation | A specialist, community-led segment (teorika.es, teoricoarabico.es, YouTube). No Arabic reviewer for questions (assumption). Arabic is not an exam language (to be verified). |
| A blog with regular posts | The constraint forbids generic AI blog content, and the evidence favours a few precise guides over a feed. |
| Re-enabling AI-assistant optimisation work | The AI channel fell from 164 sessions (June) to 12 (November). `llms.txt` already exists. Nothing cheap and evidence-based is left to do. |
| Opening Mi Carnet sign-up as an acquisition hook | It is product development and needs migration and deployment steps that are still pending ([mi-carnet-private-beta-enrollment.md](../../mi-carnet-private-beta-enrollment.md)). Out of scope. |
| Practical-lesson wait-time or price comparison tools | Needs local data Cero Fallos does not have. That is the CarnetYa and Zonauto lead business. |
