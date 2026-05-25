# To issues — vertical slices from a PRD

Use when a PRD is too large for one Cursor session, implementation should ship incrementally, or deployment risk needs staging.

## Rules

- **Vertical slices** over horizontal layers (e.g. “user can complete flow on `/jugar`” before “extract shared game utils everywhere”).
- Each issue delivers a **usable product increment** deployable to production.
- Each issue has **acceptance criteria** copied or refined from the PRD.
- Each issue lists **files likely touched** (paths, not vague areas).
- Each issue includes **validation commands** (`pnpm lint`, `pnpm build`, targeted tests if any).
- State **dependencies** between issues; blockers must be explicit.
- Keep issues small enough for **one focused Cursor session** (roughly half a day of agent work).

## Cero Fallos preference

```txt
Ship small, validate on production constraints, then continue.
```

Examples of good slicing:

- `/primer-coche`: landing + minimal quiz before a full “marketplace.”
- `/jugar`: CSS/asset MVP before a full game engine.
- Dataset: audit script or one validation rule before a full admin UI.
- Reports API: validation + rate limit before dashboard tooling.

Bad slicing:

- “Refactor all clients” with no user-visible outcome.
- “Add types everywhere” without a feature boundary.
- Dataset + SEO + analytics in one issue unless truly inseparable.

## Per-issue checklist

Before marking an issue ready:

- [ ] Uses `getPublishedQuestions()` (or correct filter) if questions are shown
- [ ] No `reference_only` in public paths
- [ ] Server/client boundary clear for new code
- [ ] Analytics events reviewed against privacy rules
- [ ] Mobile smoke path described in acceptance criteria if UI changes

## Output format

```md
# Implementation issues — [Feature]

## Issue 001 — [Title]
### Goal
### Scope
### Files likely touched
### Acceptance criteria
### Validation
pnpm lint
pnpm build
# plus any targeted test command
### Depends on
none | Issue 00N

## Issue 002 — ...
```

## Issue sizing guide

| Signal | Split further |
|--------|----------------|
| Touches `lib/questions/createExam.ts` or scoring | Own issue; use `tdd.md` |
| New API route | Own issue; validation + tests |
| SEO new route | Metadata + page + sitemap in one vertical slice if possible |
| Pure copy/content | Can bundle if no logic |

## Handoff

Implement issues in dependency order. After risky logic lands, note in the PR which skill/checklist was applied (`tdd`, security checklist in `AGENTS.md`).
