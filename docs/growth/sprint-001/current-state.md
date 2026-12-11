# Current state: acquisition, activation and retention

Observed: 11 December 2026. Research only; nothing was changed in production, PostHog, Vercel or the repository outside this folder. Amended on 11 December 2026 after the owner's review (amendments 1–3).

> **Read the historical activation, retention and sharing figures as provisional.** They come from legacy instrumentation with known gaps (start events dropped before PostHog initialised, no `$pageview` before October), and they include internal and test devices because the test-account cohort was not excluded. They show direction, not a measured baseline. The v2 data from 2026-12-10 on will be the first reliable baseline.

Each finding is labelled:

- **Verified**: read directly from a source named next to it.
- **Inferred**: a reasoned reading of verified data, which could be wrong.
- **Assumption**: not checked; stated so it can be tested.
- **Missing**: data that does not exist or that I could not reach.

## 1. Sources used

| Source | What it gave | Limits |
| --- | --- | --- |
| PostHog project 184321, read-only HogQL (run 2026-12-11) | Events, sessions, channels and landing pages since 2026-05-21 | Raw SQL does not apply the test-account cohort (135145), so the owner's own devices are included. Legacy events before the v2 cutover (2026-12-10) had known gaps: start events on direct loads were dropped before init ([analytics.md](../../analytics.md) §5). `$pageview` was not captured before October. |
| Vercel Web Analytics, read-only (2026-11-11 to 2026-12-11) | Visitors and page views by path, referrer and device | The Hobby plan only exposes the last 31 days. |
| Google results seen from the owner's desktop browser (google.es, signed out, cookies rejected), 2026-12-11 | Who ranks for 25 queries; `site:cerofallos.es` count | One location, one moment, possibly personalised. Not a rank tracker. |
| Live site via fetch and browser, 2026-12-11 | Titles, H1s, canonicals, structured data, sitemap, robots, lab load timings | Lab timings on a desktop connection, not field data. |
| Repository at `5ffd271` (main, 2026-12-11) | Routes, SEO pages, sitemap/robots code, analytics contract, earlier growth docs | — |

**Missing:**

- **Google Search Console.** No impressions, clicks, CTR, positions or query data were available to me. PostHog has no Search Console source connected (checked `system.information_schema.tables`: no data-warehouse tables). [growth-baseline.md](../../growth-baseline.md) says the site is verified, but nobody has recorded any Search Console numbers in the repository. This is the largest blind spot in this report.
- **Bing Webmaster Tools.** Not checked. [indexing.md](../../indexing.md) lists it as a to-do.
- **Core Web Vitals field data.** PageSpeed Insights returned "quota exceeded" from this environment. At roughly 40 visitors a week the site is very unlikely to have CrUX field data anyway (assumption).
- **Backlink data.** There are no paid SEO tools, and I found no free source with useful coverage. External mentions are described qualitatively.
- **Unconsented baseline.** Since the v2 release on 2026-12-10, PostHog **and** Vercel Web Analytics only record visitors who accept analytics ([analytics.md](../../analytics.md) §2). Every analytics number from now on is a sample of consenting visitors of unknown size. Search Console measures **Google Search impressions and clicks**, and it does so independently of website analytics consent. It does not count every website visitor: direct visits, other search engines, AI assistants and referrals are outside it. Google also omits anonymised (rare) queries from query-level reports, so non-brand clicks cannot be read off the query table exactly (see the KPI notes in [90-day-growth-plan.md](90-day-growth-plan.md)).

## 2. Traffic and acquisition channels

### Verified: monthly sessions by channel (PostHog `sessions.$channel_type`)

| Month 2026 | Paid Search | Organic Search | Direct | AI | Referral | Other |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| May (from 21st) | 462 | 47 | 63 | 6 | 20 | 0 |
| June | 483 | 159 | 190 | 164 | 22 | 7 |
| July | 1 | 41 | 96 | 66 | 1 | 1 |
| August | 1 | 38 | 41 | 75 | 4 | 2 |
| September | 0 | 73 | 32 | 52 | 3 | 0 |
| October | 0 | 72 | 61 | 15 | 1 | 0 |
| November | 1 | 76 | 60 | 12 | 2 | 0 |
| December (1st to 11th) | 0 | 40 | 32 | 7 | 0 | 0 |

Monthly active devices (all events): May 443, June 717, July 112, August 100, September 110, October 114, November 84, December (11 days) 48.

**Verified:** the May–June volume came from paid search. The history contains 10,925 events with a `gclid` in the URL ([analytics-historical-data.md](../../analytics-historical-data.md), H4). When the ads stopped in July, active devices fell by about 85 %.

**Inferred:** the figures from May and June are bought traffic and should not be used as a baseline for organic traction. The honest organic baseline is the period from September to December.

**Verified: Vercel Web Analytics, 2026-11-11 to 2026-12-11.** Visitors by referrer: none/direct 140, google.com 67, bing.com 6, es.search.yahoo.com 4, chatgpt.com 2, Google app 2, google.es 1, baidu 1. Weekly visitors were between 31 and 47 (mobile 14–24, desktop 12–20).

**Verified: AI assistants.** The "AI" channel (mostly chatgpt.com, plus sessions PostHog classifies as AI with no referrer) peaked at 164 sessions in June and fell to 12 in November. **Inferred:** the `llms.txt` work from May did not produce a lasting channel. There is no way to tell from this data whether that is caused by the site or by changes in the assistants.

**Verified: social and referral.** Since July there were 2 Organic Social sessions in total (Instagram 1, Facebook 1). Referral traffic was 1–4 sessions a month and mostly self-referrals.

### Conclusion on channels

Cero Fallos has roughly **65–75 organic search visitors a month** and **35–45 visitors a week** in total. Organic search did not grow between September and November (72 → 76 sessions). The 10 study pages shipped on 2026-11-24, and an SEO update shipped on 2026-10-21. That is a short window and there is no Search Console data, so the flat line could be indexing lag rather than failure. Not knowing which is the case is the problem.

## 3. Organic landing pages

**Verified (PostHog, Organic Search sessions, 2026-09-01 to 2026-12-11).** Landing page: sessions, sessions that started any study mode, sessions that completed an exam.

| Landing | Sessions | Study started | Exam completed |
| --- | ---: | ---: | ---: |
| `/resumen-teorico-permiso-b` | 77 | 34 (44 %) | 12 |
| `/` | 63 | 53 (84 %) | 44 |
| `/test` | 25 | 3* | 3 |
| `/preguntas-examen-permiso-b` | 23 | 14 | 3 |
| `/test-permiso-b` | 11 | 10 | 5 |
| `/practice` | 9 | 5 | 3 |
| `/temas` | 9 | 3 | 0 |
| All `/temas/*` together | ~28 | — | — |
| `/examen-dgt` | 4 | 1 | 1 |
| `/guias/*` | 4 | 0 | 0 |
| The 10 study pages (`/test-senales` …) | 0 as organic entry | — | — |

\* `/test` starts an exam on load. Legacy start events fired before PostHog initialised were dropped, so the low number here is an instrumentation artefact, not behaviour ([analytics.md](../../analytics.md) §2, "readiness queue").

**Inferred:**

- One page, `/resumen-teorico-permiso-b`, brings about 30 % of organic sessions. It is the only content page with demonstrated search demand.
- Home-page organic sessions convert at 84 %. That points to brand or navigational searches by people who already know the site (assumption: Search Console would confirm).
- The 10 study pages shipped on 2026-11-24. They have no organic entries yet, but 17 days is **not enough time to evaluate them**: indexing and ranking for new pages usually take weeks. This is insufficient observation, not demonstrated failure.
- The three `/guias` pages have existed since May and brought 4 organic entries. They have had enough time to be judged.

**Verified (Vercel, last 30 days, page views by path):** `/test` 66 visitors, `/` 67, `/temas` 43, `/mistakes` 41, `/practice` 39, `/resumen-teorico-permiso-b` 24, `/temas/senales` 16. Foreign-licence guide paths: **0** visitors. That is expected, because they were merged on 2026-12-11 (git log), so there is nothing to evaluate yet.

## 4. Search visibility (without Search Console)

**Verified (google.es, 2026-12-11):**

- `site:cerofallos.es` returns "about 120 results". The sitemap lists 95 URLs, 42 of them foreign-licence guides published the same day.
- Cero Fallos was **not in the visible top 8–10** for any of the 20 non-brand queries tested, including `test dgt`, `test dgt permiso b`, `examen teorico permiso b`, `resumen teorico permiso b` (its best page), `preguntas examen dgt`, `simulacro examen dgt`, `cuantos fallos examen teorico`, `prioridad en rotondas` and `distancia de seguridad dgt`. The full list is in [competitor-research.md](competitor-research.md).
- For `cero fallos test dgt` it holds 4 of the top 8 results, so the brand query works.

**Missing:** actual positions beyond the first page, impressions and CTR.

## 5. Visitor → learner conversion

**Verified (PostHog, sessions with at least one event, 2026-09-01 to 2026-12-11):**

| Channel | Sessions | Started a study mode | Answered | Completed an exam |
| --- | ---: | ---: | ---: | ---: |
| Organic Search | 261 | 138 (53 %) | 142 | 79 (30 %) |
| Direct | 185 | 74 (40 %) | 86 | 54 (29 %) |
| AI | 86 | 44 (51 %) | 39 | 26 (30 %) |

**Caveat:** sessions with only a page view and no other event may be missing before October, because `$pageview` was not captured, so these rates are probably **too high**. Treat them as an upper bound. The v2 funnel in [analytics-dashboard.md](../../analytics-dashboard.md) §3 is the correct measure from 2026-12-10 on.

**Inferred (provisional):** people who arrive do try the product. Activation does not look like the main problem; volume does. This needs confirming with v2 data.

**Verified, mobile UX (lab, 390×844, 2026-12-11):** on `/temas/senales` the consent banner covers the bottom quarter of the screen, including the third answer option, until the visitor chooses. This was not measured as a conversion loss. It is a hypothesis to test (see opportunities).

## 6. Test completion

**Verified (PostHog, 2026-09-01 to 2026-12-11):** `exam_started` 371 / `exam_completed` 260 (70 %); `topic_practice_started` 308 / `topic_practice_completed` 177 (57 %); `practice_started` 112 / `practice_completed` 62 (55 %). Start counts are undercounted on direct loads (see above), so the real completion rates are probably somewhat lower.

## 7. Returning visitors

**Verified (PostHog, devices active 2026-09-01 to 2026-11-30, n = 299):**

- 48 (16 %) were active on 2 or more distinct days, and 15 (5 %) on 3 or more.
- 19 (6 %) were active again 7 or more days after their first visit.
- 91 completed at least one exam, and 14 completed 3 or more.

**Inferred (provisional):** a core of roughly **10–20 repeat learners a quarter** exists. Some of them may be the owner and testers, because the test-account cohort was not excluded. That is too few for retention curves, so every retention claim in this sprint stays low-confidence until the numbers grow.

**Verified:** `mistakes_opened` reached 63 devices and `mistakes_review_completed` 19 devices in the same period. The mistakes review is the most-used feature after tests.

## 8. Existing SEO content and its performance

**Verified (repository and live pages):**

| Group | Pages | Shipped | Organic entries since September |
| --- | --- | --- | --- |
| Head-term landing pages: `examen-dgt`, `test-dgt`, `permiso-b`, `test-dgt-permiso-b`, `test-permiso-b`, `test-carnet-de-conducir`, `examen-teorico-permiso-b`, `preguntas-examen-permiso-b` | 8 | May (git, 2026-05-25) | ~40, of which `preguntas-examen-permiso-b` 23 and `test-permiso-b` 11 |
| `resumen-teorico-permiso-b` | 1 | May (2026-05-25) | 77 |
| `que-se-puede-conducir-con-el-permiso-b` | 1 | 2026-12-05 | 1 |
| Topic hubs `/temas/*` | 20 | May | ~28 |
| Study pages (`/test-senales`, `/prioridad-rotondas`, …) | 10 | 2026-11-24 | 0 (too early to judge) |
| `/guias/*` | 3 | May (2026-05-25) | 4 |
| `/primer-coche` | 1 | — | 0 |
| Foreign-licence guides (es/en/uk/ar) | 42 | 2026-12-11 | not live long enough to judge |

**Inferred, challenge:** the eight head-term pages target near-identical intents ("test DGT", "test permiso B", "examen DGT"…). `/test-dgt` has about 400 words in the same template as its siblings (fetched 2026-12-11). The SERPs for those terms belong to the DGT itself, Practicatest, Todotest and several newer sites with 3,500–10,000-question banks. Several thin pages competing with each other is a known pattern for cannibalisation and weak quality signals (assumption: Search Console would show whether the pages swap rankings).

**Verified:** `/resumen-teorico-permiso-b` has FAQPage and BreadcrumbList JSON-LD, about 800–900 words, eight topic sections with links to topic practice, and **no embedded practice and no visible review date**.

## 9. Internal linking

**Verified (`lib/seo/internalLinks.ts`, live pages):**

- Practice and test flows link back to `examen-dgt`, `test-dgt`, `preguntas-examen-permiso-b` and `resumen-teorico-permiso-b`. The resumen page links to all eight main topics.
- The footer links to the head-term pages, the three study pages, guides, `/primer-coche` and `/carnet-extranjero`.
- The 10 study pages are linked from `/temas` and the footer (3 of them). They are not linked from `resumen-teorico-permiso-b`, the page that actually gets search traffic.
- The `/guias` pages are reachable only from `/guias` and the footer.

**Inferred:** the link graph spreads equity evenly across many thin pages instead of concentrating it on the page that ranks. Making the resumen page the hub for the study pages is cheap.

## 10. Indexation, canonicals, sitemap and robots

**Verified (live, 2026-12-11):**

- Canonical host is `https://www.cerofallos.es`, and each page checked has a self-referencing canonical (`/`, `/resumen-teorico-permiso-b`, `/test`, `/carnet-extranjero`, `/temas/senales`). No `noindex` on those pages.
- The sitemap has 95 URLs with `lastmod` values 2026-11-24, 2026-12-05 and 2026-12-11. Foreign guides have hreflang alternates. `/reto/*` is correctly excluded and `noindex` ([growth-baseline.md](../../growth-baseline.md)).
- `robots.txt` allows all crawlers, including AI crawlers, disallows `/mistakes` and `/dev`, and declares the sitemap.
- `siteContentLastModified` is still 2026-11-24 although questions were added on 2026-12-11. That is minor.
- `/llms.txt` and `/llms-full.txt` are in the sitemap at priority 0.3. This is harmless but not useful for search engines (inferred).

**Missing:** Search Console coverage report (indexed vs "crawled, not indexed"). This is the check that matters for the 18 pages added in October and November.

## 11. Mobile usability and Core Web Vitals

**Verified (lab only, owner's desktop browser emulating 390×844, 2026-12-11):** no horizontal overflow on the five pages tested. TTFB 33–270 ms. Home transfer about 229 KB on a cold load. Other pages 11–20 KB on client navigation. Answer buttons are 56 px or taller ([growth-baseline.md](../../growth-baseline.md)).

**Missing:** field LCP, INP and CLS. **Inferred:** performance is not a growth constraint at this size. There is nothing to optimise before demand exists.

## 12. Sharing and referral mechanisms

**Verified (PostHog, 2026-09-01 to 2026-12-11):**

| Event | Count | Devices |
| --- | ---: | ---: |
| `challenge_created` (fires automatically on the exam result) | 76 | 19 |
| `share_clicked` | 6 | 6 |
| `share_completed` | 2 | 2 |
| `challenge_test_started` | 2 | 1 |
| `challenge_test_completed` | 1 | 1 |
| `challenge_landing_viewed` | **0 in the project's whole history** | — |
| PWA `pwa_install_prompt_shown` / `pwa_install_completed` | 104 / 1 | 36 / 1 |

**Inferred, provisional:** the challenge and share loop shipped on 2026-11-24 has produced no measurable referred visitor so far. It has had 17 days, partly on legacy instrumentation, so this is weak evidence rather than proof of failure. About 3 % of exam completions led to a share click. The single challenge attempt came from one device, which may be internal. The PWA prompt was shown on 36 devices with one acceptance. So far these features show no acquisition effect. Thirty days of v2 data will confirm this or not. Until then, further investment in them is not justified.

## 13. Other assets

- **Question bank:** 732 public-eligible questions across 20 topics ([question-coverage-report.md](../../question-coverage-report.md)), heading to 800 with Wave C. Competitors advertise 3,500 to 10,000 (see competitor research). **Inferred:** a bank-size contest cannot be won. The defensible difference is sourced explanations and the mistakes review.
- **Mi Carnet:** private beta behind manual enrolment. Public signup is off ([mi-carnet-private-beta-enrollment.md](../../mi-carnet-private-beta-enrollment.md)). It is not an acquisition channel today.
- **`/jugar` game:** hidden from navigation and sitemap (`JUGAR_PUBLIC_LINKS = false`). One `driving_game_started` since September.
- **`/primer-coche` advisor:** 2 visitors in 30 days (Vercel).

## 14. Summary

**Demonstrated** (enough time has passed):

1. Paid search bought volume in May and June. Organic has stayed flat at about 70 sessions a month since then.
2. Of the pages live since May (head-term pages, resumen, guides, topics), one page (`resumen-teorico-permiso-b`) and the brand drive almost all organic entries.

**Not yet evaluable** (insufficient observation time): the 10 study pages (live since 2026-11-24) and the 42 foreign-licence guides (live since 2026-12-11).

**Provisional** (legacy instrumentation, internal devices included): activation looks reasonable, retention looks thin, and sharing, challenges, PWA install and the game show no acquisition effect so far.

**Missing:** Search Console. Without it, Google Search acquisition cannot be measured independently of consent.
