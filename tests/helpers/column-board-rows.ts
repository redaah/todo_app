import type { LanesContentRows, LanesRow } from './lanes-indexeddb'

// A board 'Columns test' at position 1 (after the sample board) with fixed ids:
// e2e-f2-board, e2e-f2-col-<n>, e2e-f2-card-<n>-<m>, e2e-f2-item-<n>-<m>-<k> (n, m, k from 1).
// It does not touch settings, so the sample board stays open until the test picks this one.
// Every list is sorted by id, the order readLanesRows returns (keep under 10 of each).
export const COLUMN_BOARD_NAME = 'Columns test'
export const COLUMN_BOARD_ID = 'e2e-f2-board'

export interface ColumnSeed {
  name: string
  cardLimit?: number | null
  cardTitles: string[]
  /** Every card of this column gets one checklist item per text. */
  checklistTextsPerCard?: string[]
}

export function toColumnSeedId(columnNumber: number): string {
  return `e2e-f2-col-${columnNumber}`
}

export function buildColumnBoardRows(seed: { columns: ColumnSeed[] }): LanesContentRows {
  const columns: LanesRow[] = []
  const cards: LanesRow[] = []
  const checklistItems: LanesRow[] = []
  seed.columns.forEach((column, columnIndex) => {
    const columnNumber = columnIndex + 1
    const columnId = toColumnSeedId(columnNumber)
    columns.push({
      id: columnId,
      boardId: COLUMN_BOARD_ID,
      name: column.name,
      cardLimit: column.cardLimit ?? null,
      position: columnIndex,
    })
    column.cardTitles.forEach((title, cardIndex) => {
      const cardId = `e2e-f2-card-${columnNumber}-${cardIndex + 1}`
      cards.push({
        id: cardId,
        boardId: COLUMN_BOARD_ID,
        columnId,
        title,
        description: '',
        dueDate: null,
        labelIds: [],
        position: cardIndex,
      })
      ;(column.checklistTextsPerCard ?? []).forEach((text, itemIndex) => {
        checklistItems.push({
          id: `e2e-f2-item-${columnNumber}-${cardIndex + 1}-${itemIndex + 1}`,
          cardId,
          text,
          done: false,
          position: itemIndex,
        })
      })
    })
  })
  return {
    boards: [{ id: COLUMN_BOARD_ID, name: COLUMN_BOARD_NAME, position: 1 }],
    columns,
    cards,
    labels: [],
    checklistItems,
  }
}
