import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  readBoardColumnsAndCards,
  useLiveDatabaseQuery,
  type Board,
  type BoardColumnsRows,
  type Card,
  type Column,
  type LanesDatabase,
} from '../../services/database'
import { ADD_COLUMN_FIELD_ATTRIBUTE } from './add-column-form'
import { BoardColumnsRow } from './board-columns-row'
import type { ColumnAction } from './column-actions-menu'
import { groupCardsByColumn } from './column-card-count'
import { useColumnDeleteFlow } from './column-delete-flow'
import { COLUMN_SAVE_FAILED_MESSAGE } from './column-rename-form'
import { ColumnsEmptyState } from './columns-empty-state'
import type { OpenColumnForm } from './sortable-board-column'
import { useBoardColumnOrder } from './use-board-column-order'

export interface BoardColumnsViewProps {
  board: Board
  renderColumnCards: (column: Column, cardsInColumn: Card[]) => ReactNode
  /** Wraps the columns row, inside the drag context, with what the cards need (F3). */
  wrapColumnsRow: (row: ReactNode, rows: BoardColumnsRows) => ReactNode
}

/** Where focus goes once the shown columns are ready for it (after a delete or an add). */
interface FocusRequest {
  selector: string
  isReady: (shownColumns: Column[]) => boolean
}

const ADD_FIELD_SELECTOR = `[${ADD_COLUMN_FIELD_ATTRIBUTE}]`
const selectColumnActions = (columnId: string): string =>
  `[data-column-actions="${CSS.escape(columnId)}"]`
const isAlwaysReady = (): boolean => true

/**
 * The open board's columns: live from the database, in their saved order (or the order just
 * dropped). Owns the one open rename/limit form, the delete dialog, the status message and
 * where focus goes after a change. Renders nothing while loading.
 */
export function BoardColumnsView(props: BoardColumnsViewProps): ReactNode {
  const boardId = props.board.id
  const readRows = useCallback(
    (database: LanesDatabase) => readBoardColumnsAndCards(database, boardId),
    [boardId],
  )
  const rows = useLiveDatabaseQuery(readRows, [boardId])
  const columns = rows?.columns ?? []
  const { orderedColumns, saveErrorMessage, moveColumn } = useBoardColumnOrder(columns)
  const [openForm, setOpenForm] = useState<{ columnId: string; form: OpenColumnForm } | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const viewRef = useRef<HTMLDivElement>(null)
  const focusRequestRef = useRef<FocusRequest | null>(null)

  useEffect(() => {
    const request = focusRequestRef.current
    if (request === null || rows === undefined || !request.isReady(rows.columns)) return
    const element = viewRef.current?.querySelector<HTMLElement>(request.selector)
    if (element === null || element === undefined) return
    element.focus()
    focusRequestRef.current = null
  })

  const deleteFlow = useColumnDeleteFlow({
    onDeleted: (deletedColumn) => {
      const index = orderedColumns.findIndex((column) => column.id === deletedColumn.id)
      const focusColumn = orderedColumns[index + 1] ?? orderedColumns[index - 1]
      focusRequestRef.current = {
        selector: focusColumn ? selectColumnActions(focusColumn.id) : ADD_FIELD_SELECTOR,
        isReady: (shown) => shown.every((column) => column.id !== deletedColumn.id),
      }
      setStatusMessage('Column deleted.')
    },
    onFailed: () => setStatusMessage(COLUMN_SAVE_FAILED_MESSAGE),
  })

  if (rows === undefined) return null
  const cardsByColumn = groupCardsByColumn(rows.columns, rows.cards)

  function handleColumnAction(column: Column, action: ColumnAction): void {
    setStatusMessage('')
    if (action === 'delete') {
      setOpenForm(null)
      deleteFlow.requestColumnDeletion(column, cardsByColumn.get(column.id)?.length ?? 0)
    } else {
      setOpenForm({ columnId: column.id, form: action === 'rename' ? 'rename' : 'limit' })
    }
  }

  function closeFormAndFocusActions(column: Column): void {
    focusRequestRef.current = { selector: selectColumnActions(column.id), isReady: isAlwaysReady }
    setOpenForm(null)
  }

  function focusAddFieldAfterAdd(): void {
    const countBefore = rows?.columns.length ?? 0
    focusRequestRef.current = {
      selector: ADD_FIELD_SELECTOR,
      isReady: (shown) => shown.length > countBefore,
    }
  }

  return (
    <div ref={viewRef}>
      {rows.columns.length === 0 ? (
        <ColumnsEmptyState boardId={boardId} onAdded={focusAddFieldAfterAdd} />
      ) : (
        <BoardColumnsRow
          boardId={boardId}
          orderedColumns={orderedColumns}
          cardsByColumn={cardsByColumn}
          readOpenForm={(columnId) => (openForm?.columnId === columnId ? openForm.form : null)}
          onAction={handleColumnAction}
          onFormDone={closeFormAndFocusActions}
          onColumnAdded={focusAddFieldAfterAdd}
          onMoveColumn={moveColumn}
          renderColumnCards={props.renderColumnCards}
          wrapRow={(row) => props.wrapColumnsRow(row, rows)}
        />
      )}
      <div role="status" className="visually-hidden">
        {saveErrorMessage ?? statusMessage}
      </div>
      {deleteFlow.deleteDialog}
    </div>
  )
}
