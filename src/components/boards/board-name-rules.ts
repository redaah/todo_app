import { acceptValue, refuseWithError, type Result } from '../../services/results'

export const MAX_BOARD_NAME_LENGTH = 60
export const BOARD_NAME_LENGTH_MESSAGE = 'Board name must be 1–60 characters'

/** Accepts a board name of 1–60 characters after trimming and returns it trimmed. */
export function validateBoardName(rawName: string): Result<string> {
  const trimmedName = rawName.trim()
  const nameLength = Array.from(trimmedName).length
  if (nameLength < 1 || nameLength > MAX_BOARD_NAME_LENGTH) {
    return refuseWithError('BOARD_NAME_LENGTH', BOARD_NAME_LENGTH_MESSAGE)
  }
  return acceptValue(trimmedName)
}
