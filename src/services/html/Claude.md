# src/services/html/

Builds server-rendered HTML strings shared by every page. No business rules.

## Files
- `index.ts` — public API: `escapeHtml`, `renderHtmlDocument`, `renderErrorPage`
- `escape-html.ts` — `escapeHtml(text)` escapes `& < > " '`
- `html-document.ts` — `renderHtmlDocument(pageTitle, bodyHtml)` page shell with the inline
  style tokens; `renderErrorPage(message)` the `Tasks` heading plus a `role="alert"` message
- `escape-html.test.ts` — unit tests

## Dependencies
- None (plain strings)

## Conventions
- Escape every piece of user text with `escapeHtml` before it goes in a page
- Attributes use double quotes; user text never goes inside an attribute
- Style tokens follow the screen spec `roadmap/designs/F1-task-list.md`; later items add
  their CSS to `PAGE_STYLES` in `html-document.ts`
- Error pages carry a fixed message only, never error text, paths or stack lines
