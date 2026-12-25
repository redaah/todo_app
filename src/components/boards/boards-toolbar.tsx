import type { ReactNode } from 'react'
import type { Board } from '../../services/database'
import { BoardSwitcher } from './board-switcher'
import controlStyles from './board-controls.module.css'
import styles from './boards.module.css'

function LanesBrandMark(): ReactNode {
  return (
    <svg className={styles.brandMark} viewBox="0 0 20 20" aria-hidden="true">
      <rect width="20" height="20" rx="5" />
      <path d="M6 5v10M10 5v7M14 5v9" />
    </svg>
  )
}

/**
 * The top bar: brand and h1 'Lanes' always; the board switcher and 'New board' only when
 * boards exist (with no boards the empty state holds the page's only 'New board').
 * `appActions` sit at the right end, before 'New board', in every state.
 */
export function BoardsToolbar(props: {
  boards: Board[]
  openBoardId: string | null
  onNewBoard: () => void
  appActions: ReactNode
}): ReactNode {
  const { boards, openBoardId } = props
  const showBoardControls = boards.length > 0 && openBoardId !== null

  return (
    <header className={styles.topBar}>
      <div className={styles.brand}>
        <LanesBrandMark />
        <h1 className={styles.brandTitle}>Lanes</h1>
      </div>
      {showBoardControls && (
        <>
          <span className={styles.topBarDivider} aria-hidden="true" />
          <BoardSwitcher boards={boards} openBoardId={openBoardId} />
        </>
      )}
      <div className={styles.topBarEnd}>
        {props.appActions}
        {showBoardControls && (
          <>
            <span className={styles.topBarEndDivider} aria-hidden="true" />
            <button
              type="button"
              className={controlStyles.primaryButton}
              onClick={props.onNewBoard}
            >
              <span aria-hidden="true">+</span>
              New board
            </button>
          </>
        )}
      </div>
    </header>
  )
}
