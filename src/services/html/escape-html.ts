const HTML_ENTITY_BY_CHARACTER: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/**
 * Escapes `& < > " '` so user text shows as typed inside HTML element text or attributes.
 * Postcondition: the result contains none of those five raw characters except `&` in entities.
 */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => HTML_ENTITY_BY_CHARACTER[character] ?? character)
}
