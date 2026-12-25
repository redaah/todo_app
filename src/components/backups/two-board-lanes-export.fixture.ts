import type { LanesExportFile } from './lanes-export-format'

// Test setup only (F6): a valid, already normalised Lanes export with two full boards.
// Normalised means what the checker returns and the export builder writes: trimmed values,
// labels sorted by name ignoring case ('design' < 'Docs' < 'Urgent'), card labelNames in the
// card's own order (not sorted). Boards, columns, cards and checklist items are named so that
// sorting by name reverses their order ('Away day' after 'Launch plan'). Re-exporting an import of this file must give it back exactly.
export const TWO_BOARD_LANES_EXPORT: LanesExportFile = {
  format: 'lanes-export',
  version: 1,
  boards: [
    {
      name: 'Launch plan',
      labels: [
        { name: 'design', colour: 'purple' },
        { name: 'Docs', colour: 'yellow' },
        { name: 'Urgent', colour: 'red' },
      ],
      columns: [
        {
          name: 'To do',
          cardLimit: 3,
          cards: [
            {
              title: 'Write press release',
              description: 'Draft by Friday.',
              dueDate: '2026-03-12',
              labelNames: ['Urgent', 'design'],
              checklistItems: [
                { text: 'Draft', done: true },
                { text: 'Check facts', done: false },
              ],
            },
            {
              title: 'Book venue',
              description: '',
              dueDate: null,
              labelNames: [],
              checklistItems: [],
            },
          ],
        },
        { name: 'Done', cardLimit: null, cards: [] },
      ],
    },
    {
      name: 'Away day',
      labels: [{ name: 'Travel', colour: 'green' }],
      columns: [
        {
          name: 'Ideas',
          cardLimit: null,
          cards: [
            {
              title: 'Pick a venue',
              description: 'Somewhere with a garden.',
              dueDate: '2026-03-20',
              labelNames: ['Travel'],
              checklistItems: [{ text: 'Shortlist three', done: true }],
            },
          ],
        },
        { name: 'Booked', cardLimit: 2, cards: [] },
      ],
    },
  ],
}

/** Row counts of TWO_BOARD_LANES_EXPORT once written to the database. */
export const TWO_BOARD_ROW_COUNTS = {
  boards: 2,
  columns: 4,
  cards: 3,
  labels: 4,
  checklistItems: 3,
}

/**
 * A deep copy of `base` (TWO_BOARD_LANES_EXPORT by default) with one value changed. `path` is
 * dot separated ('boards.1.columns.0.cards.0.title'); `undefined` removes the key.
 */
export function withFileChange(
  path: string,
  value: unknown,
  base: unknown = TWO_BOARD_LANES_EXPORT,
): unknown {
  const copy: unknown = structuredClone(base)
  const keys = path.split('.')
  const lastKey = keys.pop()
  if (lastKey === undefined) throw new Error('withFileChange needs a path')
  let parent = copy as Record<string, unknown>
  for (const key of keys) parent = parent[key] as Record<string, unknown>
  if (value === undefined) Reflect.deleteProperty(parent, lastKey)
  else parent[lastKey] = value
  return copy
}

/** The file as text, the way a user's .json file holds it. */
export function toLanesExportText(file: unknown = TWO_BOARD_LANES_EXPORT): string {
  return JSON.stringify(file, null, 2)
}
