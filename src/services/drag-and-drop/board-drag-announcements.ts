import type { Announcements } from '@dnd-kit/core'
import { readBoardDragItemData } from './board-drag-items'

/** A 1-based place in a sortable list, as people count it. */
export interface SortablePlace {
  position: number
  total: number
}

/** The words a feature says for each step of a move. `label` is the item's label. */
export interface SortableMoveCopy {
  pickedUp: (label: string, place: SortablePlace) => string
  movedTo: (label: string, place: SortablePlace) => string
  droppedAt: (label: string, place: SortablePlace) => string
  cancelled: (label: string, place: SortablePlace) => string
}

interface DragNode {
  data: { current?: unknown }
}

/** Reads the 1-based place of a sortable item from dnd-kit's `data.current.sortable`. */
function readSortablePlace(node: DragNode | null): SortablePlace | null {
  const sortable = (node?.data.current as { sortable?: unknown } | undefined)?.sortable
  if (typeof sortable !== 'object' || sortable === null) return null
  const { index, items } = sortable as { index?: unknown; items?: unknown }
  if (typeof index !== 'number' || !Array.isArray(items)) return null
  return { position: index + 1, total: items.length }
}

function readLabel(node: DragNode): string | null {
  return readBoardDragItemData(node.data.current)?.label ?? null
}

/**
 * Builds dnd-kit announcements from a feature's copy. The list keeps its order during a drag,
 * so the active item's place is where it started (used for pick up and cancel) and the item
 * under it gives the target place (move and drop). dnd-kit reports the item over itself right
 * after a pick up; that first report is skipped so the pick-up words stay. Create it once
 * per drag context (it remembers whether the current drag has moved).
 */
export function createSortableAnnouncements(copy: SortableMoveCopy): Announcements {
  let hasMovedSincePickUp = false
  function describe(
    labelNode: DragNode,
    placeNode: DragNode | null,
    say: (label: string, place: SortablePlace) => string,
  ): string | undefined {
    const label = readLabel(labelNode)
    const place = readSortablePlace(placeNode)
    return label === null || place === null ? undefined : say(label, place)
  }
  return {
    onDragStart: ({ active }) => {
      hasMovedSincePickUp = false
      return describe(active, active, copy.pickedUp)
    },
    onDragOver: ({ active, over }) => {
      if (!hasMovedSincePickUp && over?.id === active.id) return undefined
      hasMovedSincePickUp = true
      return describe(active, over, copy.movedTo)
    },
    onDragEnd: ({ active, over }) => describe(active, over, copy.droppedAt),
    onDragCancel: ({ active }) => describe(active, active, copy.cancelled),
  }
}
