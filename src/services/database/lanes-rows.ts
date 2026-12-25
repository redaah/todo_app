import type { LocalDate } from '../local-dates'

/**
 * Row shapes stored in the Lanes database. Invariants every writer keeps:
 * - positions run 0..n-1 per parent (boards overall, columns per board, cards per column,
 *   checklist items per card);
 * - `card.boardId` equals its column's `boardId`; `card.labelIds` name labels of the same board;
 * - `cardLimit` is null (no limit) or a whole number 1–99;
 * - labels are shown sorted by name, ignoring case;
 * - the `sampleBoardSeeded` setting is never deleted; `openBoardId` is deleted when the last
 *   board goes.
 */
export const LABEL_COLOURS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'] as const
export type LabelColour = (typeof LABEL_COLOURS)[number]

export interface Board {
  id: string
  name: string
  position: number
}

export interface Column {
  id: string
  boardId: string
  name: string
  cardLimit: number | null
  position: number
}

export interface Card {
  id: string
  boardId: string
  columnId: string
  title: string
  description: string
  dueDate: LocalDate | null
  labelIds: string[]
  position: number
}

export interface Label {
  id: string
  boardId: string
  name: string
  colour: LabelColour
}

export interface ChecklistItem {
  id: string
  cardId: string
  text: string
  done: boolean
  position: number
}

export type LanesSetting =
  { key: 'sampleBoardSeeded'; value: true } | { key: 'openBoardId'; value: string }

/** One board with every row that belongs to it: the unit that is seeded, deleted or replaced. */
export interface BoardContentRows {
  board: Board
  columns: Column[]
  labels: Label[]
  cards: Card[]
  checklistItems: ChecklistItem[]
}
