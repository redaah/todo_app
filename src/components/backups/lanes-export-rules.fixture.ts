import { validateBoardName } from '../boards/board-name-rules'
import { validateCardTitle } from '../cards/card-title-rules'
import { validateChecklistItemText } from '../checklists/checklist-item-rules'
import { validateColumnCardLimit } from '../columns/column-card-limit-rules'
import { validateColumnName } from '../columns/column-name-rules'
import { validateLabelName } from '../labels/label-name-rules'
import type { LanesExportRules } from './lanes-export-format'

// Test setup only (F6 unit tests): the six real F1–F9 validators, gathered the way
// src/lanes-export-rules.ts gathers them for the app, so the checker is tested against
// the same rules the forms use.
export const REAL_LANES_EXPORT_RULES: LanesExportRules = {
  validateBoardName,
  validateColumnName,
  validateColumnCardLimit,
  validateCardTitle,
  validateLabelName,
  validateChecklistItemText,
}
