import { useState, type ReactNode } from 'react'
import type { Card, Column } from '../../services/database'
import {
  BoardDragContext,
  createSortableAnnouncements,
  horizontalListSortingStrategy,
  SortableContext,
  toBoardDragId,
  useBoardDragMonitor,
  useRegisterBoardDragKind,
  type SortableMoveCopy,
} from '../../services/drag-and-drop'
import { AddColumnForm } from './add-column-form'
import type { ColumnAction } from './column-actions-menu'
import formStyles from './column-forms.module.css'
import {
  ColumnDragPreview,
  SortableBoardColumn,
  type OpenColumnForm,
} from './sortable-board-column'
import styles from './board-columns-view.module.css'

const COLUMN_MOVE_INSTRUCTIONS =
  'To move a column, press Space or Enter. Use the left and right arrow keys to move it. ' +
  'Press Space or Enter to drop it, or Escape to cancel.'

const COLUMN_MOVE_COPY: SortableMoveCopy = {
  pickedUp: (name, { position, total }) =>
    `Picked up column ${name}. Position ${position} of ${total}.`,
  movedTo: (name, { position, total }) =>
    `Column ${name} is now at position ${position} of ${total}.`,
  droppedAt: (name, { position, total }) =>
    `Column ${name} dropped at position ${position} of ${total}.`,
  cancelled: (name, { position, total }) =>
    `Move cancelled. Column ${name} is back at position ${position} of ${total}.`,
}

export interface BoardColumnsRowProps {
  boardId: string
  orderedColumns: Column[]
  cardsByColumn: Map<string, Card[]>
  readOpenForm: (columnId: string) => OpenColumnForm
  onAction: (column: Column, action: ColumnAction) => void
  onFormDone: (column: Column) => void
  onColumnAdded: () => void
  onMoveColumn: (columnId: string, targetIndex: number) => void
  renderColumnCards: (column: Column, cardsInColumn: Card[]) => ReactNode
  /** Wraps the row inside the drag area, so other drag kinds (cards) can join it. */
  wrapRow: (row: ReactNode) => ReactNode
}

/**
 * Registers the 'column' drag kind (overlay, announcements) and reorders on a column drop:
 * ignored when dropped nowhere or on itself.
 */
function ColumnDragKind(props: {
  orderedColumns: Column[]
  onMoveColumn: (columnId: string, targetIndex: number) => void
  renderDragOverlay: (columnId: string) => ReactNode
}): null {
  const [announcements] = useState(() => createSortableAnnouncements(COLUMN_MOVE_COPY))
  useRegisterBoardDragKind('column', {
    announcements,
    renderDragOverlay: (item) => props.renderDragOverlay(item.itemId),
  })
  useBoardDragMonitor('column', {
    onDragEnd: ({ active, over }) => {
      if (over === null || over.itemId === active.itemId) return
      const targetIndex = props.orderedColumns.findIndex((column) => column.id === over.itemId)
      if (targetIndex !== -1) props.onMoveColumn(active.itemId, targetIndex)
    },
  })
  return null
}

/** The row of columns (sortable sideways by their handles) and the add-column panel at the end. */
export function BoardColumnsRow(props: BoardColumnsRowProps): ReactNode {
  const emptyCards: Card[] = []
  const readCards = (columnId: string): Card[] => props.cardsByColumn.get(columnId) ?? emptyCards

  function renderDragOverlay(columnId: string): ReactNode {
    const column = props.orderedColumns.find((candidate) => candidate.id === columnId)
    if (column === undefined) return null
    return (
      <ColumnDragPreview
        column={column}
        cards={readCards(column.id)}
        renderColumnCards={props.renderColumnCards}
      />
    )
  }

  return (
    <BoardDragContext instructions={COLUMN_MOVE_INSTRUCTIONS}>
      <ColumnDragKind
        orderedColumns={props.orderedColumns}
        onMoveColumn={props.onMoveColumn}
        renderDragOverlay={renderDragOverlay}
      />
      {props.wrapRow(
        <div className={styles.row}>
          <SortableContext
            items={props.orderedColumns.map((column) => toBoardDragId('column', column.id))}
            strategy={horizontalListSortingStrategy}
          >
            {props.orderedColumns.map((column) => (
              <SortableBoardColumn
                key={column.id}
                column={column}
                cards={readCards(column.id)}
                openForm={props.readOpenForm(column.id)}
                onAction={(action) => props.onAction(column, action)}
                onFormDone={() => props.onFormDone(column)}
                renderColumnCards={props.renderColumnCards}
              />
            ))}
          </SortableContext>
          <AddColumnForm
            boardId={props.boardId}
            isPrimary={false}
            className={formStyles.addPanel}
            onAdded={props.onColumnAdded}
          />
        </div>,
      )}
    </BoardDragContext>
  )
}
