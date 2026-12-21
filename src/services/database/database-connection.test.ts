// F4 AC-3 contract for openDatabaseConnection (roadmap/designs/F4-code-design.md):
// it creates the parent folder itself (except for ':memory:') and turns any failure into
// `Cannot open database at <url>` with the original error as `cause`.
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { openDatabaseConnection } from './index.js'

const tempFolders: string[] = []

function makeTempFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), 'todo-app-connection-'))
  tempFolders.push(folder)
  return folder
}

afterEach(() => {
  for (const folder of tempFolders.splice(0)) rmSync(folder, { recursive: true, force: true })
})

describe('openDatabaseConnection', () => {
  it('test_AC_3_unopenable_path_throws_named_error_with_cause', () => {
    const notAFolder = join(makeTempFolder(), 'not-a-folder')
    writeFileSync(notAFolder, 'regular file')
    const databaseUrl = join(notAFolder, 'todo.db')

    let thrown: unknown
    try {
      openDatabaseConnection(databaseUrl).close()
    } catch (error) {
      thrown = error
    }

    expect(thrown).toBeInstanceOf(Error)
    expect((thrown as Error).message).toBe(`Cannot open database at ${databaseUrl}`)
    expect((thrown as Error).cause).toBeInstanceOf(Error)
  })

  it('test_AC_3_missing_parent_folder_is_created_not_an_error', () => {
    const databaseUrl = join(makeTempFolder(), 'data', 'nested', 'todo.db')

    openDatabaseConnection(databaseUrl).close()

    expect(existsSync(databaseUrl)).toBe(true)
  })

  it('a file that is not a SQLite database fails at open with the named error', () => {
    const databaseUrl = join(makeTempFolder(), 'not-a-database.db')
    writeFileSync(databaseUrl, 'plain text, not SQLite '.repeat(10))

    expect(() => openDatabaseConnection(databaseUrl)).toThrow(
      `Cannot open database at ${databaseUrl}`,
    )
  })
})
