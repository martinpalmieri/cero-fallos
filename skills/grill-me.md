# Grill me — clarify before building

Use this skill when a feature is vague, product direction is uncertain, UX can branch several ways, or safety/legal/SEO/data risks are possible. Also use when someone says “let’s build X” without enough detail.

Do **not** start implementation until the open decisions below are resolved or explicitly deferred with a documented default.

## Workflow

1. **Restate the goal** in one or two sentences. Confirm you understood the user’s intent, not a guess.
2. **List known facts** from the request, prior conversation, and repo (routes, existing helpers, constraints in `AGENTS.md`).
3. **Identify missing decisions** — only what blocks a safe, minimal implementation plan.
4. **Explore the repo first** when code can answer a question (grep, read `lib/`, check routes under `app/`). Ask the user only what the repo cannot resolve.
5. **Map dependencies** between decisions (e.g. analytics event names depend on UX flow; scoring rules depend on mode).
6. **Stop** when there is shared, implementation-ready understanding — or a short list of deferred items with chosen defaults.

## Cero Fallos checks

For every idea, explicitly consider:

| Area | Question |
|------|----------|
| Question visibility | Does this surface questions? Will `reference_only` or unpublished data leak? |
| Public data API | Will code use `getPublishedQuestions()` (or equivalent), not `getAllQuestions()`? |
| `/test` | Does this affect simulacro length (30), pass rule (max 3 errors), feedback timing, or randomization? |
| SEO / indexing | New routes, metadata, canonicals, or crawlability changes? |
| Analytics | New PostHog/Vercel events? Any free text, PII, or report notes in payloads? |
| Mobile UX | Touch targets, layout on small screens, performance on mid-tier phones? |
| Supabase / API / env | New API routes, service role usage, env vars, rate limits, 503 fallbacks? |
| Dataset / content | New questions, ID changes, or wording from non-permitted banks? |
| Rendering | Static vs dynamic caching, hydration, user-specific or randomized pages? |

## Output format

Produce this structure in the chat (or a scratch doc the user approves):

```md
# Grill result

## Goal
...

## Known facts
...

## Open decisions
1. ...

## Repo findings
...

## Recommendation
...
```

Under **Recommendation**, prefer the smallest safe scope and name which follow-up skills apply (`to-prd`, `to-issues`, `tdd`).

## When to skip

Skip or shorten this skill for:

- Obvious typos or copy fixes with no product logic.
- Single-file changes where `AGENTS.md` already fully specifies behavior.
- Tasks where the user pasted explicit acceptance criteria and file paths.

Still run the Cero Fallos checks mentally even when skipping the full template.
