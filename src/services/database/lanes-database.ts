import { Dexie } from 'dexie'

export const LANES_DATABASE_NAME = 'lanes'

/**
 * The app's IndexedDB database. Version 1 has no tables yet: each feature that
 * stores data adds its tables in a new `this.version(n).stores({...})` call.
 */
export class LanesDatabase extends Dexie {
  constructor(databaseName: string) {
    super(databaseName)
    this.version(1).stores({})
  }
}

export async function openLanesDatabase(
  databaseName: string = LANES_DATABASE_NAME,
): Promise<LanesDatabase> {
  const database = new LanesDatabase(databaseName)
  await database.open()
  return database
}
