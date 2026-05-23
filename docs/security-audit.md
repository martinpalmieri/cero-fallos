# Security audit — Cero Fallos

Last updated: 2026-05-23

## Checked areas

- API routes (`/api/question-reports`, `/api/questions/by-ids`, `/api/health`)
- Env variable handling (`lib/env.ts`, `.env.example`)
- Supabase service-role usage (server-only)
- Client/server boundaries for admin Supabase clients
- Question visibility (`getPublishedQuestions()` vs `getAllQuestions()`)
- Analytics payloads (no free-text report notes; new `seo_cta_clicked` with page slug, target path, position only)
- Static SEO landing pages (no new API routes; no question data exposure)
- Public write/read API input validation and rate limiting

## Fixed

- Reduced `/mistakes` client payload by resolving failed question IDs through `/api/questions/by-ids` instead of sending the full published question set.

## Deferred / accepted risk

_None at this time._

## Manual actions required

_None at this time._

## Notes

- `/api/questions/by-ids` is read-only, input-limited (max 100 IDs, 80 chars each), returns only published/draft-public questions via `getPublishedQuestions()`, and is rate-limited to 60 requests per 10 minutes per IP (in-memory, best-effort on serverless).
