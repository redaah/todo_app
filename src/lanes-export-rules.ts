import type { LanesExportRules } from './components/backups'
import { validateBoardName } from './components/boards'
import { validateCardTitle } from './components/cards'
import { validateChecklistItemText } from './components/checklists'
import { validateColumnCardLimit, validateColumnName } from './components/columns'
import { validateLabelName } from './components/labels'

/**
 * The F1–F9 rules a backup import must pass, gathered from each component's public API so
 * the backups folder never imports another component and no rule is copied.
 */
export const LANES_EXPORT_RULES: LanesExportRules = {
  validateBoardName,
  validateColumnName,
  validateColumnCardLimit,
  validateCardTitle,
  validateLabelName,
  validateChecklistItemText,
}
