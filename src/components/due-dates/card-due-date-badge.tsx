import type { ReactNode } from 'react'
import type { Card } from '../../services/database'
import { useBoardDueDates } from './board-due-dates-context'
import { isCardOverdue } from './card-overdue-rule'
import { formatDueDateLabel, formatDueDateSpoken, OVERDUE_BADGE_TEXT } from './due-date-label'
import styles from './due-dates.module.css'

function CalendarIcon(): ReactNode {
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" />
      <path d="M2 6.5h12M5 1.5v3M11 1.5v3" stroke="currentColor" />
    </svg>
  )
}

function ClockIcon(): ReactNode {
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" />
      <path d="M8 4.5V8l2.5 1.5" fill="none" stroke="currentColor" />
    </svg>
  )
}

/**
 * A tile's due date: calendar icon and short date ("Mar 9"), plus a visible "Overdue" badge
 * (id `overdueId`) when the card, drawn in `displayColumnId`, is overdue. Also renders the
 * hidden "Due March 9, 2026." text (id `dueTextId`). Nothing when the card has no due date.
 * Follows the column the tile is drawn in, not `card.columnId`, so it changes right on drop.
 */
export function CardDueDateBadge(props: {
  card: Card
  displayColumnId: string
  dueTextId?: string
  overdueId?: string
}): ReactNode {
  const { today, lastColumnId } = useBoardDueDates()
  const { dueDate } = props.card
  if (dueDate === null) return null
  const isOverdue = isCardOverdue({ dueDate, columnId: props.displayColumnId }, lastColumnId, today)

  return (
    <>
      <span className={isOverdue ? `${styles.dueDate} ${styles.overdueDate}` : styles.dueDate}>
        <CalendarIcon />
        {formatDueDateLabel(dueDate, today)}
      </span>
      {isOverdue && (
        <span id={props.overdueId} className={styles.overdueBadge}>
          <ClockIcon />
          {OVERDUE_BADGE_TEXT}
        </span>
      )}
      <span id={props.dueTextId} className="visually-hidden">
        {`Due ${formatDueDateSpoken(dueDate)}.`}
      </span>
    </>
  )
}
