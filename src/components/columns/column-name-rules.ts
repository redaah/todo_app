import { acceptValue, refuseWithError, type Result } from '../../services/results'

export const MAX_COLUMN_NAME_LENGTH = 60
export const COLUMN_NAME_LENGTH_MESSAGE = 'Column name must be 1–60 characters'

/** Accepts a column name of 1–60 characters after trimming and returns it trimmed. */
export function validateColumnName(rawName: string): Result<string> {
  const trimmedName = rawName.trim()
  const nameLength = Array.from(trimmedName).length
  if (nameLength < 1 || nameLength > MAX_COLUMN_NAME_LENGTH) {
    return refuseWithError('COLUMN_NAME_LENGTH', COLUMN_NAME_LENGTH_MESSAGE)
  }
  return acceptValue(trimmedName)
}
