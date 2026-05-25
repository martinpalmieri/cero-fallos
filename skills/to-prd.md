# To PRD — requirements before code

Use after an idea is clear enough to plan (often after `grill-me.md`). Use when the work is larger than a one-file bugfix, touches multiple routes or modules, or needs explicit UX and data rules.

This is a **short** PRD for agents and humans — not a corporate spec. Prefer bullets over prose walls.

## Workflow

1. Confirm the grilled goal and resolved decisions (or documented defaults).
2. Scan the repo for existing patterns to reuse (components, `lib/` helpers, analytics events).
3. Fill the template below. Mark unknowns as `TBD` only if the user must decide; otherwise propose a default.
4. Get implicit or explicit user approval on non-goals and acceptance criteria before `to-issues.md`.

## PRD template

```md
# PRD — [Feature name]

## Problem
What user pain or product gap this solves.

## User
Who benefits (e.g. Permiso B student on mobile).

## Goal
Measurable outcome in one paragraph.

## Non-goals
What we are explicitly not doing in this slice.

## User stories
- As a … I want … so that …

## Functional requirements
Numbered, testable behaviors.

## UX requirements
Flows, states, empty/error/loading, keyboard access, Spain Spanish copy notes.

## Data requirements
Questions dataset, filters, IDs, persistence (localStorage vs server), Zod boundaries.

## Analytics
Events to add or change; properties allowed (minimal, no PII, no report free text).

## SEO / indexing impact
New URLs, metadata, `robots`, sitemap, canonical strategy — or “none”.

## Security / privacy impact
API auth, validation, env vars, Supabase, what must stay server-only.

## Mobile requirements
Layout, performance, offline/localStorage behavior if relevant.

## Acceptance criteria
Checklist the implementer can verify without interpretation.

## Risks
Production, legal/copy, dataset, caching, rollback concerns.
```

## Cero Fallos reminders

- **Copy**: Spain Spanish for user-facing text. Do not imply official DGT affiliation.
- **Questions**: Never expose `reference_only`; public surfaces use published filters only. No copying private commercial banks (Practicatest, TodoTest, etc.). Preserve stable question IDs.
- **Simulacro**: `/test` — 30 questions, max 3 errors to pass, no per-question feedback until finish unless PRD explicitly changes product rules.
- **Analytics**: PostHog and Vercel — no names, emails, IPs, report notes, or raw answers unless strictly necessary and approved.
- **Mobile-first**: Design for phone viewport first; desktop is enhancement.
- **Live site**: Treat shipping as production-impacting; note dynamic vs static rendering for randomized or session-specific pages.

## Handoff

When the PRD is stable, use `to-issues.md` to split into vertical Cursor-sized tasks. Flag any issue that must use `tdd.md` (scoring, selection, API, analytics helpers, dataset audit).
