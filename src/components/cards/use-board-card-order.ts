import { useState } from 'react'
import {
  moveCardToPosition,
  useLanesDatabase,
  type Card,
  type Column,
} from '../../services/database'
import { useBoardDragMonitor, type BoardDropTargetData } from '../../services/drag-and-drop'
import type { CardDragPlaces, SpokenCardPlace } from './card-drag-announcements'
import { CardDragState, readOrderSignature, readOrderCardIds } from './card-drag-state'
import {
  findCardPlace,
  groupCardIdsByColumn,
  moveCardIdToPlace,
  type CardIdsByColumn,
  type CardPlace,
} from './card-order-preview'

export const CARD_SAVE_FAILED_MESSAGE = "Couldn't save. Try again."

export interface BoardCardOrder {
  /** Card ids per column as shown: the drag preview, the order just dropped, or the saved one. */
  shownOrder: CardIdsByColumn
  saveErrorMessage: string | null
  /** The places the announcements read (set by the drag steps just before they speak). */
  places: CardDragPlaces
}

/** Where the dragged card lands when it is over `over`: on a card it takes that card's place. */
function findTargetPlace(
  order: CardIdsByColumn,
  cardId: string,
  over: BoardDropTargetData,
): CardPlace | null {
  if (over.kind === 'card') return findCardPlace(order, over.itemId)
  if (over.kind !== 'card-list') return null
  const otherIds = (order.get(over.itemId) ?? []).filter((id) => id !== cardId)
  return { columnId: over.itemId, index: otherIds.length }
}

/**
 * The live card order of a board. While a card is dragged the preview moves it between
 * columns (moves within a column are drawn by dnd-kit); after a drop the new order shows at
 * once, then saves with moveCardToPosition. The local order is dropped when the saved order
 * matches it, when cards are added or removed, or when the save fails (the old order comes
 * back with "Couldn't save. Try again.").
 */
export function useBoardCardOrder(cards: Card[], columns: Column[]): BoardCardOrder {
  const database = useLanesDatabase()
  const [drag] = useState(() => new CardDragState())
  const [previewOrder, setPreviewOrder] = useState<CardIdsByColumn | null>(null)
  const [localOrder, setLocalOrder] = useState<CardIdsByColumn | null>(null)
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null)
  const savedOrder = groupCardIdsByColumn(cards)

  const localOrderIsOutOfDate =
    localOrder !== null &&
    (readOrderSignature(localOrder) === readOrderSignature(savedOrder) ||
      readOrderCardIds(localOrder) !== readOrderCardIds(savedOrder))
  if (localOrderIsOutOfDate) setLocalOrder(null)
  const restingOrder = localOrder === null || localOrderIsOutOfDate ? savedOrder : localOrder
  const shownOrder = previewOrder ?? restingOrder

  function speak(order: CardIdsByColumn, place: CardPlace | null): SpokenCardPlace | null {
    if (place === null) return null
    const columnName = columns.find((column) => column.id === place.columnId)?.name ?? ''
    const total = order.get(place.columnId)?.length ?? 0
    return { columnName, position: place.index + 1, total }
  }

  function showPreview(order: CardIdsByColumn | null): void {
    drag.showPreview(order)
    setPreviewOrder(order)
  }

  function saveMove(cardId: string, target: CardPlace, finalOrder: CardIdsByColumn): void {
    setLocalOrder(finalOrder)
    moveCardToPosition(database, cardId, target.columnId, target.index).catch((error: unknown) => {
      console.error('Saving the card move failed', error)
      setLocalOrder(null)
      setSaveErrorMessage(CARD_SAVE_FAILED_MESSAGE)
    })
  }

  useBoardDragMonitor('card', {
    onDragStart: ({ active }) => {
      const start = findCardPlace(shownOrder, active.itemId)
      setSaveErrorMessage(null)
      drag.begin(start, speak(shownOrder, start))
      showPreview(shownOrder)
    },
    onDragOver: ({ active, over, isKeyboardDrag }) => {
      const preview = drag.preview
      if (preview === null || over === null) return
      const current = findCardPlace(preview, active.itemId)
      const target = findTargetPlace(preview, active.itemId, over)
      if (current === null || target === null) return
      if (target.columnId === current.columnId) {
        drag.noteCurrentPlace(speak(preview, target))
        return
      }
      if (!isKeyboardDrag && drag.hasJustChangedColumn) return
      const moved = moveCardIdToPlace(preview, active.itemId, target)
      showPreview(moved)
      drag.noteColumnChange()
      drag.noteCurrentPlace(speak(moved, target))
    },
    onDragEnd: ({ active, over }) => {
      const { preview, startPlace } = drag
      showPreview(null)
      const target =
        preview === null || over === null ? null : findTargetPlace(preview, active.itemId, over)
      drag.noteDropOutside(target === null)
      if (preview === null || target === null || startPlace === null) return
      const finalOrder = moveCardIdToPlace(preview, active.itemId, target)
      drag.noteCurrentPlace(speak(finalOrder, target))
      if (target.columnId === startPlace.columnId && target.index === startPlace.index) return
      saveMove(active.itemId, target, finalOrder)
    },
    onDragCancel: () => showPreview(null),
  })

  return { shownOrder, saveErrorMessage, places: drag.places }
}
