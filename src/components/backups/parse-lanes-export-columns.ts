import { isLocalDate } from '../../services/local-dates'
import type { Result } from '../../services/results'
import type {
  LanesExportCard,
  LanesExportChecklistItem,
  LanesExportColumn,
  LanesExportRules,
} from './lanes-export-format'

/** Thrown inside the checker only; parseLanesExport turns it into one NOT_LANES_EXPORT error. */
export class LanesExportRefusal extends Error {
  constructor(readonly path: string) {
    super(`Not a Lanes export at ${path}`)
  }
}

export type FileFields = Record<string, unknown>

/** The value as an object with named fields; arrays and null are refused. */
export function readObject(value: unknown, path: string): FileFields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new LanesExportRefusal(path)
  }
  return value as FileFields
}

export function readArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new LanesExportRefusal(path)
  return value
}

export function readString(value: unknown, path: string): string {
  if (typeof value !== 'string') throw new LanesExportRefusal(path)
  return value
}

/** The accepted value of a rule check; any refusal refuses the whole file. */
export function readAccepted<T>(result: Result<T>, path: string): T {
  if (!result.ok) throw new LanesExportRefusal(path)
  return result.value
}

function readCardLimit(value: unknown, path: string, rules: LanesExportRules): number | null {
  if (value === null) return null
  if (typeof value !== 'number' || !Number.isInteger(value)) throw new LanesExportRefusal(path)
  return readAccepted(rules.validateColumnCardLimit(String(value)), path)
}

function readChecklistItem(
  value: unknown,
  path: string,
  rules: LanesExportRules,
): LanesExportChecklistItem {
  const item = readObject(value, path)
  const text = readString(item.text, `${path}.text`)
  if (typeof item.done !== 'boolean') throw new LanesExportRefusal(`${path}.done`)
  return {
    text: readAccepted(rules.validateChecklistItemText(text), `${path}.text`),
    done: item.done,
  }
}

/** Card label names trimmed, matched exactly against the board's label names, repeats dropped. */
function readCardLabelNames(value: unknown, path: string, boardLabelNames: string[]): string[] {
  const names = readArray(value, path).map((name, index) => {
    const trimmedName = readString(name, `${path}.${index}`).trim()
    if (!boardLabelNames.includes(trimmedName)) throw new LanesExportRefusal(`${path}.${index}`)
    return trimmedName
  })
  return [...new Set(names)]
}

function readCard(
  value: unknown,
  path: string,
  rules: LanesExportRules,
  boardLabelNames: string[],
): LanesExportCard {
  const card = readObject(value, path)
  const title = readString(card.title, `${path}.title`)
  const dueDate = card.dueDate
  if (dueDate !== null && !isLocalDate(dueDate)) throw new LanesExportRefusal(`${path}.dueDate`)
  return {
    title: readAccepted(rules.validateCardTitle(title), `${path}.title`),
    description: readString(card.description, `${path}.description`),
    dueDate,
    labelNames: readCardLabelNames(card.labelNames, `${path}.labelNames`, boardLabelNames),
    checklistItems: readArray(card.checklistItems, `${path}.checklistItems`).map((item, index) =>
      readChecklistItem(item, `${path}.checklistItems.${index}`, rules),
    ),
  }
}

/** One column of a board, its cards and their checklist items, checked and normalised. */
export function readColumn(
  value: unknown,
  path: string,
  rules: LanesExportRules,
  boardLabelNames: string[],
): LanesExportColumn {
  const column = readObject(value, path)
  const name = readString(column.name, `${path}.name`)
  return {
    name: readAccepted(rules.validateColumnName(name), `${path}.name`),
    cardLimit: readCardLimit(column.cardLimit, `${path}.cardLimit`, rules),
    cards: readArray(column.cards, `${path}.cards`).map((card, index) =>
      readCard(card, `${path}.cards.${index}`, rules, boardLabelNames),
    ),
  }
}
