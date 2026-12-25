import type { BoardContentRows, Card, ChecklistItem, Column, Label } from '../../services/database'
import type { LanesExportBoard, LanesExportFile } from './lanes-export-format'

function buildBoardRows(
  exportBoard: LanesExportBoard,
  boardPosition: number,
  createId: () => string,
): BoardContentRows {
  const boardId = createId()
  const labels: Label[] = exportBoard.labels.map(({ name, colour }) => ({
    id: createId(),
    boardId,
    name,
    colour,
  }))
  const labelIdsByName = new Map(labels.map((label) => [label.name, label.id]))
  const columns: Column[] = []
  const cards: Card[] = []
  const checklistItems: ChecklistItem[] = []

  exportBoard.columns.forEach((exportColumn, columnPosition) => {
    const columnId = createId()
    columns.push({
      id: columnId,
      boardId,
      name: exportColumn.name,
      cardLimit: exportColumn.cardLimit,
      position: columnPosition,
    })
    exportColumn.cards.forEach((exportCard, cardPosition) => {
      const cardId = createId()
      cards.push({
        id: cardId,
        boardId,
        columnId,
        title: exportCard.title,
        description: exportCard.description,
        dueDate: exportCard.dueDate,
        labelIds: exportCard.labelNames.map((name) => {
          const labelId = labelIdsByName.get(name)
          if (labelId === undefined) throw new Error('Card label not found')
          return labelId
        }),
        position: cardPosition,
      })
      exportCard.checklistItems.forEach(({ text, done }, itemPosition) => {
        checklistItems.push({ id: createId(), cardId, text, done, position: itemPosition })
      })
    })
  })

  return {
    board: { id: boardId, name: exportBoard.name, position: boardPosition },
    columns,
    labels,
    cards,
    checklistItems,
  }
}

/**
 * One BoardContentRows per board of a checked file. Pure. Pre: `file` came from
 * parseLanesExport. Post: fresh ids from `createId`; positions 0..n-1 per parent in file
 * order; card label names resolved to label ids of the same board.
 */
export function buildRowsFromLanesExport(
  file: LanesExportFile,
  createId: () => string,
): BoardContentRows[] {
  return file.boards.map((exportBoard, position) => buildBoardRows(exportBoard, position, createId))
}
