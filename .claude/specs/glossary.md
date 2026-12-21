# Domain Glossary

Maps the words people use for this product to the code that implements them.
Agents read it to turn a request ("archive a todo") into the right files.

`/sprint-zero` fills the first entries from the product definition's domain entities.
Add a term whenever a new domain idea appears; update code references when you rename.

## Rules

- Use these terms everywhere: in backlog items, tests, code names and docs.
- One concept, one name. If two words mean the same thing, pick one and list the
  other under **User terms**.
- Code names follow `naming-conventions.md` (for example `TodoItem` type, `todo-items`
  table or `todo_items`, depending on the stack).

## Entry Format

```markdown
### {Term}

**User terms**: {words people say for it}
**Code constructs**: {files, types, tables, routes; `TBD` until code exists}
**Domain invariants**: {rules that must always hold, written so a test could fail}
**Related**: {other glossary terms}
```

---

## Terms

<!-- One entry per entity from the product definition's Domain Entities table.
     Copy its business rules into "Domain invariants". -->

### Task

**User terms**: task, to-do, todo, item, thing to do; complete, tick, check off, mark done
**Code constructs**: `src/components/tasks/` — type `Task` (`task-types.ts`); table `tasks`
(`id`, `title`, `done` 0/1, `created_at_ms`) in `task-table-schema.ts`, stored in the SQLite
file named by `DATABASE_URL` (`data/todo-app.db`); `listTasksOldestFirst`,
`insertTask`, `findTaskById`, `markTaskDone` (`task-queries.ts`); task list page
`renderTaskListPage` (`task-list-page.ts`); routes `GET /`, `POST /tasks`,
`POST /tasks/:id/done` (`task-routes.ts`)
**Domain invariants**:
- A task title is 1–200 characters after trimming spaces; empty titles are refused.
  Characters are Unicode code points (one emoji counts as one).
- A new task starts open (not done).
- A done task stays done (no undo in the MVP).
- Tasks are listed oldest first (by created time); equal times list the lower id first.
- Open and done tasks are listed together in that one order, never grouped.
- A task has a title, a done flag and a created time.
**Related**: Add-task form

### Add-task form

**User terms**: add form, new task box, title field
**Code constructs**: `src/components/tasks/add-task-form.ts` — `validateTaskTitle`,
`renderAddTaskForm`, `MAX_TASK_TITLE_CODE_POINTS`; posts to `POST /tasks` (`task-routes.ts`)
**Domain invariants**:
- A refused title answers 400 and re-renders the home page with one error line.
  A missing field or a body that is not a readable form counts as a blank title.
- A post body over 64 KiB is refused with 413 before it is read; nothing is saved.
- The server is the only judge: the input has no `maxlength` or `required`.
- A too-long title is kept in the input exactly as typed; a blank one leaves it empty.
- A saved title redirects 303 to `/`, where the new task is the last row.
**Related**: Task
