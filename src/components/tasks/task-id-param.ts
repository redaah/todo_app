const CANONICAL_TASK_ID_PATTERN = /^[1-9][0-9]*$/

/**
 * Reads a task id from a URL segment. Accepts only plain digits with no leading zero
 * that fit in a safe integer; anything else ('01', '1e3', ' 1', '-1', 'abc') is undefined.
 */
export function parseTaskIdParam(rawTaskId: string): number | undefined {
  if (!CANONICAL_TASK_ID_PATTERN.test(rawTaskId)) return undefined
  const taskId = Number(rawTaskId)
  return Number.isSafeInteger(taskId) ? taskId : undefined
}
