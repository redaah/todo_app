import type { ReactNode, RefObject } from 'react'
import type { Board } from '../../services/database'
import controlStyles from './board-controls.module.css'
import styles from './boards.module.css'
import { RenameBoardForm } from './rename-board-form'

/**
 * The open board's header: its name as an h2 (focusable through `headingRef`) with
 * 'Rename board' and 'Delete board', or the inline rename form while `isRenaming`.
 */
export function BoardHeader({
  board,
  isRenaming,
  headingRef,
  onRename,
  onDelete,
  onRenameDone,
}: {
  board: Board
  isRenaming: boolean
  headingRef: RefObject<HTMLHeadingElement | null>
  onRename: () => void
  onDelete: () => void
  onRenameDone: () => void
}): ReactNode {
  return (
    <div className={styles.boardHeader}>
      {isRenaming ? (
        <RenameBoardForm
          key={board.id}
          board={board}
          onSaved={onRenameDone}
          onCancel={onRenameDone}
        />
      ) : (
        <>
          <h2 ref={headingRef} tabIndex={-1} className={styles.boardHeading} title={board.name}>
            {board.name}
          </h2>
          <div className={styles.boardActions}>
            <button type="button" className={controlStyles.ghostButton} onClick={onRename}>
              Rename board
            </button>
            <button type="button" className={controlStyles.ghostDangerButton} onClick={onDelete}>
              Delete board
            </button>
          </div>
        </>
      )}
    </div>
  )
}
