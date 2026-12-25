import { acceptValue, refuseWithError, type Result } from '../../services/results'

export const MAX_CARD_TITLE_LENGTH = 120
export const CARD_TITLE_LENGTH_MESSAGE = 'Card title must be 1–120 characters'

/** Accepts a card title of 1–120 characters after trimming and returns it trimmed. */
export function validateCardTitle(rawTitle: string): Result<string> {
  const trimmedTitle = rawTitle.trim()
  const titleLength = Array.from(trimmedTitle).length
  if (titleLength < 1 || titleLength > MAX_CARD_TITLE_LENGTH) {
    return refuseWithError('CARD_TITLE_LENGTH', CARD_TITLE_LENGTH_MESSAGE)
  }
  return acceptValue(trimmedTitle)
}
