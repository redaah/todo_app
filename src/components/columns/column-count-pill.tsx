import type { ReactNode } from 'react'
import { formatColumnCardCount } from './column-card-count'
import styles from './board-column.module.css'

/**
 * The header count: '3' or '3 / 5'. Over the limit it turns to the warning colours, shows a
 * warning icon and a visually hidden 'Over limit' next to it, so the pill text stays exact.
 */
export function ColumnCountPill(props: { cardCount: number; cardLimit: number | null }): ReactNode {
  const { text, isOverLimit } = formatColumnCardCount(props.cardCount, props.cardLimit)
  return (
    <>
      <span
        className={`${styles.countPill} ${isOverLimit ? styles.countPillOver : ''}`}
        title={isOverLimit ? 'Over limit' : undefined}
      >
        {isOverLimit && (
          <svg className={styles.warningIcon} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.5 15 14H1L8 1.5Z M8 6v4 M8 11.5v.5" />
          </svg>
        )}
        {text}
      </span>
      {isOverLimit && <span className="visually-hidden">Over limit</span>}
    </>
  )
}
