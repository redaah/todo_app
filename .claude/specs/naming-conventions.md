# Naming Conventions

Agents find code by its name. Use **descriptive names with full context**.

## General Rules

1. Name files after what they DO, not what they ARE.
2. Name functions `verb + context + target`.
3. No unclear abbreviations.
4. Make side effects visible in the name when it matters (`save`, `update`, `delete`).
5. Domain words come from `glossary.md`.

## Examples (shown in each casing style)

| ❌ | ✔ |
|----|----|
| `handleData()` | `parseTaskFormBody()` |
| `service.ts`, `router.ts` | `database-connection.ts`, `task-routes.ts` |
| `doStuff()` | `markTaskDone()` |

## Casing for This Stack (TypeScript)

Files use **kebab-case** (chosen at sprint zero).

| Thing | TypeScript |
|-------|------------|
| Files | `kebab-case.ts` |
| Test files | `<name>.test.ts` (vitest), `<name>.spec.ts` (Playwright, in `tests/`) |
| Functions | `camelCase` |
| Types | `PascalCase` |
| Constants | `UPPER_SNAKE` |
| Folders | `kebab-case` |

Be consistent across the whole project.
