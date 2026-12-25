import {
  KeyboardCode,
  type ClientRect,
  type DroppableContainer,
  type KeyboardCoordinateGetter,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { readBoardDragItemData, readBoardDropTargetData } from './board-drag-items'

/** Space left between the last card and the lifted card when it goes to a column's end. */
const END_OF_LIST_GAP = 8

interface SortablePlaceData {
  containerId: UniqueIdentifier
  index: number
  items: UniqueIdentifier[]
}

type KeyboardContext = Parameters<KeyboardCoordinateGetter>[1]['context']

function readSortableData(data: unknown): SortablePlaceData | null {
  const sortable = (data as { sortable?: Partial<SortablePlaceData> } | undefined)?.sortable
  const { containerId, index, items } = sortable ?? {}
  if (containerId === undefined || typeof index !== 'number' || !Array.isArray(items)) return null
  return { containerId, index, items }
}

/** Where the lifted card is now: its own place, or the card it is over in its column. */
function readCurrentIndex(context: KeyboardContext, activeData: SortablePlaceData): number {
  const overId = context.over?.id
  const overData =
    overId === undefined
      ? null
      : readSortableData(context.droppableContainers.get(overId)?.data.current)
  return overData?.containerId === activeData.containerId ? overData.index : activeData.index
}

function toTopLeft(rect: ClientRect): { x: number; y: number } {
  return { x: rect.left, y: rect.top }
}

function stepWithinColumn(context: KeyboardContext, step: number, activeData: SortablePlaceData) {
  const targetIndex = readCurrentIndex(context, activeData) + step
  const targetId = activeData.items[targetIndex]
  const rect = targetId === undefined ? undefined : context.droppableRects.get(targetId)
  return rect === undefined ? undefined : toTopLeft(rect)
}

function readCardsInColumn(context: KeyboardContext, columnId: string): DroppableContainer[] {
  return context.droppableContainers
    .getEnabled()
    .filter((container) => {
      const target = readBoardDropTargetData(container.data.current)
      return target?.kind === 'card' && target.parentId === columnId
    })
    .sort(
      (a, b) =>
        (readSortableData(a.data.current)?.index ?? 0) -
        (readSortableData(b.data.current)?.index ?? 0),
    )
}

/** Left/Right: the nearest card list that way, at the same position, or its end if shorter. */
function stepToNextColumn(
  context: KeyboardContext,
  direction: 1 | -1,
  activeData: SortablePlaceData,
  activeId: UniqueIdentifier,
) {
  const currentList = context.droppableContainers.getEnabled().find((container) => {
    const target = readBoardDropTargetData(container.data.current)
    return target?.kind === 'card-list' && target.itemId === activeData.containerId
  })
  const currentRect = currentList ? context.droppableRects.get(currentList.id) : undefined
  if (currentRect === undefined) return undefined
  const nextList = context.droppableContainers
    .getEnabled()
    .flatMap((container) => {
      const target = readBoardDropTargetData(container.data.current)
      const rect = context.droppableRects.get(container.id)
      if (target?.kind !== 'card-list' || rect === undefined) return []
      const offset = (rect.left - currentRect.left) * direction
      return offset > 0 ? [{ columnId: target.itemId, rect, offset }] : []
    })
    .sort((a, b) => a.offset - b.offset)[0]
  if (nextList === undefined) return undefined
  const cards = readCardsInColumn(context, nextList.columnId).filter((card) => card.id !== activeId)
  const targetCard = cards[readCurrentIndex(context, activeData)]
  const targetRect = targetCard ? context.droppableRects.get(targetCard.id) : undefined
  if (targetRect !== undefined) return toTopLeft(targetRect)
  const lastCard = cards.at(-1)
  const lastRect = lastCard ? context.droppableRects.get(lastCard.id) : undefined
  if (lastRect === undefined) return toTopLeft(nextList.rect)
  return { x: nextList.rect.left, y: lastRect.bottom + END_OF_LIST_GAP }
}

/**
 * Keyboard moves. Columns use dnd-kit's sortable keys. A card steps up or down within its
 * column (nothing at the ends) and left or right to the nearest column. Returns where the
 * lifted card's top-left corner goes (the collision detection reads its centre).
 */
export const boardKeyboardCoordinates: KeyboardCoordinateGetter = (event, args) => {
  const { context } = args
  const { active } = context
  if (readBoardDragItemData(active?.data.current)?.kind !== 'card') {
    return sortableKeyboardCoordinates(event, args)
  }
  const activeData = readSortableData(active?.data.current)
  if (active === null || activeData === null || context.collisionRect === null) return undefined
  switch (event.code) {
    case KeyboardCode.Down:
      event.preventDefault()
      return stepWithinColumn(context, 1, activeData)
    case KeyboardCode.Up:
      event.preventDefault()
      return stepWithinColumn(context, -1, activeData)
    case KeyboardCode.Right:
      event.preventDefault()
      return stepToNextColumn(context, 1, activeData, active.id)
    case KeyboardCode.Left:
      event.preventDefault()
      return stepToNextColumn(context, -1, activeData, active.id)
    default:
      return undefined
  }
}
