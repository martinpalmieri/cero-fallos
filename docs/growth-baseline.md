# Growth baseline

Date: 2026-11-24

This is the measurement baseline for the growth plan. It records what can be measured today, what shipped in the first product slice, and what stays gated.

## Search Console

The production site already exposes a Google verification token in the root metadata (`www.cerofallos.es`). Weekly checks still have to happen in Search Console itself:

- clicks, impressions, CTR, average position
- top queries and top landing pages
- newly indexed pages

Do not optimize against average position alone. Canonical host is `https://www.cerofallos.es`. `cerofallos.es` redirects there.

Sitemap: `https://www.cerofallos.es/sitemap.xml`

`lastmod` is `siteContentLastModified` in `lib/site.ts`. Bump that date when indexable content changes. It is no longer “now” on every request.

## Question bank

Usable questions (draft or published, excluding `reference_only`): **566**, with every topic at 25 or more. See `docs/question-coverage-report.md`.

The plan’s direction is 1,000–1,200 careful questions, not a larger number for its own sake. This slice does not add a new batch. The coverage note already says to wait until real sessions show repetition, and new questions still need human review before they are treated as finished. Expanding the bank is underway as an editorial task, not as an automatic dump.

## What shipped

Searchable product pages, each with a stable mini test, explanations, a link to the 10-question topic practice, and a link to the simulacro:

- `/test-senales`
- `/test-prioridad`
- `/test-velocidad`
- `/test-luces`
- `/test-maniobras`
- `/test-seguridad-vial`
- `/velocidad-maxima-via-urbana`
- `/prioridad-rotondas`
- `/distancia-seguridad`
- `/luces-de-cruce-cuando-usarlas`

Guides now point at those pages or at a 10-question topic session instead of a generic homepage CTA.

After a simulacro, **Compartir resultado** creates `/reto/<id>`. The link carries the public question ids, the wrong-count, and the duration. It does not carry which answers were picked. The landing page can replay the same test and compare fallos. The page is `noindex` and is omitted from the sitemap so shared links do not create an infinite indexable set. Link previews use a dynamic image.

The install prompt waits for a second visit, a finished simulacro, or saved mistakes. Copy: “Practica más rápido desde tu móvil”.

## Events

> **Superseded for analytics semantics** by [analytics.md](analytics.md) (contract v2, Feedback #007). In particular `pwa_install_prompt_available`, `pwa_install_prompt_clicked`, `pwa_installed` and `pwa_install_completed` are retired: the last two recorded browser-prompt *acceptance*, not confirmed installs. The text below is kept as the historical record.

Existing product events stay. These were added:

```txt
seo_landing_viewed
seo_mini_test_started
seo_mini_test_completed
seo_to_full_test_clicked
seo_to_topic_practice_clicked
challenge_created
challenge_landing_viewed
challenge_test_started
challenge_test_completed
share_clicked
share_completed
pwa_install_prompt_available
pwa_install_cta_clicked
pwa_install_completed
```

`share_clicked` and `share_completed` already existed. SEO properties are `page_type`, `slug`, and `topic` when there is one. Mini-test completion also sends `total` and `correct`. Challenge events send counts and pass/fail, not question text and not the token.

Older PWA names (`pwa_install_prompt_shown`, `pwa_install_prompt_clicked`, `pwa_installed`) still fire so previous charts keep working. `pwa_install_prompt_available` is the same moment as the in-app prompt becoming visible.

### Install detection limits

- Chromium can show `beforeinstallprompt` and later `appinstalled`.
- iOS has no install event. The prompt explains Compartir → Añadir a pantalla de inicio. `pwa_install_completed` will not fire there.
- A desktop browser with no install prompt does not show the CTA.

## Weekly dashboard

Build this in PostHog from the events above. There is no saved PostHog dashboard in this change.

- organic visitors (Search Console clicks, plus product landing views)
- `seo_landing_viewed` → `seo_mini_test_started` / `seo_to_full_test_clicked` / `seo_to_topic_practice_clicked`
- `exam_started` / `exam_completed`
- returning users
- `share_clicked` / `share_completed`, and `share_completed` divided by `exam_completed`
- `challenge_landing_viewed` → `challenge_test_started`
- `pwa_install_prompt_available` / `pwa_install_cta_clicked` / `pwa_install_completed`

Internal targets from the plan, not promises: organic landing to a practice action at least 15 percent; challenge visitor to test started at least 25 percent.

## Not shipped, on purpose

- Accounts. The plan keeps them optional until there is a real cross-device problem. Registration is not in this slice.
- Native app. Explicitly postponed.
- Public “most failed” pages. There is no anonymous server aggregate yet, and the minimum sample is 100 answers. Local progress is not a public statistic. Do not publish a ranking from a small or missing sample.
- Question of the day. The plan puts it after the challenge loop is in use.
- A large new question batch. Quality review comes before volume.
- FAQ or practice-problem rich-result markup. Breadcrumb structured data is the only new structured data, and only on the study pages.

## Mobile notes from this pass

Answer options were already at least 56px tall. Footer links are now at least 44px. The report control is the same and reads “¿Hay algo mal en esta pregunta?”. The mini test scrolls the next question into view. Exam controls were already in one column on a narrow screen. This was not a full device lab pass.

## Security checklist for this slice

- No new secrets, no service-role key in client code, no new write API.
- Challenge tokens are validated and limited to public questions. Invalid tokens 404.
- Analytics payloads are counts, slugs, topic ids, and platform. No report notes, names, or emails.
- `/reto` is not indexed and is not listed in the sitemap.
- `reference_only` questions stay out of the mini tests and challenges because both use `getPublishedQuestions()`.
