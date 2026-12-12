# AGENTS.md — Cero Fallos

## Project context

Cero Fallos is a live Spanish driving theory practice webapp for Permiso B.

Stack:

- Next.js App Router
- React
- TypeScript
- Tailwind
- Zod
- Supabase only for question reports for now
- Vercel Web Analytics

Primary product rule:

- The app is live. Treat every change as production-impacting.
- Do not optimize for cleverness. Optimize for correctness, readability, safety, and maintainability.

## Spanish editorial style

Before writing or editing Spanish user-facing content, read and apply the [editorial style guide](docs/editorial-style-guide.md). This includes interface text, accessible labels, messages, study explanations, guides, and metadata.

## Non-negotiable domain rules

### Question data safety

- Never expose `reference_only` questions in public tests, practice modes, topic pages, APIs, or static exports.
- Public question surfaces must use `getPublishedQuestions()` or a helper that explicitly filters to:
  - `status === "published"`
  - `status === "draft"` only while drafts are intentionally allowed in public
- Do not use `getAllQuestions()` for user-facing features.
- Do not copy questions, answers, images, or wording from private/commercial banks such as Practicatest, TodoTest, AEOL, PONS GO, etc.
- Generated questions must be original wording based on permitted sources.
- Preserve stable IDs. Never regenerate IDs casually.

### Live-site safety

Before changing code that affects production behavior, check:

- Does this affect `/test`, scoring, question visibility, question reports, analytics, SEO, routing, or env handling?
- Could this leak private env vars, service role keys, report contents, or unpublished/internal data?
- Could this break mobile users?
- Could this affect indexing of important pages?
- Could this cause hydration, caching, static/dynamic rendering, or Vercel build issues?

If risk is medium or high, propose the safest minimal change first.

## Development commands

Use pnpm.

```bash
pnpm install
pnpm dev
pnpm lint
pnpm build
```

Before finalizing a code task, run at minimum:

```bash
pnpm lint
pnpm build
```

If the task touches question selection, filtering, scoring, reports, or dataset loading, also add or update targeted tests if a test setup exists. If no test setup exists, state that explicitly and recommend the smallest useful test.

## React / frontend rules

- Prefer Server Components by default in App Router.
- Use Client Components only when state, browser APIs, effects, or event handlers are required.
- Keep components small, boring, and explicit.
- Avoid large “god components”.
- Keep domain logic out of JSX when it can live in `lib/`.
- Avoid unnecessary `useEffect`. Derive state when possible.
- Avoid duplicating server/client data logic.
- Avoid premature abstraction. Create abstractions only after repeated real usage.
- Use semantic HTML first.
- Forms, buttons, links, and inputs must be accessible by keyboard.
- Do not use `div` as a button.
- Use `next/link` for internal navigation.
- Use `next/image` only when it actually helps and does not complicate the page unnecessarily.
- Keep Tailwind classes readable. Extract components when markup becomes noisy.

## TypeScript rules

- No `any` unless there is a clear, documented reason.
- Prefer `unknown` plus narrowing over `any`.
- Use Zod schemas at boundaries: JSON data, API request bodies, env validation, external inputs.
- Keep types close to the data/model they describe.
- Do not silence TypeScript errors with casts unless the runtime guarantee is obvious and documented.

## Next.js App Router rules

- Be explicit about rendering mode when needed.
- `/test` must remain dynamic if every visit should generate a different exam.
- Do not accidentally statically cache randomized or user-specific behavior.
- Keep server-only logic out of client bundles.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to client code.
- Env vars available in the browser must use `NEXT_PUBLIC_`.
- API routes must validate inputs and return safe error messages.

## Supabase rules

- Service role key is server-only.
- Do not import admin Supabase clients into Client Components.
- Report APIs must avoid storing unnecessary personal data.
- Report note/free-text content must not be sent to analytics.
- If env vars are missing, preserve current safe fallback behavior unless explicitly changing it:
  - API returns 503
  - client falls back to localStorage

## Analytics rules

Tracked events should remain low-risk and non-personal.
Do not send:

- free-text report notes
- names
- emails
- IP-derived data
- raw answers if not needed
- anything that can identify a user

Allowed event properties should be minimal and product-oriented.

## Security review checklist

For every PR/task, check:

- No secrets in code, logs, client bundles, or docs.
- No service-role key outside server-only code.
- No unvalidated request body in API routes.
- No user-controlled HTML rendering.
- No unsafe `dangerouslySetInnerHTML` unless explicitly reviewed.
- No private/internal question data exposed.
- No analytics payload with personal/free-text data.
- No new dependency unless necessary and justified.
- No dependency added for trivial logic.

## Production risk checklist

For every task, explicitly think through the boring failure modes before writing code.

Check for:

- committed secrets or auth tokens in tracked files
- `.env`, `.env.local`, `.env.*.local`, logs, screenshots, or docs containing real keys
- service-role or admin credentials reachable from client code
- Supabase RLS policies that are missing, too broad, or inconsistent with API usage
- public API routes without input validation
- public write endpoints without basic rate limiting
- API handlers that leak stack traces, provider errors, or environment details
- client components importing server-only modules or large datasets
- repeated data loading, N+1-style loops, or unnecessary work inside render paths
- analytics events sending free text, URLs, personal data, or report notes
- admin-like behavior protected only by “is logged in” rather than ownership/role checks
- mobile regressions, especially on 360px–430px screens

If a task touches API routes, Supabase, env vars, analytics, question reports, or data loading, include this checklist in the implementation plan and final response.

## API and rate-limit rules

Public API routes must be defensive by default.

For every API route:

- accept only the required HTTP methods
- validate the request body before using it
- limit string lengths and enum values
- reject invalid JSON safely
- return generic errors to the client
- log useful server-side errors without exposing secrets
- avoid storing unnecessary personal data
- avoid returning internal configuration
- add rate limiting to public write endpoints when practical

For `/api/question-reports` specifically:

- validate `questionId`, `reason`, and optional note/context
- keep note/free-text out of analytics
- do not store IP addresses unless explicitly required
- rate-limit repeated submissions
- preserve safe fallback behavior when Supabase is unavailable

## Server/client boundary rules

Keep privileged code server-only.

- Any module using `SUPABASE_SERVICE_ROLE_KEY` must be server-only.
- Prefer adding `import "server-only";` to admin/server Supabase modules.
- Client Components must never import admin clients, service-role helpers, or server-only env logic.
- Browser code may only use `NEXT_PUBLIC_*` variables.
- Do not pass secrets, raw env objects, or private database rows to Client Components.
- If a server helper can accidentally be imported by the client, split it into explicit server/client files.

## Data access and performance rules

Before adding data access or heavy client logic, check where the work runs.

- Load and validate the full question dataset server-side when possible.
- Do not import large JSON datasets directly into Client Components unless there is a deliberate reason.
- Pass only the data needed for the current route/session.
- Avoid repeated filtering/mapping of large arrays inside render paths.
- Memoize derived client data only when it prevents real repeated work.
- Keep static/content pages as Server Components unless interactivity is required.
- Inspect `next build` output when adding large client components or assets.

## Security audit task trigger

Create or update a security audit task when any of these change:

- Supabase schema, policies, or service-role usage
- API routes
- env variable handling
- analytics/event payloads
- user-generated text or reports
- file uploads
- auth or admin functionality
- payment, email, or third-party API integrations
- large dataset loading or client bundle behavior

The audit should produce or update:

```txt
docs/security-audit.md
```

and include:

- checked areas
- high/medium/low findings
- what was fixed
- what was deferred
- manual actions required, such as rotating keys

## Decision-challenging rule

Challenge code decisions before implementing.

For any non-trivial change, first answer:

1. What is the smallest safe change?
2. What existing helper or pattern should be reused?
3. What could go wrong in production?
4. Is this adding accidental complexity?
5. Does this affect question visibility, correctness, SEO, analytics, or env handling?
6. Is there a simpler user-facing solution?

Do not proceed with a broad refactor when a targeted fix is enough.

## Agent skills

This repo has local workflow skills in `skills/`.

Before non-trivial work, pick the relevant skill:

- `skills/grill-me.md` — clarify vague ideas before planning.
- `skills/to-prd.md` — turn a clarified idea into requirements.
- `skills/to-issues.md` — split requirements into small vertical tasks.
- `skills/tdd.md` — implement risky logic behavior-first/test-first.
- `skills/codebase-architecture-audit.md` — periodically inspect module boundaries and agent-friendliness.

Use skills as process guidance, not runtime code.
Do not copy external skill text verbatim.

For tasks touching security, API routes, Supabase, env vars, analytics, question visibility, scoring, or dataset generation, explicitly mention which skill/checklist was applied.

See `skills/README.md` for when to chain skills (e.g. grill → PRD → issues).

## File-specific guidance

- `data/dgt/`: treat as product-critical content, not random fixtures.
- `combined.seed.json`: must not contain duplicated IDs.
- `lib/questions/loadQuestions.ts`: data boundary; keep validation strict.
- `lib/questions/schema.ts`: schema boundary; changes may invalidate dataset.
- `lib/questions/createExam.ts`: correctness-critical; avoid randomness bugs and duplicates.
- `/api/question-reports`: security-sensitive; validate input and avoid leaking internals.
- `/test`: product-critical; avoid static rendering and broken mobile UX.

## PR / final response expectations for agents

When finishing a task, report:

- What changed
- Why this approach was chosen
- Commands run and results
- Risks or follow-ups
- Any production-impacting behavior

Do not claim tests passed unless you actually ran them.
