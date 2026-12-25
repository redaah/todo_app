/** A refusal a user or caller can act on: a stable code plus the message to show. */
export interface AppError {
  errorCode: string
  message: string
  context?: Record<string, unknown>
}

/** The outcome of a rule check: the accepted value, or the reason it was refused. */
export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError }

export function acceptValue<T>(value: T): Result<T> {
  return { ok: true, value }
}

export function refuseWithError<T>(errorCode: string, message: string): Result<T> {
  return { ok: false, error: { errorCode, message } }
}
