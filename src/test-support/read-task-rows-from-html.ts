export interface TaskRowFromHtml {
  rowHtml: string
  titleHtml: string
  checkboxChecked: boolean
  checkboxDisabled: boolean
}

const TASK_ROW_PATTERN = /<li\b[^>]*\bdata-testid="task-row"[^>]*>([\s\S]*?)<\/li>/g
const TASK_TITLE_PATTERN = /<span\b[^>]*\bdata-testid="task-title"[^>]*>([\s\S]*?)<\/span>/
const CHECKBOX_PATTERN = /<input\b[^>]*\btype="checkbox"[^>]*>/g

function hasBareAttribute(tagHtml: string, attributeName: string): boolean {
  return new RegExp(`\\s${attributeName}(?=[\\s>/=])`).test(tagHtml)
}

function readOneTaskRow(rowHtml: string): TaskRowFromHtml {
  const titleMatch = TASK_TITLE_PATTERN.exec(rowHtml)
  if (!titleMatch) {
    throw new Error(`Task row has no [data-testid="task-title"] span: ${rowHtml}`)
  }
  const checkboxTags = rowHtml.match(CHECKBOX_PATTERN) ?? []
  if (checkboxTags.length !== 1) {
    throw new Error(
      `Task row must have exactly one checkbox, found ${checkboxTags.length}: ${rowHtml}`,
    )
  }
  const checkboxTag = checkboxTags[0] ?? ''
  return {
    rowHtml,
    titleHtml: titleMatch[1] ?? '',
    checkboxChecked: hasBareAttribute(checkboxTag, 'checked'),
    checkboxDisabled: hasBareAttribute(checkboxTag, 'disabled'),
  }
}

/**
 * Reads every `<li data-testid="task-row">` from a page, in page order (no DOM library).
 * Relies on the markup contract in roadmap/designs/F1-code-design.md.
 */
export function readTaskRowsFromHtml(html: string): TaskRowFromHtml[] {
  return [...html.matchAll(TASK_ROW_PATTERN)].map((match) => readOneTaskRow(match[0]))
}
