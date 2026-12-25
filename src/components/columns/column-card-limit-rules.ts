import { acceptValue, refuseWithError, type Result } from '../../services/results'

export const MIN_CARD_LIMIT = 1
export const MAX_CARD_LIMIT = 99
export const CARD_LIMIT_RANGE_MESSAGE = 'Limit must be a whole number from 1 to 99'

/**
 * Trims the typed limit. Empty means no limit (null). Otherwise only digits are accepted, and
 * the number must be 1–99: '2.5', '1e1', '+5', '-1', 'abc', '0' and '100' are refused.
 */
export function validateColumnCardLimit(rawLimit: string): Result<number | null> {
  const trimmedLimit = rawLimit.trim()
  if (trimmedLimit === '') return acceptValue(null)
  const limit = /^\d+$/.test(trimmedLimit) ? Number(trimmedLimit) : Number.NaN
  if (!(limit >= MIN_CARD_LIMIT && limit <= MAX_CARD_LIMIT)) {
    return refuseWithError('CARD_LIMIT_RANGE', CARD_LIMIT_RANGE_MESSAGE)
  }
  return acceptValue(limit)
}
