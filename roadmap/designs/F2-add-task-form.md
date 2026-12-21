# F2 — Add a task (form on the home page)
Figma: none
Reference image: none (app not running at design time)
Components: none exist yet. One new piece: an add-task form, rendered as an HTML string
by the home page in `src/components/tasks/` (same file area as F1's page, see
`src/components/Claude.md`). No client framework, no client JavaScript for this form.
Tokens: none exist. Use the plain values below inside the page's single `<style>` block
(F1 owns that block; F2 adds its rules to it).
- spacing: 8px gap between field and button; 16px below the form, above the list
- error text color `#b00020` on white background (contrast about 6.9:1, passes AA)
- input border `#767676` (3:1+ against white, passes non-text contrast)
- font: inherit the page font; no custom sizes

## Layout (top to bottom on `/`)
1. Page heading — owned by F1, unchanged.
2. Add form: `<form method="post" action="/tasks" data-testid="add-task-form">`
   - `<label for="task-title">Title</label>`
   - `<input id="task-title" name="title" type="text" autocomplete="off" autofocus>`
   - `<button type="submit">Add</button>`
   - Label, input and button sit on one row (inline-flex, 8px gap); on narrow screens
     they may wrap, the input taking the full width.
   - Error line (only when there is an error) directly under that row, inside the form.
3. Task list or the 'No tasks yet' empty state — owned by F1, unchanged, below the form.

Markup rules:
- No `maxlength` attribute. Browsers count `maxlength` in UTF-16 units, so 200 emoji
  (400 units) would be blocked, but the rule is 200 code points (AC-5). The server is
  the only judge of length.
- No `required` attribute. It would not catch spaces-only titles anyway, and leaving it
  off keeps one source of truth: the server error below.
- Any value written back into the input is HTML-escaped (same escaping as F1 rows).

## States
| State | When | What the page shows |
|-------|------|---------------------|
| Empty (default) | `GET /` | Form with an empty input, no error line. List below as F1 renders it (rows or 'No tasks yet'). |
| Submitting | Browser is posting | Normal browser navigation; no spinner, no disabled button (plain form post). |
| Error: required | `POST /tasks` with missing title or a title that is blank after trimming | Status **400**. Whole home page re-rendered: form with error line `Title is required`, input empty, current task list unchanged below. |
| Error: too long | Trimmed title longer than 200 code points | Status **400**. Whole home page re-rendered: form with error line `Title must be 200 characters or fewer`, input **keeps the value exactly as typed** (untrimmed, escaped) so the person can shorten it, task list unchanged below. |
| Success | Trimmed title is 1-200 code points | Status **303**, `Location: /`. Browser loads `/`; form is empty again (no error) and the new task is the **last** `[data-testid="task-row"]`, checkbox unchecked. |
| Too much content | Very long titles in the list | Owned by F1 (rows wrap long words). The form itself never grows: the input has a fixed width and scrolls its text. A 200-emoji kept value just scrolls inside the input. |

Only one error shows at a time. A missing field and a spaces-only field give the same
error. No success message: the new row at the end of the list is the confirmation.

Error markup (both errors):
```html
<p id="task-title-error" role="alert" data-testid="add-task-error">Title is required</p>
```
and the input gains `aria-invalid="true" aria-describedby="task-title-error"`.
With no error, none of these three attributes or the `<p>` are present.

## Copy (exact text; tests match it)
- Field label: `Title`
- Button: `Add`
- Error, blank or missing: `Title is required`
- Error, too long: `Title must be 200 characters or fewer`

## Selectors for tests
- Form: `[data-testid="add-task-form"]`
- Input: `getByLabel('Title')` or `input[name="title"]`
- Button: `getByRole('button', { name: 'Add' })`
- Error: `[data-testid="add-task-error"]` or `getByRole('alert')`
- New task: last `[data-testid="task-row"]` (F1's selector)

Note for e2e: other tasks may already exist, so AC-1 checks the last row, using a unique
title (`Buy milk <timestamp>`).

## Keyboard and accessibility
- Tab order: Title input → Add button → then the list (F1/F3 checkboxes).
- Enter in the input submits the form (plain form behavior).
- `autofocus` on the input on every render of `/`, so after an add or an error the
  cursor is ready in the field for the next entry.
- The input has a real `<label for>`; the error is announced through `role="alert"` and
  tied to the input with `aria-describedby`.
- Focus outline: keep the browser default; never set `outline: none`.
