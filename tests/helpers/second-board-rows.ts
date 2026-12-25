import type { LanesContentRows } from './lanes-indexeddb'

// A full second board with fixed ids, at position 1 (after the sample board).
// It does not touch settings, so the open board stays as it was.
// Every list is sorted by id, the order readLanesRows returns.
export const SECOND_BOARD_NAME = 'Team offsite'

export const SECOND_BOARD_ROWS: LanesContentRows = {
  boards: [{ id: 'e2e-b2', name: SECOND_BOARD_NAME, position: 1 }],
  columns: [
    { id: 'e2e-b2-column-1', boardId: 'e2e-b2', name: 'Ideas', cardLimit: null, position: 0 },
    { id: 'e2e-b2-column-2', boardId: 'e2e-b2', name: 'Booked', cardLimit: 2, position: 1 },
  ],
  cards: [
    {
      id: 'e2e-b2-card-1',
      boardId: 'e2e-b2',
      columnId: 'e2e-b2-column-1',
      title: 'Pick a venue',
      description: 'Somewhere with a garden.',
      dueDate: '2026-03-20',
      labelIds: ['e2e-b2-label-1'],
      position: 0,
    },
    {
      id: 'e2e-b2-card-2',
      boardId: 'e2e-b2',
      columnId: 'e2e-b2-column-2',
      title: 'Book the train',
      description: '',
      dueDate: null,
      labelIds: [],
      position: 0,
    },
  ],
  labels: [{ id: 'e2e-b2-label-1', boardId: 'e2e-b2', name: 'Travel', colour: 'green' }],
  checklistItems: [
    {
      id: 'e2e-b2-item-1',
      cardId: 'e2e-b2-card-1',
      text: 'Shortlist three',
      done: true,
      position: 0,
    },
    {
      id: 'e2e-b2-item-2',
      cardId: 'e2e-b2-card-1',
      text: 'Ask the team',
      done: false,
      position: 1,
    },
  ],
}
