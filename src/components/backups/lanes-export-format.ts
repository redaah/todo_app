import type { Label, LabelColour } from '../../services/database'
import type { LocalDate } from '../../services/local-dates'
import type { Result } from '../../services/results'

/**
 * The Lanes backup file. Array order is display order, so no ids or positions are stored.
 * Labels are sorted by name ignoring case; a card's `labelNames` keep the card's own order.
 */
export const LANES_EXPORT_FORMAT = 'lanes-export'
export const LANES_EXPORT_VERSION = 1
/** Bigger files are refused unread, so a huge pick cannot freeze the tab. */
export const MAX_LANES_EXPORT_BYTES = 20 * 1024 * 1024

export interface LanesExportFile {
  format: typeof LANES_EXPORT_FORMAT
  version: typeof LANES_EXPORT_VERSION
  boards: LanesExportBoard[]
}

export interface LanesExportBoard {
  name: string
  labels: LanesExportLabel[]
  columns: LanesExportColumn[]
}

export interface LanesExportLabel {
  name: string
  colour: LabelColour
}

export interface LanesExportColumn {
  name: string
  cardLimit: number | null
  cards: LanesExportCard[]
}

export interface LanesExportCard {
  title: string
  description: string
  dueDate: LocalDate | null
  labelNames: string[]
  checklistItems: LanesExportChecklistItem[]
}

export interface LanesExportChecklistItem {
  text: string
  done: boolean
}

/**
 * The F1–F9 rules the import checker applies, passed in by the app (src/lanes-export-rules.ts)
 * so this folder never imports another component.
 */
export interface LanesExportRules {
  validateBoardName(rawName: string): Result<string>
  validateColumnName(rawName: string): Result<string>
  validateColumnCardLimit(rawLimit: string): Result<number | null>
  validateCardTitle(rawTitle: string): Result<string>
  validateLabelName(
    rawName: string,
    boardLabels: readonly Pick<Label, 'id' | 'name'>[],
  ): Result<string>
  validateChecklistItemText(rawText: string): Result<string>
}
