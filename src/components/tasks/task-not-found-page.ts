import { renderHtmlDocument } from '../../services/html/index.js'

/**
 * Renders the 404 page for a missing or invalid task id: heading and a link home.
 * Never shows the id from the URL.
 */
export function renderTaskNotFoundPage(): string {
  const bodyHtml = `<h1>Task not found</h1>
<p><a href="/">Back to tasks</a></p>`
  return renderHtmlDocument('Task not found', bodyHtml)
}
