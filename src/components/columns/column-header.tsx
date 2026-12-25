import type { ReactNode } from 'react'
import type { Column } from '../../services/database'
import { ColumnActionsMenu, type ColumnAction } from './column-actions-menu'
import { ColumnCountPill } from './column-count-pill'
import { ColumnRenameForm } from './column-rename-form'
import styles from './board-column.module.css'

export interface ColumnHeaderProps {
  column: Column
  headingId: string
  cardCount: number
  /** The 'Move column' handle; hidden while the rename form is open. */
  dragHandle: ReactNode
  isRenaming: boolean
  onAction: (action: ColumnAction) => void
  onRenameDone: () => void
}

/**
 * Column header, left to right: drag handle, name (h3), count pill, 'Column actions'.
 * During a rename the form takes the place of the handle, name and pill.
 */
export function ColumnHeader(props: ColumnHeaderProps): ReactNode {
  return (
    <div className={styles.header}>
      {props.isRenaming ? (
        <ColumnRenameForm
          column={props.column}
          onSaved={props.onRenameDone}
          onCancel={props.onRenameDone}
        />
      ) : (
        <>
          {props.dragHandle}
          <h3 id={props.headingId} className={styles.heading} title={props.column.name}>
            {props.column.name}
          </h3>
          <ColumnCountPill cardCount={props.cardCount} cardLimit={props.column.cardLimit} />
        </>
      )}
      <ColumnActionsMenu columnId={props.column.id} onChoose={props.onAction} />
    </div>
  )
}
