import { describe, expect, it } from 'vitest'
import { buildRowsFromLanesExport } from './lanes-export-to-rows'
import { TWO_BOARD_LANES_EXPORT } from './two-board-lanes-export.fixture'

// A checked file becomes one BoardContentRows per board: fresh ids from createId, positions
// 0..n-1 per parent in file order, and card label names turned into that board's label ids.
function present<Row>(row: Row | undefined): Row {
  if (row === undefined) throw new Error('Expected row is missing')
  return row
}
const byPosition = <Row extends { position: number }>(rows: Row[]) =>
  [...rows].sort((left, right) => left.position - right.position)

function buildWithCountingIds() {
  let next = 0
  return buildRowsFromLanesExport(TWO_BOARD_LANES_EXPORT, () => `id-${(next += 1)}`)
}

describe('buildRowsFromLanesExport', () => {
  it('test_AC_2_boards_keep_file_order_as_positions_with_fresh_ids', () => {
    const contents = buildWithCountingIds()
    const boards = contents.map((content) => content.board)

    expect(boards.map(({ name, position }) => ({ name, position }))).toEqual([
      { name: 'Launch plan', position: 0 },
      { name: 'Away day', position: 1 },
    ])
    const allIds = contents.flatMap((content) => [
      content.board.id,
      ...content.columns.map((row) => row.id),
      ...content.labels.map((row) => row.id),
      ...content.cards.map((row) => row.id),
      ...content.checklistItems.map((row) => row.id),
    ])
    expect(allIds).toHaveLength(16)
    expect(new Set(allIds).size).toBe(16)
    expect(allIds.every((id) => /^id-\d+$/.test(id))).toBe(true)
  })

  it('test_AC_2_columns_cards_and_items_get_positions_per_parent', () => {
    const [launch] = buildWithCountingIds()
    const todo = present(launch.columns.find((column) => column.name === 'To do'))
    const press = present(launch.cards.find((card) => card.title === 'Write press release'))

    expect(
      byPosition(launch.columns).map(({ name, position, cardLimit }) => [
        name,
        position,
        cardLimit,
      ]),
    ).toEqual([
      ['To do', 0, 3],
      ['Done', 1, null],
    ])
    expect(
      byPosition(launch.cards).map(({ title, position, columnId, boardId }) => [
        title,
        position,
        columnId,
        boardId,
      ]),
    ).toEqual([
      ['Write press release', 0, todo.id, launch.board.id],
      ['Book venue', 1, todo.id, launch.board.id],
    ])
    expect(
      byPosition(launch.checklistItems).map(({ text, done, position, cardId }) => [
        text,
        done,
        position,
        cardId,
      ]),
    ).toEqual([
      ['Draft', true, 0, press.id],
      ['Check facts', false, 1, press.id],
    ])
  })

  it('test_AC_2_card_label_names_become_label_ids_of_the_same_board_in_order', () => {
    const [launch, offsite] = buildWithCountingIds()
    const labelIdNamed = (name: string, labels: { id: string; name: string }[]) =>
      labels.find((label) => label.name === name)?.id
    const press = present(launch.cards.find((card) => card.title === 'Write press release'))
    const venue = offsite.cards[0]

    expect(press.labelIds).toEqual([
      labelIdNamed('Urgent', launch.labels),
      labelIdNamed('design', launch.labels),
    ])
    expect(press).toMatchObject({ description: 'Draft by Friday.', dueDate: '2026-03-12' })
    expect(venue.labelIds).toEqual([labelIdNamed('Travel', offsite.labels)])
    expect(launch.labels.every((label) => label.boardId === launch.board.id)).toBe(true)
  })
})
