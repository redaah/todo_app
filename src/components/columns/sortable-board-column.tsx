import { useId, type ReactNode } from 'react'
import type { Card, Column } from '../../services/database'
import { readSortableItemStyle, useBoardSortableItem } from '../../services/drag-and-drop'
import type { ColumnAction } from './column-actions-menu'
import { formatColumnCardCount } from './column-card-count'
import { ColumnCountPill } from './column-count-pill'
import { ColumnHeader } from './column-header'
import { ColumnLimitForm } from './column-limit-form'
import styles from './board-column.module.css'

export type OpenColumnForm = 'rename' | 'limit' | null

export interface SortableBoardColumnProps {
  column: Column
  cards: Card[]
  openForm: OpenColumnForm
  onAction: (action: ColumnAction) => void
  onFormDone: () => void
  renderColumnCards: (column: Column, cardsInColumn: Card[]) => ReactNode
}

function GripIcon(): ReactNode {
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M6 3h.01M10 3h.01M6 8h.01M10 8h.01M6 13h.01M10 13h.01" />
    </svg>
  )
}

function readColumnClassName(column: Column, cardCount: number): string {
  const { isOverLimit } = formatColumnCardCount(cardCount, column.cardLimit)
  return isOverLimit ? `${styles.column} ${styles.columnOverLimit}` : styles.column
}

/**
 * One column in the board row: a region named by its h3, sortable by its 'Move column'
 * handle only. While it is dragged its slot keeps its size with a dashed outline.
 */
export function SortableBoardColumn(props: SortableBoardColumnProps): ReactNode {
  const { column, cards } = props
  const headingId = useId()
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    isDragging,
    transform,
    transition,
  } = useBoardSortableItem(
    { kind: 'column', itemId: column.id, label: column.name, parentId: column.boardId },
    ['column'],
  )
  const className = readColumnClassName(column, cards.length)

  const dragHandle = (
    <button
      ref={setActivatorNodeRef}
      type="button"
      className={`${styles.iconButton} ${styles.dragHandle}`}
      {...attributes}
      {...listeners}
      aria-label="Move column"
      title="Move column"
    >
      <GripIcon />
    </button>
  )

  return (
    <section
      ref={setNodeRef}
      style={readSortableItemStyle({ transform, transition })}
      className={isDragging ? `${className} ${styles.dropPlaceholder}` : className}
      aria-labelledby={headingId}
    >
      <ColumnHeader
        column={column}
        headingId={headingId}
        cardCount={cards.length}
        dragHandle={dragHandle}
        isRenaming={props.openForm === 'rename'}
        onAction={props.onAction}
        onRenameDone={props.onFormDone}
      />
      {props.openForm === 'limit' && (
        <ColumnLimitForm column={column} onSaved={props.onFormDone} onCancel={props.onFormDone} />
      )}
      <div className={styles.body}>{props.renderColumnCards(column, cards)}</div>
    </section>
  )
}

/** The lifted copy of a column drawn in the drag overlay (hidden from screen readers). */
export function ColumnDragPreview(props: {
  column: Column
  cards: Card[]
  renderColumnCards: (column: Column, cardsInColumn: Card[]) => ReactNode
}): ReactNode {
  const { column, cards } = props
  return (
    <div className={`${readColumnClassName(column, cards.length)} ${styles.dragPreview}`}>
      <div className={styles.header}>
        <span className={`${styles.iconButton} ${styles.dragHandle}`}>
          <GripIcon />
        </span>
        <div className={styles.heading}>{column.name}</div>
        <ColumnCountPill cardCount={cards.length} cardLimit={column.cardLimit} />
      </div>
      <div className={styles.body}>{props.renderColumnCards(column, cards)}</div>
    </div>
  )
}
