import { cleanup, render, screen } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from './lanes-app'
import { startLanesSession } from './start-lanes-session'
import type { Board, Card, ChecklistItem, Column, Label, LanesDatabase } from './services/database'

const TODAY = '2026-03-10'
const CONTENT_TABLES = ['boards', 'columns', 'cards', 'labels', 'checklistItems'] as const
let databaseName = ''
let startedDatabases: LanesDatabase[] = []

async function startTestSession(): Promise<LanesDatabase> {
  const database = await startLanesSession(databaseName, TODAY)
  startedDatabases.push(database)
  return database
}

async function readSavedRows(database: LanesDatabase) {
  return {
    boards: await database.table<Board>('boards').toArray(),
    columns: await database.table<Column>('columns').toArray(),
    cards: await database.table<Card>('cards').toArray(),
    labels: await database.table<Label>('labels').toArray(),
    checklistItems: await database.table<ChecklistItem>('checklistItems').toArray(),
  }
}

describe('startLanesSession with an empty database', () => {
  beforeEach(() => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
  })

  afterEach(async () => {
    cleanup()
    for (const database of startedDatabases) database.close()
    startedDatabases = []
    await Dexie.delete(databaseName)
  })

  it('test_AC_1_first_start_saves_exactly_one_board_named_product_launch', async () => {
    const { boards } = await readSavedRows(await startTestSession())

    expect(boards.map((board) => board.name)).toEqual(['Product launch'])
  })

  it('test_AC_1_first_start_shows_product_launch_as_the_open_board', async () => {
    render(<LanesApp database={await startTestSession()} />)

    expect(await screen.findByRole('heading', { level: 2, name: 'Product launch' })).toBeVisible()
    expect(screen.getByRole('combobox', { name: 'Board' })).toHaveDisplayValue('Product launch')
  })

  it('test_AC_1_sample_board_has_3_columns_3_labels_and_a_checklist_item', async () => {
    const rows = await readSavedRows(await startTestSession())
    const boardId = rows.boards[0]?.id
    const sampleCardIds = rows.cards.filter((card) => card.boardId === boardId).map((c) => c.id)

    expect(rows.columns.filter((column) => column.boardId === boardId).length).toBeGreaterThan(2)
    expect(rows.labels.filter((label) => label.boardId === boardId).length).toBeGreaterThan(2)
    expect(rows.checklistItems.some((item) => sampleCardIds.includes(item.cardId))).toBe(true)
  })

  it('test_AC_1_sample_board_has_a_card_due_yesterday_outside_the_last_column', async () => {
    const { columns, cards } = await readSavedRows(await startTestSession())
    const lastColumnPosition = Math.max(...columns.map((column) => column.position))
    const lastColumn = columns.find((column) => column.position === lastColumnPosition)

    const overdueCards = cards.filter(
      (card) => card.dueDate === '2026-03-09' && card.columnId !== lastColumn?.id,
    )
    expect(overdueCards.length).toBeGreaterThan(0)
  })

  it('test_AC_1_sample_board_has_a_column_holding_more_cards_than_its_limit', async () => {
    const { columns, cards } = await readSavedRows(await startTestSession())
    const countCardsIn = (columnId: string) =>
      cards.filter((card) => card.columnId === columnId).length

    const overLimitColumns = columns.filter(
      (column) => column.cardLimit !== null && countCardsIn(column.id) > column.cardLimit,
    )
    expect(overLimitColumns.length).toBeGreaterThan(0)
  })

  it('test_AC_1_sample_rows_keep_the_board_invariants', async () => {
    const { boards, columns, cards, labels } = await readSavedRows(await startTestSession())
    const labelBoardIds = new Map(labels.map((label) => [label.id, label.boardId]))
    const columnBoardIds = new Map(columns.map((column) => [column.id, column.boardId]))
    expect(columns.length).toBeGreaterThan(0)
    expect(cards.length).toBeGreaterThan(0)

    const sortedPositions = (rows: { position: number }[]) =>
      rows.map((row) => row.position).sort((left, right) => left - right)
    const countingFromZero = (rows: unknown[]) => rows.map((_row, index) => index)

    expect(boards[0]?.position).toBe(0)
    expect(sortedPositions(columns)).toEqual(countingFromZero(columns))
    for (const column of columns) {
      const cardsInColumn = cards.filter((card) => card.columnId === column.id)
      expect(sortedPositions(cardsInColumn)).toEqual(countingFromZero(cardsInColumn))
    }
    for (const card of cards) {
      expect(columnBoardIds.get(card.columnId)).toBe(card.boardId)
      for (const labelId of card.labelIds) expect(labelBoardIds.get(labelId)).toBe(card.boardId)
    }
  })

  it('test_AC_1_second_start_keeps_exactly_one_board_and_its_rows', async () => {
    const firstDatabase = await startTestSession()
    const rowsAfterFirstStart = await readSavedRows(firstDatabase)
    firstDatabase.close()

    const secondDatabase = await startTestSession()

    expect(await readSavedRows(secondDatabase)).toEqual(rowsAfterFirstStart)
    render(<LanesApp database={secondDatabase} />)
    expect(await screen.findByRole('heading', { level: 2, name: 'Product launch' })).toBeVisible()
  })

  it('test_AC_6_start_after_every_board_is_gone_does_not_seed_again', async () => {
    const firstDatabase = await startTestSession()
    for (const tableName of CONTENT_TABLES) await firstDatabase.table(tableName).clear()
    firstDatabase.close()

    const secondDatabase = await startTestSession()

    for (const tableName of CONTENT_TABLES) {
      expect(await secondDatabase.table(tableName).count()).toBe(0)
    }
  })
})
