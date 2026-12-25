import { useRef, useState, type ReactNode } from 'react'
import { deleteColumnWithCards, useLanesDatabase, type Column } from '../../services/database'
import { ConfirmDialog } from '../../services/dialogs'
import { describeColumnDeletion } from './column-card-count'

interface PendingDeletion {
  column: Column
  cardCount: number
}

export interface ColumnDeleteFlow {
  /** An empty column goes at once; a column with cards asks first. */
  requestColumnDeletion: (column: Column, cardCount: number) => void
  /** The confirm dialog while it is open, else null. Render it once in the view. */
  deleteDialog: ReactNode
}

/**
 * Deleting a column: confirm when it holds cards, then one-transaction delete of the column,
 * its cards and their checklist items. Cancel and Escape return focus to the opener ('Column
 * actions'); after a delete `onDeleted` gets the column, and the caller moves focus.
 */
export function useColumnDeleteFlow(props: {
  onDeleted: (column: Column) => void
  onFailed: () => void
}): ColumnDeleteFlow {
  const database = useLanesDatabase()
  const [pendingDeletion, setPendingDeletion] = useState<PendingDeletion | null>(null)
  const deletingRef = useRef(false)

  /** A second call while one delete runs is ignored (a double click on 'Delete'). */
  async function deleteColumn(column: Column): Promise<void> {
    if (deletingRef.current) return
    deletingRef.current = true
    try {
      await deleteColumnWithCards(database, column.id)
      setPendingDeletion(null)
      props.onDeleted(column)
    } catch (error: unknown) {
      console.error('Deleting the column failed', error)
      setPendingDeletion(null)
      props.onFailed()
    } finally {
      deletingRef.current = false
    }
  }

  function requestColumnDeletion(column: Column, cardCount: number): void {
    if (cardCount === 0) void deleteColumn(column)
    else setPendingDeletion({ column, cardCount })
  }

  const deleteDialog = pendingDeletion && (
    <ConfirmDialog
      title={describeColumnDeletion(pendingDeletion.column.name, pendingDeletion.cardCount)}
      message={<p>This can&apos;t be undone.</p>}
      confirmLabel="Delete"
      onConfirm={() => void deleteColumn(pendingDeletion.column)}
      onCancel={() => setPendingDeletion(null)}
    />
  )

  return { requestColumnDeletion, deleteDialog }
}
