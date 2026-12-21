# data/

Holds the SQLite database file (`todo-app.db`), created by the app at start.

- Git-ignored except this file (`data/*`, `!data/Claude.md`)
- Path set by `DATABASE_URL` (`/app/data/todo-app.db` in Docker, `./data/todo-app.db` on the host)
- Do not read the `.db` file to learn the schema: read
  `src/components/tasks/task-table-schema.ts` (the `tasks` table) and `task-queries.ts` instead
