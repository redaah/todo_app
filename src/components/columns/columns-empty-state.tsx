import type { ReactNode } from 'react'
import { AddColumnForm } from './add-column-form'
import formStyles from './column-forms.module.css'
import styles from './board-columns-view.module.css'

/**
 * A board with no columns: 'No columns yet', a hint, and the add form (the page's only
 * 'Column name' field). Replaces F1's placeholder sentence.
 */
export function ColumnsEmptyState(props: { boardId: string; onAdded: () => void }): ReactNode {
  return (
    <div className={styles.emptyState}>
      <svg className={styles.emptyIcon} viewBox="0 0 40 40" aria-hidden="true">
        <rect x="4" y="6" width="9" height="28" rx="2" />
        <rect x="15.5" y="6" width="9" height="20" rx="2" />
        <rect x="27" y="6" width="9" height="24" rx="2" />
      </svg>
      <h3 className={styles.emptyHeading}>No columns yet</h3>
      <p className={styles.emptyText}>
        Add a column for each step of your work, like To do, Doing and Done.
      </p>
      <AddColumnForm
        boardId={props.boardId}
        isPrimary
        className={formStyles.addFormInEmptyState}
        onAdded={props.onAdded}
      />
    </div>
  )
}
