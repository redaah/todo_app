import type { ReactNode, RefObject } from 'react'
import controlStyles from './board-controls.module.css'
import styles from './boards.module.css'

/** Shown when no board exists: heading 'No boards yet' and the page's only 'New board' button. */
export function BoardsEmptyState({
  headingRef,
  onNewBoard,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>
  onNewBoard: () => void
}): ReactNode {
  return (
    <div className={styles.emptyState}>
      <svg className={styles.emptyIcon} viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M9 4v16M15 4v16" />
      </svg>
      <h2 ref={headingRef} tabIndex={-1} className={styles.emptyHeading}>
        No boards yet
      </h2>
      <p className={styles.emptyText}>Create a board to start planning your work.</p>
      <button type="button" className={controlStyles.primaryButton} onClick={onNewBoard}>
        <span aria-hidden="true">+</span>
        New board
      </button>
    </div>
  )
}
