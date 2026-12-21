import { escapeHtml } from './escape-html.js'

const PAGE_STYLES = `
:root {
  --color-text: #1f2937;
  --color-muted: #6b7280;
  --color-bg: #ffffff;
  --color-border: #e5e7eb;
  --color-danger: #b91c1c;
  --color-danger-bg: #fef2f2;
  --space-1: 4px;
  --space-2: 8px;
  --space-4: 16px;
  --font: system-ui, -apple-system, "Segoe UI", sans-serif;
  --text-base: 16px;
  --text-title: 24px;
  --width-page: 560px;
}
body { margin: 0; font-family: var(--font); font-size: var(--text-base); color: var(--color-text); background: var(--color-bg); line-height: 1.5; }
main { max-width: var(--width-page); margin: 0 auto; padding: var(--space-4); }
h1 { font-size: var(--text-title); margin: 0 0 var(--space-4); }
ul.task-list { list-style: none; padding: 0; margin: 0; }
.task-row { display: flex; align-items: flex-start; gap: var(--space-2); padding: var(--space-2) 0; border-bottom: 1px solid var(--color-border); }
.task-row input[type="checkbox"] { flex: none; margin-top: 4px; }
.task-title { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.task-done-form { display: contents; }
.task-title--done { text-decoration-line: line-through; color: #595959; }
.empty-task-list { color: var(--color-muted); }
.add-task-form { margin: 0 0 var(--space-4); }
.add-task-row { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); max-width: 100%; }
.add-task-row input[type="text"] { width: 20em; max-width: 100%; box-sizing: border-box; font: inherit; padding: var(--space-1) var(--space-2); border: 1px solid #767676; border-radius: 4px; }
.add-task-row button { font: inherit; }
@media (max-width: 480px) { .add-task-row input[type="text"] { width: 100%; } }
.add-task-error { color: var(--color-danger); margin: var(--space-2) 0 0; }
.error-message { color: var(--color-danger); background: var(--color-danger-bg); padding: var(--space-2) var(--space-4); border-radius: 4px; }
`

/**
 * Wraps body HTML in the shared page shell (doctype, head, inline styles, `<main>`).
 * Precondition: `bodyHtml` is already escaped; `pageTitle` is escaped here.
 */
export function renderHtmlDocument(pageTitle: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(pageTitle)}</title>
<style>${PAGE_STYLES}</style>
</head>
<body>
<main>
${bodyHtml}
</main>
</body>
</html>
`
}

/** Renders the full error page: `Tasks` heading and one alert with a fixed, safe message. */
export function renderErrorPage(message: string): string {
  const bodyHtml = `<h1>Tasks</h1>
<p role="alert" class="error-message">${escapeHtml(message)}</p>`
  return renderHtmlDocument('Tasks', bodyHtml)
}
