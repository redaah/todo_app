# Code Locality Specification

Locality reduces the number of files agents must load to understand a feature.

## 1. Colocate by Change Frequency

- Files that change together should live together.
- Group by feature, not by file type (e.g., `tasks/` over `controllers/` + `models/`).
- Use git history to identify which files are modified as a unit.

## 2. Maximum Folder Nesting

- **Max 3 levels** of folder depth from project root.
- Flat structures are faster to navigate and easier to describe.

```text
# Good
src/auth/login.ts
src/auth/logout.ts

# Bad
src/modules/features/auth/actions/login.ts
```

## 3. CLAUDE.md File Ordering

- List files by **importance** (most-used or most-modified first).
- Agents read top-down; front-load critical context.
- Example:
  ```markdown
  ## Files
  - `index.ts` — main exports (read first)
  - `core.ts` — primary logic
  - `utils.ts` — helpers (read only if needed)
  ```

## 4. Explicit Re-exports

- Every folder with multiple files must have an `index` file.
- Re-export only the public API; hide internal implementation.
- This allows agents to load one file to understand the surface area.

```typescript
// src/components/tasks/index.ts
export { taskRoutes } from './task-routes.js'
export { listTasksOldestFirst } from './task-queries.js'
```

## 5. Hot Zones

- Mark folders that change frequently with a comment in CLAUDE.md.
- Hot zones help agents prioritize where to look for recent changes.

```markdown
## Folders
- `src/payments/` — **HOT ZONE**: active development
- `src/legacy/` — stable, rarely modified
```
