import type { Label } from '../../services/database'
import { acceptValue, refuseWithError, type Result } from '../../services/results'

export const MAX_LABEL_NAME_LENGTH = 30
export const LABEL_NAME_LENGTH_MESSAGE = 'Label name must be 1–30 characters'
export const LABEL_NAME_TAKEN_MESSAGE = 'A label with this name already exists'

/**
 * Accepts a label name of 1–30 characters after trimming that no other label on the board
 * uses (case ignored) and returns it trimmed. Codes 'LABEL_NAME_LENGTH' | 'LABEL_NAME_TAKEN'.
 */
export function validateLabelName(
  rawName: string,
  boardLabels: readonly Pick<Label, 'id' | 'name'>[],
): Result<string> {
  const trimmedName = rawName.trim()
  if (trimmedName.length < 1 || trimmedName.length > MAX_LABEL_NAME_LENGTH) {
    return refuseWithError('LABEL_NAME_LENGTH', LABEL_NAME_LENGTH_MESSAGE)
  }
  const lowerName = trimmedName.toLowerCase()
  if (boardLabels.some((label) => label.name.toLowerCase() === lowerName)) {
    return refuseWithError('LABEL_NAME_TAKEN', LABEL_NAME_TAKEN_MESSAGE)
  }
  return acceptValue(trimmedName)
}
