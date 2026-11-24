# Security audit — Cero Fallos

Last updated: 2026-11-24

## Checked areas

- API routes (`/api/question-reports`, `/api/questions/by-ids`, `/api/health`)
- Env variable handling (`lib/env.ts`, `.env.example`)
- Supabase service-role usage (server-only; `import "server-only"`)
- Client/server boundaries for admin Supabase clients
- Question visibility (`getPublishedQuestions()` vs `getAllQuestions()`)
- Analytics payloads (no free-text report notes; `$pageview` sends pathname only; `seo_cta_clicked` with page slug, target path, position only; `question_reported` now includes coarse `saved: remote | local`)
- Static SEO landing pages (no new API routes; no question data exposure)
- Public write/read API input validation and rate limiting
- Homepage / client bundle data loading after the Option B redesign

## Fixed

- Reduced `/mistakes` client payload by resolving failed question IDs through `/api/questions/by-ids` instead of sending the full published question set.
- Question report UI no longer presents a local-storage fallback as a successful remote submit. Local copies are not retried; the copy now says the report was not sent and will not resend itself.
- Homepage progress widget now receives only `{ id, topic }` readiness rows instead of serializing the full published question bank into the page HTML/client payload.

## Deferred / accepted risk

- The free Supabase project used for question reports is paused. Until the owner resumes it, reports fall back to `localStorage` on that browser only and are not retried when Supabase returns. The API returns 503 when the service-role client cannot insert. Core study routes do not depend on Supabase.

## Manual actions required

- Resume the existing `cero-fallos` Supabase project if question reports should be collected remotely again. Do not recreate the project or upgrade the plan without an explicit decision. After resume, submit one test report and mark it dismissed.

## Notes

- `/api/questions/by-ids` is read-only, input-limited (max 100 IDs, 80 chars each), returns only published/draft-public questions via `getPublishedQuestions()`, and is rate-limited to 60 requests per 10 minutes per IP (in-memory, best-effort on serverless).
- `seo_cta_clicked` targets are controlled paths (`/practice`, `/test`, `/temas`, `/temas/{topicId}`, existing SEO slugs). Topic IDs come from the published topic list, not free text.
