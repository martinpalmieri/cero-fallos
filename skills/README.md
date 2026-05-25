# Cero Fallos agent skills

Local workflow skills for Cursor and other agents. These are **process documentation**, not runtime code. Read the relevant file at the start of a task.

Full production rules remain in [`AGENTS.md`](../AGENTS.md) at the repo root.

## Skills

| Skill | File | When to use |
|-------|------|-------------|
| Grill me | [`grill-me.md`](grill-me.md) | Vague ideas, branching UX, safety/SEO/data uncertainty — **before** planning code |
| To PRD | [`to-prd.md`](to-prd.md) | Feature is clear but needs requirements across routes, data, analytics, mobile |
| To issues | [`to-issues.md`](to-issues.md) | PRD is too big for one session; ship vertical slices |
| TDD | [`tdd.md`](tdd.md) | Risky logic: scoring, selection, APIs, dataset, analytics helpers |
| Architecture audit | [`codebase-architecture-audit.md`](codebase-architecture-audit.md) | After task bursts or before large features; **no drive-by refactors** |

## Typical flows

```txt
New product idea     → grill-me → to-prd → to-issues → implement
Dataset / scoring    → tdd (per issue)
After 5–8 tasks      → codebase-architecture-audit → to-issues for follow-ups
Small bugfix         → AGENTS.md only; skip grill unless scope is unclear
```

## Sensitive work

For security, API routes, Supabase, env vars, analytics, question visibility, scoring, or dataset generation:

1. Apply the relevant skill above.
2. In the final summary, **name which skill and `AGENTS.md` checklists** you used.

Do not copy text from external “agent skills” articles; these files are specific to Cero Fallos.
