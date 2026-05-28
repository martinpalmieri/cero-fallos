# Codebase architecture audit — agent-friendly structure

Use after several Cursor tasks, after a feature burst, before a large feature, or when files feel too large, duplicated, or hard for agents to navigate.

**Do not refactor during this audit** unless the user explicitly asks. Produce concrete follow-up tasks instead.

## Workflow

1. Skim recent git history or the user’s list of touched areas.
2. Read hotspots (below) and any modules repeatedly mentioned in bugs or agent confusion.
3. Answer the audit questions honestly with file paths.
4. Output the template; prioritize **small, safe** follow-ups over rewrites.

## Audit questions

- Where does one concept require jumping across too many small files?
- Where is a component doing too much (state + fetching + domain rules + markup)?
- Where is domain logic trapped inside JSX or client components?
- Where are server/client boundaries unclear or duplicated?
- Where are modules shallow wrappers around one-liners (noise without benefit)?
- Where is too much data passed to the client (full datasets, internal fields)?
- Where would a single deeper module prevent repeated agent mistakes?
- Where are naming or `status` semantics confusing (`published`, `draft`, `reference_only`)?

## Cero Fallos hotspots

Inspect these when relevant; not every audit needs every file.

```txt
lib/questions/*          — load, schema, createExam, filters
data/dgt/*               — seed content, IDs, combined.seed.json
components/PracticeClient.tsx
components/ExamClient.tsx
components/game/DrivingPhaserGame.tsx
components/MistakesClient.tsx
lib/analytics/events.ts
app/api/question-reports/route.ts
app/test/                — dynamic exam, mobile UX
```

Also note cross-cutting concerns: `AGENTS.md` rules vs actual code, analytics privacy, env handling.

## Output format

```md
# Codebase architecture audit

## Summary
2–4 sentences on overall health and main friction.

## Confusing areas
| Area | Symptom | Paths |
|------|---------|-------|

## High-value refactors
Small changes with clear payoff (not “rewrite app”).

## Do not refactor yet
Areas that are messy but stable, risky, or low ROI now.

## Suggested small tasks
Numbered tasks sized for one Cursor session; optional link to `to-issues.md` style.
```

## Grading guidance

**High-value refactor** examples:

- Move exam scoring out of `ExamClient.tsx` into `lib/` with tests (`tdd.md`).
- Single helper for “public question list” used by two routes that duplicated filter logic.
- Split a 400-line client into container + presentational only when behavior is unchanged.

**Do not refactor yet** examples:

- Working SEO pages over renaming folders for aesthetics.
- `data/dgt/` bulk moves during active content editing.
- Broad Tailwind class extraction with no behavior benefit.

## Cadence

- Light pass: after **5–8** agent tasks on the same area.
- Deeper pass: before multi-route features (new modes, new APIs, dataset pipeline changes).

## Handoff

Turn **Suggested small tasks** into issues via `to-issues.md`. Risky extractions should reference `tdd.md` in the issue.
