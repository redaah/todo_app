import { acceptValue, refuseWithError, type Result } from '../../services/results'

export const MAX_CHECKLIST_ITEM_LENGTH = 200
export const CHECKLIST_ITEM_LENGTH_MESSAGE = 'Item must be 1–200 characters'

/** Accepts checklist item text of 1–200 characters after trimming and returns it trimmed. */
export function validateChecklistItemText(rawText: string): Result<string> {
  const trimmedText = rawText.trim()
  if (trimmedText.length < 1 || trimmedText.length > MAX_CHECKLIST_ITEM_LENGTH) {
    return refuseWithError('CHECKLIST_ITEM_LENGTH', CHECKLIST_ITEM_LENGTH_MESSAGE)
  }
  return acceptValue(trimmedText)
}
