import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  listBoards,
  readOpenBoardId,
  useLiveDatabaseQuery,
  type Board,
} from '../../services/database'
import { BoardHeader } from './board-header'
import { BoardsEmptyState } from './boards-empty-state'
import { BoardsToolbar } from './boards-toolbar'
import styles from './boards.module.css'
import { DeleteBoardDialog } from './delete-board-dialog'
import { NewBoardDialog } from './new-board-dialog'
import { resolveOpenBoard } from './open-board-choice'

type OpenPanel = 'new-board' | 'rename' | 'delete' | null
type FocusRequest = { target: 'board-heading'; boardId: string } | { target: 'empty-heading' }

/** What the app-wide top-bar actions (backup buttons) get from the shell. */
export interface AppActionsState {
  hasBoards: boolean
  /** Focuses this board's heading once the shell shows it (for example after an import). */
  focusBoardHeading: (boardId: string) => void
}

/**
 * The boards screen: top bar, open board header (name, Rename board, Delete board) and the
 * board area, where `renderOpenBoard` draws the open board's content. `renderAppActions` fills
 * the top bar's right end (before 'New board') and `renderAppMessages` the bar under it, in
 * every state. Renders only the top bar while loading, so 'No boards yet' never flashes. After
 * a create, rename or delete, focus moves to the open board's heading (or to 'No boards yet').
 */
export function BoardsShell(props: {
  renderOpenBoard: (openBoard: Board) => ReactNode
  renderAppActions: (state: AppActionsState) => ReactNode
  renderAppMessages: () => ReactNode
}): ReactNode {
  const snapshot = useLiveDatabaseQuery(async (database) => ({
    boards: await listBoards(database),
    openBoardId: await readOpenBoardId(database),
  }))
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null)
  const pendingFocusRef = useRef<FocusRequest | null>(null)
  const boardHeadingRef = useRef<HTMLHeadingElement>(null)
  const emptyHeadingRef = useRef<HTMLHeadingElement>(null)
  const [appFocusRequest, setAppFocusRequest] = useState<{ boardId: string } | null>(null)
  const handledAppFocusRef = useRef<{ boardId: string } | null>(null)
  const focusBoardHeading = (boardId: string): void => setAppFocusRequest({ boardId })
  const boards = snapshot?.boards ?? []
  const openBoard = resolveOpenBoard(boards, snapshot?.openBoardId ?? null)

  useEffect(() => {
    const isNewAppRequest =
      appFocusRequest !== null && appFocusRequest !== handledAppFocusRef.current
    if (isNewAppRequest && openBoard?.id === appFocusRequest.boardId) {
      boardHeadingRef.current?.focus()
      handledAppFocusRef.current = appFocusRequest
    }
  })

  useEffect(() => {
    const request = pendingFocusRef.current
    if (request === null || snapshot === undefined) return
    if (request.target === 'empty-heading' && openBoard === undefined) {
      emptyHeadingRef.current?.focus()
      pendingFocusRef.current = null
    } else if (request.target === 'board-heading' && openBoard?.id === request.boardId) {
      boardHeadingRef.current?.focus()
      pendingFocusRef.current = null
    }
  })

  function closePanelAndFocus(request: FocusRequest): void {
    pendingFocusRef.current = request
    setOpenPanel(null)
  }

  const openNewBoardDialog = (): void => setOpenPanel('new-board')
  const newBoardDialog = openPanel === 'new-board' && (
    <NewBoardDialog
      onCreated={(boardId) => closePanelAndFocus({ target: 'board-heading', boardId })}
      onClose={() => setOpenPanel(null)}
    />
  )

  const renderTopBar = (shownBoards: Board[], openBoardId: string | null): ReactNode => (
    <>
      <BoardsToolbar
        boards={shownBoards}
        openBoardId={openBoardId}
        onNewBoard={openNewBoardDialog}
        appActions={props.renderAppActions({ hasBoards: openBoardId !== null, focusBoardHeading })}
      />
      {props.renderAppMessages()}
    </>
  )

  // Same tree shape in every state, so the top bar (and focus inside it) never remounts.
  if (snapshot === undefined) return <>{renderTopBar([], null)}</>

  if (openBoard === undefined) {
    return (
      <>
        {renderTopBar([], null)}
        <main className={styles.boardArea}>
          <BoardsEmptyState headingRef={emptyHeadingRef} onNewBoard={openNewBoardDialog} />
        </main>
        {newBoardDialog}
      </>
    )
  }

  const focusOpenBoardHeading = (): void =>
    closePanelAndFocus({ target: 'board-heading', boardId: openBoard.id })

  return (
    <>
      {renderTopBar(boards, openBoard.id)}
      <main className={styles.boardPage}>
        <BoardHeader
          board={openBoard}
          isRenaming={openPanel === 'rename'}
          headingRef={boardHeadingRef}
          onRename={() => setOpenPanel('rename')}
          onDelete={() => setOpenPanel('delete')}
          onRenameDone={focusOpenBoardHeading}
        />
        <div className={styles.boardArea}>{props.renderOpenBoard(openBoard)}</div>
      </main>
      {newBoardDialog}
      {openPanel === 'delete' && (
        <DeleteBoardDialog
          key={openBoard.id}
          board={openBoard}
          onDeleted={(nextOpenBoardId) =>
            closePanelAndFocus(
              nextOpenBoardId === null
                ? { target: 'empty-heading' }
                : { target: 'board-heading', boardId: nextOpenBoardId },
            )
          }
          onCancel={() => setOpenPanel(null)}
        />
      )}
    </>
  )
}
