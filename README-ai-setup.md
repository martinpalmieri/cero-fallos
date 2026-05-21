# AI setup for Cero Fallos

Add these files to the repository root:

```txt
AGENTS.md
.cursor/rules/000-project-context.mdc
.cursor/rules/100-react-frontend.mdc
.cursor/rules/200-security-live-site.mdc
.cursor/rules/300-question-dataset.mdc
.agents/skills/challenge-code-decisions/SKILL.md
.agents/skills/live-site-safety-review/SKILL.md
.agents/skills/react-frontend-review/SKILL.md
```

## How to use

### Cursor

Cursor should pick up `.cursor/rules/*.mdc` as project rules.

Use these prompts:

```txt
Before coding, apply the project rules and challenge the implementation plan.
```

```txt
Review this change with the security-live-site and question-dataset rules before editing.
```

### Codex / agent skills

Repo-scoped skills live in:

```txt
.agents/skills/<skill-name>/SKILL.md
```

Use explicit prompts when you want a specific workflow:

```txt
Use the challenge-code-decisions skill before implementing this.
```

```txt
Use the live-site-safety-review skill on this diff.
```

```txt
Use the react-frontend-review skill on this component.
```

## Recommended workflow

1. Ask the agent for a short implementation plan.
2. Force it to challenge the plan.
3. Let it implement the smallest safe change.
4. Run `pnpm lint`.
5. Run `pnpm build`.
6. Ask for a live-site safety review before merging.
