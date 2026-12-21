# F1 — See the task list
Figma: none
Reference image: none (app not running; no existing screen besides GET /health JSON)

## Components
None exist yet (`src/components/` is empty). F1 creates two server-rendered HTML
string builders in `src/components/tasks/` that F2 and F3 reuse:
- **Page shell** — `<!doctype html>`, `<html lang="en">`, `<head>` with
  `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`,
  `<title>Tasks</title>`, one inline `<style>` block (tokens below), then `<main>`.
  The 500 page uses the same shell.
- **Task row** — one `<li data-testid="task-row">` per task.

No client framework, no external CSS or JS files, no `<script>` in F1.

## Tokens (CSS custom properties in the inline `<style>` on `:root`)
| Token | Value | Use |
|-------|-------|-----|
| `--color-text` | `#1f2937` | body text (14.7:1 on white) |
| `--color-muted` | `#6b7280` | empty-state text (4.8:1 on white) |
| `--color-bg` | `#ffffff` | page background |
| `--color-border` | `#e5e7eb` | row dividers |
| `--color-danger` | `#b91c1c` | error text (6.5:1 on white) |
| `--color-danger-bg` | `#fef2f2` | error box background (5.9:1 with danger text) |
| `--space-1` / `--space-2` / `--space-4` | `4px` / `8px` / `16px` | gaps, padding |
| `--font` | `system-ui, -apple-system, "Segoe UI", sans-serif` | all text |
| `--text-base` / `--text-title` | `16px` / `24px` | body / page heading |
| `--width-page` | `560px` | max width of `<main>` |

Base rules: `body { margin:0; font-family:var(--font); font-size:var(--text-base);
color:var(--color-text); background:var(--color-bg); line-height:1.5 }`,
`main { max-width:var(--width-page); margin:0 auto; padding:var(--space-4) }`.
F2 adds a `--color-primary` for the Add button; F3 adds the struck-through style.

## Layout (top to bottom, single centered column, 560px max)
1. `<h1>Tasks</h1>` — 24px, margin-bottom `--space-4`.
2. **Reserved slot for F2's add form** — F1 renders nothing here. F2 inserts its
   form (title field + "Add" button, error text under it) between the `<h1>` and
   the list. Build the page so this slot is one place in the template.
3. **Task list** — `<ul>` with `list-style:none; padding:0; margin:0`.
   Each row:
   ```html
   <li data-testid="task-row">
     <input type="checkbox" aria-labelledby="task-title-{id}" [checked disabled]>
     <span data-testid="task-title" id="task-title-{id}">{escaped title}</span>
   </li>
   ```
   Row style: `display:flex; align-items:flex-start; gap:var(--space-2);
   padding:var(--space-2) 0; border-bottom:1px solid var(--color-border)`.
   Checkbox: `flex:none; margin-top:4px` (lines up with first text line).
   Title: `flex:1; min-width:0; overflow-wrap:anywhere`.
   F3 later wraps an open row's checkbox in `<form method="post" action="/tasks/{id}/done">`;
   keep the checkbox the first child of the row so that wrap does not shift layout.
4. Nothing below the list (no footer).

Order: oldest first by created time, ties broken by lower id first (AC-2, AC-3).
Open and done tasks are mixed in that single order, never grouped.

## States
- **Empty (no tasks)** — no `<ul>` and zero `task-row` elements; instead
  `<p>No tasks yet</p>` in `--color-muted`. Status 200. (AC-1)
- **List (one or more tasks)** — the `<ul>` with one row per task; the text
  "No tasks yet" must not appear anywhere in the body. Status 200. (AC-2)
  - Open task: checkbox has neither `checked` nor `disabled`.
  - Done task: checkbox has `checked` and `disabled` (no undo in the MVP; matches
    F3 AC-6, so F3 only adds the form and strike-through). Title shown plain in F1;
    F3 adds `text-decoration-line: line-through` and muted color.
- **Loading** — none. The page is server-rendered in one response; there is no
  spinner or skeleton.
- **Error (tasks cannot be read)** — status 500, same page shell,
  `<h1>Tasks</h1>` then `<p role="alert">Could not load tasks</p>` styled
  `color:var(--color-danger); background:var(--color-danger-bg);
  padding:var(--space-2) var(--space-4); border-radius:4px`. No list, no empty text.
  The body must not include the SQLite error message, any file path or `.ts`
  name, or stack lines (`    at ...`). Log the real error to stderr only. (AC-5)
- **Too much content**
  - Long title (200 chars, including no-space strings or 200 emoji): wraps inside
    the row via `overflow-wrap:anywhere`; never truncated, never widens the page.
  - Many rows (100+): plain page scroll, no pagination, no virtual list.
  - HTML in titles: every title is HTML-escaped (`& < > " '`) before it goes in
    the page. A task titled `<b>x</b>` renders as the text, and the source contains
    `&lt;b&gt;x&lt;/b&gt;` — the raw `<b>x</b>` never appears. (AC-4)
    Titles appear only as element text, never inside an attribute (that is why the
    checkbox uses `aria-labelledby` and not `aria-label`).

## Copy (exact; tests match it)
- Browser title and heading: `Tasks`
- Empty state: `No tasks yet`
- 500 error: `Could not load tasks`
- (F2, not in F1: `Add`, `Title is required`, `Title must be 200 characters or fewer`)

## Selectors (exact; tests match them)
- `[data-testid="task-row"]` — one per task, in list order
- `[data-testid="task-title"]` — the title text inside each row
- `[data-testid="task-row"] input[type="checkbox"]` — the row's checkbox

## Accessibility
- Keyboard order: (F2 title field → Add button) → each open task's checkbox, top
  to bottom. Done tasks' disabled checkboxes are skipped by Tab.
- Each checkbox is named by its task title through `aria-labelledby`.
- One `<h1>`; the list is a real `<ul>` so screen readers announce the count.
- Error text uses `role="alert"`.
- Contrast: all text pairs above meet WCAG AA 4.5:1. Do not remove the browser
  focus outline on checkboxes.
- `lang="en"` on `<html>`; viewport meta so the page fits narrow phones
  (`main` padding keeps 16px side margins).
