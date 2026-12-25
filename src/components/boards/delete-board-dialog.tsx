import { useRef, useState, type ReactNode } from 'react'
import { deleteBoardWithContents, useLanesDatabase, type Board } from '../../services/database'
import { ConfirmDialog } from '../../services/dialogs'

/**
 * Asks before deleting a board and everything on it. On 'Delete' the board's rows go in one
 * transaction and `onDeleted` gets the id of the board that opens next (null when none is left).
 * A failed delete keeps the dialog open with an alert; a second click while one runs is ignored.
 */
export function DeleteBoardDialog(props: {
  board: Board
  onDeleted: (nextOpenBoardId: string | null) => void
  onCancel: () => void
}): ReactNode {
  const database = useLanesDatabase()
  const [isDeleting, setIsDeleting] = useState(false)
  const [failed, setFailed] = useState(false)
  const deletingRef = useRef(false)

  async function deleteOpenBoard(): Promise<void> {
    if (deletingRef.current) return
    deletingRef.current = true
    setIsDeleting(true)
    try {
      props.onDeleted(await deleteBoardWithContents(database, props.board.id))
    } catch (error: unknown) {
      console.error('Deleting the board failed', error)
      setFailed(true)
      setIsDeleting(false)
      deletingRef.current = false
    }
  }

  return (
    <ConfirmDialog
      title="Delete board?"
      message={
        <>
          <p>
            <strong>“{props.board.name}”</strong> and all its columns, cards, labels and checklist
            items will be deleted. This can&apos;t be undone.
          </p>
          {failed && <p role="alert">Couldn&apos;t delete. Try again.</p>}
        </>
      }
      confirmLabel="Delete"
      busy={isDeleting}
      onConfirm={() => void deleteOpenBoard()}
      onCancel={props.onCancel}
    />
  )
}
