function escapeForRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function openingTagPattern(tagName: string): RegExp {
  return new RegExp(`<${tagName}\\b[^>]*>`, 'g')
}

/**
 * Returns the first opening tag `<tagName ...>` that contains `marker`
 * (for example `id="task-title"`), or '' when there is none. Attribute order does not matter.
 */
export function findOpeningTag(html: string, tagName: string, marker: string): string {
  return html.match(openingTagPattern(tagName))?.find((tag) => tag.includes(marker)) ?? ''
}

/** True when the opening tag has the attribute, with or without a value (`autofocus`, `name="x"`). */
export function hasAttribute(openingTag: string, attributeName: string): boolean {
  return new RegExp(`\\s${escapeForRegExp(attributeName)}(?=[\\s>/=])`, 'i').test(openingTag)
}

/**
 * Returns the text between the first `<tagName ...marker...>` and its `</tagName>`,
 * or undefined when there is no such element. No nesting of the same tag is supported.
 */
export function readElementText(html: string, tagName: string, marker: string): string | undefined {
  const openingTag = findOpeningTag(html, tagName, marker)
  if (!openingTag) return undefined
  const start = html.indexOf(openingTag) + openingTag.length
  const end = html.indexOf(`</${tagName}>`, start)
  return end === -1 ? undefined : html.slice(start, end)
}
