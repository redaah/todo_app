# Code Guidelines Specification

These rules exist to minimize context noise and maximize agent reliability.

## 1. File Size

- Max **100–150 lines** per file, including documentation.
- If a file grows beyond this, split it semantically:
  - functions, components and modules must remain whole.

## 2. Atomic Functions

- Each function should do exactly one thing.
- Prefer small, composable functions that are easy to test.
- Avoid deeply nested logic.
- React components render; domain rules (limits, overdue, filters) live in plain
  functions next to them, so they can be unit-tested without rendering.

## 3. Naming

- Use descriptive, context-rich names (see `naming-conventions.md`).
- Avoid generic names like `util`, `helper`, `handleData`.
- Prefer names like `parseLanesExportJson` or `countCardsInColumn`.

## 4. Error Handling

- Fail loudly and explicitly; avoid silent failures.
- Always return meaningful error messages or typed error objects.
- Use clear error boundaries so agents can reason about failures.

## 5. Imports / Exports

- Use explicit named imports; no wildcard imports, no default exports except where a
  tool requires one (config files).
- Services must not import components.
- Public surface of a module should be minimal and documented.

## 6. Lazy Context Loading

- Agents should follow this loading order:
  1. Claude.md (folder overview)
  2. Index/exports file (public API)
  3. Full implementation (only if needed)
- Design code so step 1-2 often suffices.

## 7. Comment Threshold

- Only comment non-obvious logic.
- Avoid comments that restate what the code does.
- Good: `// Compound index keeps card order stable per column`
- Bad: `// Loop through cards`

## 8. No Redundant Doc Comments

- Skip TSDoc if function name + types are self-explanatory.
- Add TSDoc only when behavior is non-obvious or has important caveats.

```typescript
// No comment needed
function findCardById(cards: Card[], cardId: CardId): Card | undefined { ... }

/**
 * A card is overdue when its due date is before today (local time)
 * and it is not in the board's last column.
 */
function isCardOverdue(card: Card, board: Board, today: Date): boolean { ... }
```

## 9. Prefer Types Over Runtime Validation

- Use static types to catch errors at development time.
- Reserve runtime validation for external boundaries (user input, imported JSON files).
- See `type-safety.md` for detailed typing requirements.

## 10. TypeScript Tooling

- **Formatter:** Prettier (`.prettierrc`); `npm run format` writes, `npm run format:check` checks.
- **Linter:** ESLint flat config (`eslint.config.js`) with `typescript-eslint` strict,
  plus the React hooks rules. No `.eslintrc.*`.
- **Strictness:** `"strict": true` in `tsconfig.json`; no `any` (use `unknown` and
  narrow). `tsconfig.json` includes tests so they are type-checked; `tsconfig.build.json`
  extends it, leaves tests out, and is used by `npm run build`.
- **Styling:** CSS Modules (`*.module.css`) per component; theme colours are CSS custom
  properties in `src/global-theme.css`, switched by `prefers-color-scheme`.
- **Never** render user text as HTML (`dangerouslySetInnerHTML` is banned).
