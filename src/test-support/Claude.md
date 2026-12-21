# src/test-support/

Helpers shared by vitest tests only. Excluded from the build (`tsconfig.build.json`);
app code never imports from here.

## Files
- `task-test-database.ts` — `createTempTaskDatabasePath()` (temp path, file not created),
  `openTempTaskDatabase()` (opens a connection, file exists), `seedTask(database, task)`
  inserts a row straight into `tasks` and returns its id
- `read-task-rows-from-html.ts` — `readTaskRowsFromHtml(html)` reads each
  `data-testid="task-row"` (title HTML, checkbox checked / disabled) with regexes
- `read-html-tag.ts` — `findOpeningTag`, `hasAttribute`, `readElementText` for single tags

## Conventions
- Never touch `data/todo-app.db`: use a temp file or `:memory:`
- Tests remove their temp folder and close their connection in `afterEach`
- Regex readers rely on the markup contract in `roadmap/designs/F1-code-design.md`
