import type { BoardContentRows, Card, ChecklistItem, Column, Label } from '../../services/database'
import { addDaysToLocalDate, type LocalDate } from '../../services/local-dates'
import {
  SAMPLE_BOARD_NAME,
  SAMPLE_COLUMNS,
  SAMPLE_LABELS,
  type SampleCard,
} from './sample-board-content'

function findLabelIds(labels: Label[], labelNames: string[]): string[] {
  return labelNames.map((labelName) => {
    const label = labels.find((candidate) => candidate.name === labelName)
    if (label === undefined) throw new Error(`Sample label missing: ${labelName}`)
    return label.id
  })
}

function buildSampleCard(
  sampleCard: SampleCard,
  column: Column,
  position: number,
  context: { today: LocalDate; labels: Label[]; createId: () => string },
): Card {
  const { dueInDays } = sampleCard
  return {
    id: context.createId(),
    boardId: column.boardId,
    columnId: column.id,
    title: sampleCard.title,
    description: sampleCard.description ?? '',
    dueDate: dueInDays === null ? null : addDaysToLocalDate(context.today, dueInDays),
    labelIds: findLabelIds(context.labels, sampleCard.labelNames),
    position,
  }
}

/** Pure: the sample 'Product launch' board's rows, with due dates counted from `today`. */
export function buildSampleBoardRows(today: LocalDate, createId: () => string): BoardContentRows {
  const board = { id: createId(), name: SAMPLE_BOARD_NAME, position: 0 }
  const labels: Label[] = SAMPLE_LABELS.map((sampleLabel) => ({
    id: createId(),
    boardId: board.id,
    ...sampleLabel,
  }))
  const columns: Column[] = []
  const cards: Card[] = []
  const checklistItems: ChecklistItem[] = []

  SAMPLE_COLUMNS.forEach((sampleColumn, columnPosition) => {
    const column: Column = {
      id: createId(),
      boardId: board.id,
      name: sampleColumn.name,
      cardLimit: sampleColumn.cardLimit,
      position: columnPosition,
    }
    columns.push(column)
    sampleColumn.cards.forEach((sampleCard, cardPosition) => {
      const card = buildSampleCard(sampleCard, column, cardPosition, { today, labels, createId })
      cards.push(card)
      const checklist = sampleCard.checklist ?? []
      checklist.forEach((item, itemPosition) => {
        checklistItems.push({ id: createId(), cardId: card.id, ...item, position: itemPosition })
      })
    })
  })

  return { board, columns, labels, cards, checklistItems }
}
