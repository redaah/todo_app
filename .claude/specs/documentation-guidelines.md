# Documentation Guidelines

Documentation is **context-first** and **machine-oriented**.

## 1. Folder `Claude.md`

Every folder must contain a `Claude.md`. One exception: never put a `Claude.md` (or any
other non-agent `.md`) inside `.claude/agents/`. Claude Code loads every `.md` there as an
agent, so it would show up as a broken agent. `.claude/` itself is covered by its
`CLAUDE.md`: do not add a second `Claude.md` (same file on a case-insensitive disk).
`public/` has no `Claude.md` either: Vite publishes every file there to the live site, so
`.claude/CLAUDE.md` describes it instead.

A folder `Claude.md` describes:

- **Purpose** — what this folder is responsible for.
- **Structure** — subfolders and important files.
- **Dependencies** — which services/components it depends on, and which depend on it.
- **Conventions** — naming, patterns, or special rules for this folder.
- **Notes for Agents** — anything that helps LLMs act correctly (known pitfalls,
  examples, important invariants).

Keep this short, structured, and skimmable.

## 2. Style

- Prefer bullet points and headings over long paragraphs.
- Keep docs under ~150 lines per file.
- Avoid duplication; link or reference other specs where possible.

## 3. Human vs Agent Docs

- Human-facing conceptual docs can live in `README.md`.
- Agent-facing, operational docs live in `.claude/specs/` and folder `Claude.md`.
  Root `specs/` holds Playwright test plans, not rules.
