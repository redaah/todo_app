import { useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import type { Card } from '../../services/database'
import {
  readSortableItemStyle,
  useBoardDragMonitor,
  useBoardSortableItem,
} from '../../services/drag-and-drop'
import { useCardMoveInstructionsId } from './board-card-order-context'
import { useOpenCardEditor } from './card-editor-context'
import { CardTileFace } from './card-tile-face'
import styles from './card-tile.module.css'
import { useBlockedCardMove } from './use-blocked-card-move'

/**
 * Remembers that this card was just dragged, so the click that ends a mouse drag does not
 * open the editor. Forgotten after a 0ms timeout or on the next pointerdown (no timestamps).
 */
function useCardJustDragged(cardId: string): {
  wasJustDragged: () => boolean
  forgetDrag: () => void
} {
  const justDraggedRef = useRef(false)
  function rememberDragEnd(): void {
    justDraggedRef.current = true
    setTimeout(() => {
      justDraggedRef.current = false
    }, 0)
  }
  useBoardDragMonitor('card', {
    onDragStart: ({ active }) => {
      if (active.itemId === cardId) justDraggedRef.current = true
    },
    onDragEnd: ({ active }) => {
      if (active.itemId === cardId) rememberDragEnd()
    },
    onDragCancel: ({ active }) => {
      if (active.itemId === cardId) rememberDragEnd()
    },
  })
  return {
    wasJustDragged: () => justDraggedRef.current,
    forgetDrag: () => {
      justDraggedRef.current = false
    },
  }
}

/**
 * One card in a column list: the whole tile is the drag source. Click or Enter opens the card
 * editor; Space picks the card up (Enter then drops it without opening). Named by its title
 * only, described by its labels, due date, "Overdue", checklist progress and the hidden card
 * move instructions (ids with no element are skipped by screen readers). With
 * `onBlockedCardMove` set (a board filter is active) the card cannot be picked up: each try
 * calls it instead, a blocked mouse try's click is ignored, and the instructions are dropped.
 */
export function SortableCardTile(props: {
  card: Card
  columnId: string
  onBlockedCardMove: (() => void) | null
}): ReactNode {
  const { card } = props
  const titleId = useId()
  const labelsTextId = useId()
  const dueTextId = useId()
  const overdueId = useId()
  const progressTextId = useId()
  const instructionsId = useCardMoveInstructionsId()
  const openCardEditor = useOpenCardEditor()
  const { wasJustDragged, forgetDrag } = useCardJustDragged(card.id)
  const blockedMove = useBlockedCardMove(props.onBlockedCardMove)
  const isMoveBlocked = props.onBlockedCardMove !== null
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    isDragging,
    transform,
    transition,
  } = useBoardSortableItem(
    { kind: 'card', itemId: card.id, label: card.title, parentId: props.columnId },
    ['card'],
    { isDragDisabled: isMoveBlocked },
  )

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Enter' || event.code === 'Enter') {
      if (isDragging) return
      event.preventDefault()
      openCardEditor(card.id)
      return
    }
    if (blockedMove.handleBlockedKeyDown(event)) return
    listeners?.onKeyDown?.(event)
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
    forgetDrag()
    blockedMove.onPointerDown(event)
    listeners?.onPointerDown?.(event)
  }

  return (
    <li
      ref={setNodeRef}
      style={readSortableItemStyle({ transform, transition })}
      className={isDragging ? `${styles.item} ${styles.dropPlaceholder}` : styles.item}
    >
      <div
        ref={setActivatorNodeRef}
        className={blockedMove.isPressed ? `${styles.tile} ${styles.moveBlocked}` : styles.tile}
        {...attributes}
        {...listeners}
        aria-disabled={undefined}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={blockedMove.onPointerMove}
        onPointerUp={blockedMove.onPointerEnd}
        onPointerCancel={blockedMove.onPointerEnd}
        onClick={() => {
          if (blockedMove.consumeBlockedClick() || wasJustDragged()) return
          openCardEditor(card.id)
        }}
        data-card-id={card.id}
        role="button"
        tabIndex={0}
        aria-roledescription="card"
        aria-haspopup="dialog"
        aria-labelledby={titleId}
        aria-describedby={[
          labelsTextId,
          dueTextId,
          overdueId,
          progressTextId,
          isMoveBlocked ? undefined : instructionsId,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <CardTileFace
          card={card}
          displayColumnId={props.columnId}
          titleId={titleId}
          labelsTextId={labelsTextId}
          metaTextIds={{ dueTextId, overdueId, progressTextId }}
        />
      </div>
    </li>
  )
}
