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
