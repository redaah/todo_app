import type { AllBoardRows, Card, Label } from '../../services/database'
import type { LocalDate } from '../../services/local-dates'
import {
  LANES_EXPORT_FORMAT,
  LANES_EXPORT_VERSION,
  type LanesExportBoard,
  type LanesExportCard,
  type LanesExportFile,
} from './lanes-export-format'

const byPosition = <Row extends { position: number }>(rows: Row[]): Row[] =>
  [...rows].sort((left, right) => left.position - right.position)

const byNameIgnoringCase = (left: Label, right: Label): number =>
  left.name.toLowerCase().localeCompare(right.name.toLowerCase())

function groupBy<Row>(rows: Row[], readKey: (row: Row) => string): Map<string, Row[]> {
  const groups = new Map<string, Row[]>()
  for (const row of rows) {
    const key = readKey(row)
    groups.set(key, [...(groups.get(key) ?? []), row])
  }
  return groups
}

/**
 * The backup file for every saved board, in display order (positions; labels by name, case
 * ignored), and its name `lanes-backup-{today}.json`. Pure. Pre: the rows keep the invariants
 * of lanes-rows.ts; a card naming a label that is missing throws 'Card label not found'.
 */
export function buildLanesBackup(
  rows: AllBoardRows,
  today: LocalDate,
): { fileName: string; file: LanesExportFile } {
  const labelsById = new Map(rows.labels.map((label) => [label.id, label]))
  const labelsByBoard = groupBy(rows.labels, (label) => label.boardId)
  const columnsByBoard = groupBy(rows.columns, (column) => column.boardId)
  const cardsByColumn = groupBy(rows.cards, (card) => card.columnId)
  const itemsByCard = groupBy(rows.checklistItems, (item) => item.cardId)

  function exportCard(card: Card): LanesExportCard {
    return {
      title: card.title,
      description: card.description,
      dueDate: card.dueDate,
      labelNames: card.labelIds.map((labelId) => {
        const label = labelsById.get(labelId)
        if (label === undefined) throw new Error('Card label not found')
        return label.name
      }),
      checklistItems: byPosition(itemsByCard.get(card.id) ?? []).map(({ text, done }) => ({
        text,
        done,
      })),
    }
  }

  const boards: LanesExportBoard[] = byPosition(rows.boards).map((board) => ({
    name: board.name,
    labels: [...(labelsByBoard.get(board.id) ?? [])]
      .sort(byNameIgnoringCase)
      .map(({ name, colour }) => ({ name, colour })),
    columns: byPosition(columnsByBoard.get(board.id) ?? []).map((column) => ({
      name: column.name,
      cardLimit: column.cardLimit,
      cards: byPosition(cardsByColumn.get(column.id) ?? []).map(exportCard),
    })),
  }))

  return {
    fileName: `lanes-backup-${today}.json`,
    file: { format: LANES_EXPORT_FORMAT, version: LANES_EXPORT_VERSION, boards },
  }
}
