import type { ReactNode } from 'react'
import { useCardChecklistProgress } from './board-checklist-progress-context'
import { formatChecklistProgress, formatChecklistProgressSummary } from './checklist-progress-text'
import styles from './checklists.module.css'

function CheckSquareIcon(props: { isComplete: boolean }): ReactNode {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <rect
        x="1.5"
        y="1.5"
        width="13"
        height="13"
        rx="2"
        fill={props.isComplete ? 'currentColor' : 'none'}
        stroke="currentColor"
      />
      <path
        d="M4.5 8l2.5 2.5 4.5-5"
        fill="none"
        stroke={props.isComplete ? 'var(--color-surface)' : 'currentColor'}
        strokeWidth="1.5"
      />
    </svg>
  )
}

/**
 * A tile's checklist progress, "1 / 3" with a check-square icon (filled when all are done),
 * plus the hidden "Checklist: 1 of 3 done." text (id `textId`). Nothing when the card has
 * no items (never "0 / 0").
 */
export function CardChecklistProgress(props: { cardId: string; textId?: string }): ReactNode {
  const progress = useCardChecklistProgress(props.cardId)
  const progressText = formatChecklistProgress(progress)
  if (progress === undefined || progressText === null) return null

  return (
    <>
      <span className={styles.tileProgress}>
        <CheckSquareIcon isComplete={progress.done === progress.total} />
        {progressText}
      </span>
      <span id={props.textId} className="visually-hidden">
        {`Checklist: ${formatChecklistProgressSummary(progress)}.`}
      </span>
    </>
  )
}
