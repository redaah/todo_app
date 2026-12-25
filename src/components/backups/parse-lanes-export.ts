import { LABEL_COLOURS, type LabelColour } from '../../services/database'
import type { Result } from '../../services/results'
import { NOT_LANES_EXPORT_CODE, NOT_LANES_EXPORT_MESSAGE } from './backup-copy'
import {
  LANES_EXPORT_FORMAT,
  LANES_EXPORT_VERSION,
  type LanesExportBoard,
  type LanesExportFile,
  type LanesExportLabel,
  type LanesExportRules,
} from './lanes-export-format'
import {
  LanesExportRefusal,
  readAccepted,
  readArray,
  readColumn,
  readObject,
  readString,
} from './parse-lanes-export-columns'

const isLabelColour = (value: unknown): value is LabelColour =>
  (LABEL_COLOURS as readonly unknown[]).includes(value)

/** A board's labels in file order; each name checked against the labels before it. */
function readLabels(value: unknown, path: string, rules: LanesExportRules): LanesExportLabel[] {
  const labels: LanesExportLabel[] = []
  readArray(value, path).forEach((entry, index) => {
    const labelPath = `${path}.${index}`
    const label = readObject(entry, labelPath)
    const rawName = readString(label.name, `${labelPath}.name`)
    if (!isLabelColour(label.colour)) throw new LanesExportRefusal(`${labelPath}.colour`)
    const earlierLabels = labels.map((earlier, earlierIndex) => ({
      id: String(earlierIndex),
      name: earlier.name,
    }))
    const name = readAccepted(rules.validateLabelName(rawName, earlierLabels), `${labelPath}.name`)
    labels.push({ name, colour: label.colour })
  })
  return labels
}

function readBoard(value: unknown, path: string, rules: LanesExportRules): LanesExportBoard {
  const board = readObject(value, path)
  const name = readString(board.name, `${path}.name`)
  const labels = readLabels(board.labels, `${path}.labels`, rules)
  const labelNames = labels.map((label) => label.name)
  return {
    name: readAccepted(rules.validateBoardName(name), `${path}.name`),
    labels,
    columns: readArray(board.columns, `${path}.columns`).map((column, index) =>
      readColumn(column, `${path}.columns.${index}`, rules, labelNames),
    ),
  }
}

function readLanesExportFile(text: string, rules: LanesExportRules): LanesExportFile {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new LanesExportRefusal('(not JSON)')
  }
  const file = readObject(parsed, '(top)')
  if (file.format !== LANES_EXPORT_FORMAT) throw new LanesExportRefusal('format')
  if (file.version !== LANES_EXPORT_VERSION) throw new LanesExportRefusal('version')
  return {
    format: LANES_EXPORT_FORMAT,
    version: LANES_EXPORT_VERSION,
    boards: readArray(file.boards, 'boards').map((board, index) =>
      readBoard(board, `boards.${index}`, rules),
    ),
  }
}

/**
 * Checks a whole backup file against the F1–F9 rules before anything is written. Pure; never
 * throws. Ok: the normalised file (validator output, card label names deduplicated, only the
 * named fields). Any problem: one 'NOT_LANES_EXPORT' error whose `context.path` points at it.
 */
export function parseLanesExport(text: string, rules: LanesExportRules): Result<LanesExportFile> {
  try {
    return { ok: true, value: readLanesExportFile(text, rules) }
  } catch (error) {
    const path = error instanceof LanesExportRefusal ? error.path : '(unexpected)'
    return {
      ok: false,
      error: {
        errorCode: NOT_LANES_EXPORT_CODE,
        message: NOT_LANES_EXPORT_MESSAGE,
        context: { path },
      },
    }
  }
}
