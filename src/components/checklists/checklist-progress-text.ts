import type { ChecklistProgress } from '../../services/database'

/** Tile text "{done} / {total}"; null when the card has no items (never "0 / 0"). */
export function formatChecklistProgress(progress: ChecklistProgress | undefined): string | null {
  if (progress === undefined || progress.total === 0) return null
  return `${progress.done} / ${progress.total}`
}

/** Editor header text "{done} of {total} done". */
export function formatChecklistProgressSummary(progress: ChecklistProgress): string {
  return `${progress.done} of ${progress.total} done`
}
