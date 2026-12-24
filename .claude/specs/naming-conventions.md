# Naming Conventions

Agents find code by its name. Use **descriptive names with full context**.

## General Rules

1. Name files after what they DO, not what they ARE.
2. Name functions `verb + context + target`.
3. No unclear abbreviations.
4. Make side effects visible in the name when it matters (`save`, `update`, `delete`).
5. Domain words come from `glossary.md`.

## Examples

| ❌ | ✔ |
|----|----|
| `handleData()` | `parseLanesExportJson()` |
| `service.ts`, `utils.ts` | `lanes-database.ts`, `card-title-rules.ts` |
| `doStuff()` | `moveCardToColumn()` |

## Casing for This Stack (TypeScript + React)

Files use **kebab-case** (chosen in sprint zero).

| Thing | Rule | Example |
|-------|------|---------|
| Files | `kebab-case.ts` / `kebab-case.tsx` | `card-tile.tsx` |
| CSS Modules | `<component-file>.module.css` | `card-tile.module.css` |
| Test files | `<name>.test.ts(x)` (vitest), `<name>.spec.ts` (Playwright in `tests/`) | `card-title-rules.test.ts` |
| Functions | `camelCase` | `countCardsInColumn` |
| React components | `PascalCase` | `CardTile` |
| Hooks | `useCamelCase` | `useBoardCards` |
| Types | `PascalCase` | `ChecklistItem` |
| Constants | `UPPER_SNAKE` | `MAX_CARD_TITLE_LENGTH` |
| Folders | `kebab-case`, plural glossary term | `checklist-items/` |

Be consistent across the whole project.
