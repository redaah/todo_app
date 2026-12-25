import { Dexie, type Table } from 'dexie'
import type { Board, Card, ChecklistItem, Column, Label, LanesSetting } from './lanes-rows'

export const LANES_DATABASE_NAME = 'lanes'

/**
 * The app's IndexedDB database. Version 1 had no tables. Version 2 declares every
 * Lanes table with string ids and the ordering indexes; later features add plain
 * fields only, and a new `this.version(n)` only when they add an index.
 */
export class LanesDatabase extends Dexie {
  declare boards: Table<Board, string>
  declare columns: Table<Column, string>
  declare cards: Table<Card, string>
  declare labels: Table<Label, string>
  declare checklistItems: Table<ChecklistItem, string>
  declare settings: Table<LanesSetting, string>

  constructor(databaseName: string) {
    super(databaseName)
    this.version(1).stores({})
    this.version(2).stores({
      boards: 'id, position',
      columns: 'id, boardId, [boardId+position]',
      cards: 'id, boardId, columnId, [columnId+position]',
      labels: 'id, boardId',
      checklistItems: 'id, cardId, [cardId+position]',
      settings: 'key',
    })
  }
}

export async function openLanesDatabase(
  databaseName: string = LANES_DATABASE_NAME,
): Promise<LanesDatabase> {
  const database = new LanesDatabase(databaseName)
  await database.open()
  return database
}
