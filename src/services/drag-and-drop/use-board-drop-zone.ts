import { useDndContext, useDroppable } from '@dnd-kit/core'
import {
  readBoardDragItemData,
  toBoardDragId,
  type BoardDragKind,
  type BoardDropTargetData,
} from './board-drag-items'

/**
 * Makes an area a drop target (for example a column's card list). While a drag of a kind not
 * in `acceptedKinds` is active, the area is no target, so it never catches other drags.
 */
export function useBoardDropZone(
  target: BoardDropTargetData,
  acceptedKinds: readonly BoardDragKind[],
): ReturnType<typeof useDroppable> {
  const { active } = useDndContext()
  const activeKind = readBoardDragItemData(active?.data.current)?.kind
  const refusesActiveDrag = activeKind !== undefined && !acceptedKinds.includes(activeKind)
  return useDroppable({
    id: toBoardDragId(target.kind, target.itemId),
    data: { ...target },
    disabled: refusesActiveDrag,
  })
}
