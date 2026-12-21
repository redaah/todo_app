# Code Guidelines Specification

These rules exist to minimize context noise and maximize agent reliability.

## 1. File Size

- Max **100–150 lines** per file, including documentation.
- If a file grows beyond this, split it semantically:
  - functions, classes, and modules must remain whole.

## 2. Atomic Functions

- Each function should do exactly one thing.
- Prefer small, composable functions that are easy to test.
- Avoid deeply nested logic.

## 3. Naming

- Use descriptive, context-rich names (see `naming-conventions.md`).
- Avoid generic names like `util`, `helper`, `handleData`.
- Prefer names like `parseTaskFormBody` or `listTasksOldestFirst`.

## 4. Error Handling

- Fail loudly and explicitly; avoid silent failures.
- Always return meaningful error messages or typed error objects.
- Use clear error boundaries so agents can reason about failures.

## 5. Imports / Exports

- Use explicit imports instead of wildcard imports where possible.
- Services must not import components.
- Public surface of a module should be minimal and documented.

## 6. Lazy Context Loading

- Agents should follow this loading order:
  1. CLAUDE.md (folder overview)
  2. Index/exports file (public API)
  3. Full implementation (only if needed)
- Design code so step 1-2 often suffices.

## 7. Comment Threshold

- Only comment non-obvious logic.
- Avoid comments that restate what the code does.
- Good: `// Keep default journal mode: WAL breaks on Docker bind mounts`
- Bad: `// Loop through tasks`

## 8. No Redundant Doc Comments

- Skip JSDoc if function name + type annotations are self-explanatory.
- Add JSDoc only when behavior is non-obvious or has important caveats.

```typescript
// No doc comment needed
function findTaskById(taskId: number): Task | undefined {
  // ...
}

/**
 * Trims the title and refuses it if empty or longer than 200 characters.
 * Returns the trimmed title on success.
 */
function validateTaskTitle(rawTitle: string): string {
  // ...
}
```

## 9. Prefer Types Over Runtime Validation

- Use static types to catch errors at development time.
- Reserve runtime validation for external boundaries (form posts, env vars).
- See `type-safety.md` for detailed typing requirements.

## 10. TypeScript Tooling

- **Formatter:** Prettier (`.prettierrc`); `npx prettier --check .` must pass.
- **Linter:** ESLint flat config (`eslint.config.js`) with typescript-eslint's strict
  preset; `npx eslint .` must pass with no warnings.
- **Strictness:** `"strict": true` in `tsconfig.json`; no `any`.
- **Build vs type check:** `npm run build` uses `tsconfig.build.json` (extends
  `tsconfig.json`, excludes `**/*.test.ts` and `tests/`); `npx tsc --noEmit` uses
  `tsconfig.json`, which includes tests so they get type-checked.
