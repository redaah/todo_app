# ADR-004: Task row markup contract; titles only as element text

Status: Accepted (sprint-001, F1 and F3)

## Context

Tests read task rows from raw HTML with regexes (`src/test-support/`), and Playwright
finds checkboxes by their accessible name. The F3 screen spec asked for
`aria-label="Mark {title} done"` on each checkbox, which would put user text inside an
attribute. Ticking a task must work with plain form posts and no client framework.

## Decision

- Each task is `<li data-testid="task-row">` with exactly one checkbox first, named by
  `aria-labelledby="task-title-{id}"`. The title sits in
  `<span data-testid="task-title" id="task-title-{id}">`. No `aria-label` with the title.
- Task titles appear only as escaped element text, never inside an attribute. The only
  attribute holding user text is the add-task input's escaped `value` (the kept draft).
- An open row wraps its checkbox in a POST form to `/tasks/{id}/done` that submits on
  change (`onchange="this.form.submit()"`). A done row has no form and a bare
  `checked disabled` checkbox; its title gets `task-title--done` (struck through).
- Done is final: there is no way back to open.

## Consequences

- One place to check for escaping; the screen spec F3 was amended to match.
- The checkbox's accessible name is the task title, so e2e specs use
  `getByRole('checkbox', { name: title, exact: true })` and `getByLabel('Title', { exact: true })`.
- Changing this markup breaks the regex test helpers; change both together.

Source: `roadmap/designs/F1-code-design.md`, `roadmap/designs/F3-code-design.md`.
