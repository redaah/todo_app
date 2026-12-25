import { describe, expect, it } from 'vitest'
import type { Card } from '../../services/database'
import {
  findCardPlace,
  groupCardIdsByColumn,
  moveCardIdToPlace,
  type CardIdsByColumn,
} from './card-order-preview'

// Pure helpers behind the drag preview: card ids per column, in position order.
function card(id: string, columnId: string, position: number): Card {
  return {
    id,
    boardId: 'board-1',
    columnId,
    title: id,
    description: '',
    dueDate: null,
    labelIds: [],
    position,
  }
}

// Stored out of position order on purpose.
const CARDS = [card('a2', 'A', 2), card('b0', 'B', 0), card('a0', 'A', 0), card('a1', 'A', 1)]

function idsIn(order: CardIdsByColumn, columnId: string) {
  return [...(order.get(columnId) ?? [])]
}

describe('card order preview', () => {
  it('test_AC_3_groups_card_ids_per_column_in_position_order', () => {
    const order = groupCardIdsByColumn(CARDS)

    expect(idsIn(order, 'A')).toEqual(['a0', 'a1', 'a2'])
    expect(idsIn(order, 'B')).toEqual(['b0'])
    expect(idsIn(groupCardIdsByColumn([]), 'A')).toEqual([])
  })

  it('test_AC_3_finds_a_card_place_and_null_for_an_unknown_card', () => {
    const order = groupCardIdsByColumn(CARDS)

    expect(findCardPlace(order, 'a1')).toEqual({ columnId: 'A', index: 1 })
    expect(findCardPlace(order, 'b0')).toEqual({ columnId: 'B', index: 0 })
    expect(findCardPlace(order, 'nope')).toBeNull()
  })

  it('test_AC_3_moves_a_card_id_between_two_cards_of_another_column', () => {
    const moved = moveCardIdToPlace(groupCardIdsByColumn(CARDS), 'a0', { columnId: 'B', index: 0 })

    expect(idsIn(moved, 'A')).toEqual(['a1', 'a2'])
    expect(idsIn(moved, 'B')).toEqual(['a0', 'b0'])
  })

  it('test_AC_3_moves_the_last_card_of_a_column_into_a_column_with_no_cards', () => {
    const moved = moveCardIdToPlace(groupCardIdsByColumn(CARDS), 'b0', { columnId: 'C', index: 0 })

    expect(idsIn(moved, 'C')).toEqual(['b0'])
    expect(idsIn(moved, 'B')).toEqual([])
    expect(idsIn(moved, 'A')).toEqual(['a0', 'a1', 'a2'])
  })

  it('test_AC_4_moves_a_card_id_within_its_column_both_ways', () => {
    const order = groupCardIdsByColumn(CARDS)

    expect(idsIn(moveCardIdToPlace(order, 'a0', { columnId: 'A', index: 1 }), 'A')).toEqual([
      'a1',
      'a0',
      'a2',
    ])
    expect(idsIn(moveCardIdToPlace(order, 'a2', { columnId: 'A', index: 0 }), 'A')).toEqual([
      'a2',
      'a0',
      'a1',
    ])
  })

  it('test_AC_3_never_changes_the_order_it_is_given', () => {
    const order = groupCardIdsByColumn(CARDS)

    moveCardIdToPlace(order, 'a0', { columnId: 'B', index: 1 })

    expect(idsIn(order, 'A')).toEqual(['a0', 'a1', 'a2'])
    expect(idsIn(order, 'B')).toEqual(['b0'])
  })
})
