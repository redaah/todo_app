import { useDndContext } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { CSSProperties } from 'react'
import {
  readBoardDragItemData,
  toBoardDragId,
  type BoardDragItemData,
  type BoardDragKind,
} from './board-drag-items'

/**
 * Makes one board item sortable. While a drag of a kind not in `acceptedKinds` is active, the
 * item is not a drop target, so keyboard moves only visit items of the same kind. With
 * `isDragDisabled` the item cannot be picked up (no pointer or keyboard listeners fire a drag)
 * but stays in its list.
 */
export function useBoardSortableItem(
  item: BoardDragItemData,
  acceptedKinds: readonly BoardDragKind[],
  options: { isDragDisabled?: boolean } = {},
): ReturnType<typeof useSortable> {
  const { active } = useDndContext()
  const activeKind = readBoardDragItemData(active?.data.current)?.kind
  const refusesActiveDrag = activeKind !== undefined && !acceptedKinds.includes(activeKind)
  return useSortable({
    id: toBoardDragId(item.kind, item.itemId),
    data: { ...item },
    disabled: { draggable: options.isDragDisabled ?? false, droppable: refusesActiveDrag },
  })
}

/** The inline style that slides a sortable item into its place during a drag. */
export function readSortableItemStyle(
  sortable: Pick<ReturnType<typeof useSortable>, 'transform' | 'transition'>,
): CSSProperties {
  return {
    transform: CSS.Translate.toString(sortable.transform),
    transition: sortable.transition,
  }
}
