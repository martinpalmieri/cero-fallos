# TDD — behavior-first for risky logic

Use when changing logic where bugs hurt users, SEO, security, or data integrity. Prefer this over “implement then hope” for the areas below.

## When to use

- Question selection and exam assembly (`lib/questions/createExam.ts`, filters)
- Scoring and pass/fail rules (`/test`, practice modes)
- Timers and session boundaries
- Progress and `localStorage` persistence
- API input validation and rate limiting (`app/api/question-reports/route.ts`, etc.)
- Analytics payload builders (`lib/analytics/events.ts`)
- Dataset load/validate scripts (`lib/questions/loadQuestions.ts`, `data/dgt/`)
- Source-policy and `reference_only` guards
- Supabase server boundaries

## Workflow

1. **Name behaviors** to protect (given/when/then style, plain language).
2. **Check test setup** — look for Vitest/Jest/playwright config, existing `*.test.ts` / `*.spec.ts`.
3. **If tests exist**: write failing tests first; implement minimal code; refactor only when green.
4. **If no tests**: add the **smallest** useful test only when low risk (pure functions, no heavy fixtures). Otherwise document manual cases and keep logic in testable pure functions in `lib/`.
5. **Avoid** hiding correctness rules inside JSX or large client components.
6. **Run** `pnpm lint`, `pnpm build`, and any test command you added.

## Behaviors to protect (Cero Fallos)

| Behavior | Expectation |
|----------|-------------|
| `reference_only` | Never in public tests, practice, topics, APIs, exports |
| Published filter | Public paths use published (and intentional draft) helpers only |
| Simulacro size | `/test` uses 30 questions unless product explicitly changes |
| Pass threshold | Max 3 errors to pass unless product explicitly changes |
| Feedback timing | No per-question feedback during simulacro until finish |
| Reports API | Validates body (Zod), rate limits, safe errors, no internal leaks |
| Missing Supabase env | API 503; client localStorage fallback preserved unless changing |
| Analytics | No free text, PII, report notes, or unnecessary raw answers |

Extend the table for the specific task; do not assume defaults changed without PRD approval.

## If automated tests are not worth adding yet

- List **manual test cases** (steps + expected result).
- Extract logic to **pure functions** in `lib/` with explicit inputs/outputs.
- In the PR summary, state that no test harness exists and recommend the smallest future test.

## Required output (in PR or final agent message)

```md
## Behaviors protected
- ...

## Tests added/updated
- ... or "none — manual cases below"

## Manual fallback if no test setup
1. ...

## Commands run
pnpm lint — ...
pnpm build — ...
# tests if any
```

## Anti-patterns

- Testing implementation details (internal variable names) instead of outcomes.
- Snapshotting entire question JSON blobs without stable fixtures.
- Mocking `getAllQuestions()` for user-facing behavior tests — use published fixtures.
- Skipping lint/build because “only logic changed.”

## Coordination

- Large features: behaviors should appear in PRD acceptance criteria (`to-prd.md`) and issue scope (`to-issues.md`).
- After implementation, security-sensitive paths still need the `AGENTS.md` security checklist.
