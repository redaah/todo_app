# F3 — Complete a task
Figma: none
Reference image: none (app not running; no existing screen to screenshot)
Components: none exist yet. Extends F1's task row (`roadmap/designs/F1-task-list.md`)
inside `src/components/tasks/task-routes.ts`. No new component file is needed; one
small HTML-string helper (e.g. `renderTaskRow`) covers both row states.
Tokens: none exist. Use plain inline CSS or one `<style>` block shared with F1.
Fixed values: struck-through title color `#595959` on white (contrast 7:1, passes AA);
open title keeps F1's text color. No new colors beyond that.

## What the person does
Ticks the box next to an open task. The page reloads at `/` and that task's title is
struck through, its box ticked and greyed out. There is no undo in the MVP.

## Layout (one task row, inside F1's list)
Left to right on one line: checkbox, then title.

### Open row
```html
<li data-testid="task-row">
  <form method="post" action="/tasks/{id}/done" class="task-done-form"><input type="checkbox" aria-labelledby="task-title-{id}" onchange="this.form.submit()"></form>
  <span data-testid="task-title" id="task-title-{id}">{title}</span>
</li>
```
- Form is inline (`display:inline` or flex row) so the row looks like F1's plain row.
- The form has no visible submit button; the checkbox `onchange` is the only script.
- `{id}` is the numeric task id. `{title}` is HTML-escaped and appears only as element
  text (never in an attribute; F1 markup contract). The form wraps only the checkbox
  (`display: contents`). Amended at sprint planning to match F3-code-design.md.

### Done row
```html
<li data-testid="task-row">
  <input type="checkbox" aria-labelledby="task-title-{id}" checked disabled>
  <span data-testid="task-title" id="task-title-{id}" class="task-title--done">{title}</span>
</li>
```
- No form: nothing to submit.
- Title style: `text-decoration-line: line-through` (the e2e test reads the computed
  value), color `#595959`.
- Checkbox: `checked` and `disabled` attributes, both present (AC-6). Open rows have
  neither.

## States
- **Open row:** unchecked, enabled checkbox; plain title.
- **Submitting:** browser does a normal form post; no spinner. Server answers
  `303 Location: /`, page reloads.
- **Done row:** checked, disabled checkbox; struck-through grey title.
- **Already done, posted again** (e.g. stale tab): `303 Location: /`, task stays done,
  no error shown (AC-5).
- **Not found** (`/tasks/999/done`, `/tasks/abc/done`): status 404, small HTML page:
  heading "Task not found", then a link "Back to tasks" pointing to `/`. No database
  change (AC-3, AC-4). Do not echo the id from the URL in the page.
- **Mixed list:** open and done rows stay in F1's order (oldest first); completing a
  task does not move it.
- **Long titles (up to 200 characters, emoji included):** title wraps
  (`overflow-wrap: anywhere`); checkbox stays top-aligned (`align-items: flex-start`)
  and never shrinks (`flex-shrink: 0`). Strike-through applies to every wrapped line.
  The checkbox's accessible name (via `aria-labelledby`) is the full title.
- **Title with HTML** (`<b>x</b>`): shown as text, escaped in the span (the only place
  the title appears).
- **Script off:** ticking the box does nothing (no submit). Accepted for the MVP.

## Copy (exact)
- Checkbox accessible name: the task title (`aria-labelledby`); checked/disabled state says "done"
- 404 page heading: `Task not found`
- 404 page link: `Back to tasks`

## Keyboard and accessibility
- Tab order follows the list: each open row's checkbox, top to bottom, after F2's add
  form. Done rows' checkboxes are disabled, so Tab skips them.
- Space on a focused open checkbox ticks it; `onchange` fires and the form submits.
- After reload, focus returns to the top of the page (normal page load). Accepted.
- Every checkbox is named by its title (`aria-labelledby`), so screen readers say
  "Buy milk, checkbox, not checked" and "Buy milk, checkbox, checked, dimmed".
- Keep the browser's default focus ring on the checkbox; do not remove `outline`.
- Grey `#595959` on white is 7:1 contrast; the strike-through is not the only signal
  because the checkbox state and label also say "done".

## Notes for tests
- e2e (AC-1) finds the row by its title text, clicks or checks its checkbox, waits for
  navigation to `/`, then reads computed `text-decoration-line` on
  `[data-testid="task-title"]`.
- Integration (AC-6) checks attributes in the HTML string: done row's
  `<input ... checked disabled ...>`; open row's input has neither word.
