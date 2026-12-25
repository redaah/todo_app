import { buildSampleBoardRows } from './components/boards'
import {
  createRowId,
  openLanesDatabase,
  seedSampleBoardOnce,
  type LanesDatabase,
} from './services/database'
import type { LocalDate } from './services/local-dates'

/**
 * Opens the database and, on the very first start in this browser, saves the sample
 * 'Product launch' board with due dates counted from `today`. Runs before React mounts,
 * so StrictMode's double effects can never seed twice.
 */
export async function startLanesSession(
  databaseName: string,
  today: LocalDate,
): Promise<LanesDatabase> {
  const database = await openLanesDatabase(databaseName)
  await seedSampleBoardOnce(database, buildSampleBoardRows(today, createRowId))
  return database
}
