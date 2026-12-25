/** What can be dragged on a board. */
export type BoardDragKind = 'column' | 'card'

/** What a dragged item can land on: another item, or a column's card list. */
export type BoardDropTargetKind = BoardDragKind | 'card-list'

const BOARD_DROP_TARGET_KINDS: readonly BoardDropTargetKind[] = ['column', 'card', 'card-list']

/** The data every drop target on a board carries, so each feature can tell its own apart. */
export interface BoardDropTargetData {
  kind: BoardDropTargetKind
  itemId: string
  /** Shown to people: used in announcements (the column name, the card title). */
  label: string
  /** The board id for a column, the column id for a card or a card list. */
  parentId: string
}

/** The data every draggable board item carries. */
export interface BoardDragItemData extends BoardDropTargetData {
  kind: BoardDragKind
}

/** The dnd-kit id of a board target: kind plus row id, so a column and a card never clash. */
export function toBoardDragId(kind: BoardDropTargetKind, itemId: string): string {
  return `${kind}:${itemId}`
}

function isBoardDropTargetKind(value: unknown): value is BoardDropTargetKind {
  return BOARD_DROP_TARGET_KINDS.some((kind) => kind === value)
}

/** Reads a board drop target from a dnd-kit `data.current`, or null when it is not one. */
export function readBoardDropTargetData(data: unknown): BoardDropTargetData | null {
  if (typeof data !== 'object' || data === null) return null
  const { kind, itemId, label, parentId } = data as Record<string, unknown>
  if (!isBoardDropTargetKind(kind)) return null
  if (typeof itemId !== 'string' || typeof label !== 'string' || typeof parentId !== 'string') {
    return null
  }
  return { kind, itemId, label, parentId }
}

/** Reads a draggable board item from a dnd-kit `data.current`, or null when it is not one. */
export function readBoardDragItemData(data: unknown): BoardDragItemData | null {
  const target = readBoardDropTargetData(data)
  if (target === null) return null
  const { kind } = target
  return kind === 'card-list' ? null : { ...target, kind }
}
