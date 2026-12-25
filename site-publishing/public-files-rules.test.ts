// @vitest-environment node
import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { PUBLISHED_PUBLIC_FILES, checkPublicFilesForPublishing } from './public-files-rules'

const PUBLIC_FOLDER_PATH = fileURLToPath(new URL('../public', import.meta.url))

// Walks public/ on its own (not with the lister under test): every non-directory entry.
function listEveryNonDirectoryUnderPublic(): string[] {
  return readdirSync(PUBLIC_FOLDER_PATH, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory())
    .map((entry) => relative(PUBLIC_FOLDER_PATH, join(entry.parentPath, entry.name)))
    .map((relativePath) => relativePath.split(sep).join('/'))
    .sort()
}

function expectFailure(paths: readonly string[]) {
  const result = checkPublicFilesForPublishing(paths)
  if (result.ok) throw new Error(`expected ${JSON.stringify(paths)} to fail the check`)
  return result.error
}

describe('checkPublicFilesForPublishing', () => {
  it('test_AC_1_allows_only_CNAME_and_health_json', () => {
    expect([...PUBLISHED_PUBLIC_FILES].sort()).toEqual(['CNAME', 'health.json'])
    expect(checkPublicFilesForPublishing(['CNAME', 'health.json'])).toEqual({ ok: true })
    expect(checkPublicFilesForPublishing(['health.json', 'CNAME', 'CNAME'])).toEqual({ ok: true })
  })

  it('test_AC_1_rejects_Claude_md_naming_it', () => {
    const error = expectFailure(['CNAME', 'health.json', 'Claude.md'])
    expect(error.errorCode).toBe('PUBLIC_FILES_NOT_PUBLISHABLE')
    expect(error.message).toBe(
      'public/ holds files that must not be published: Claude.md. Keep only CNAME and health.json there.',
    )
    expect(error.context).toEqual({ unexpectedPaths: ['Claude.md'], missingPaths: [] })
  })

  it('test_AC_1_rejects_missing_health_json_naming_it', () => {
    const error = expectFailure(['CNAME'])
    expect(error.errorCode).toBe('PUBLIC_FILES_NOT_PUBLISHABLE')
    expect(error.message).toBe('public/ is missing required files: health.json.')
    expect(error.context).toEqual({ unexpectedPaths: [], missingPaths: ['health.json'] })
  })

  it('test_AC_1_reports_unexpected_and_missing_in_one_message', () => {
    const error = expectFailure(['Claude.md', 'CNAME', 'README.md'])
    expect(error.message).toBe(
      'public/ holds files that must not be published: Claude.md, README.md. Keep only CNAME and health.json there. public/ is missing required files: health.json.',
    )
    expect(error.context).toEqual({
      unexpectedPaths: ['Claude.md', 'README.md'],
      missingPaths: ['health.json'],
    })
  })

  it('test_AC_1_reports_a_duplicated_unexpected_path_once', () => {
    const error = expectFailure(['CNAME', 'health.json', 'x.md', 'x.md'])
    expect(error.context).toEqual({ unexpectedPaths: ['x.md'], missingPaths: [] })
  })

  it.each(['cname', 'claude.md', 'Health.json', 'nested/x.txt', '.DS_Store'])(
    'test_AC_1_rejects_unexpected_path_%s',
    (unexpectedPath) => {
      const error = expectFailure(['CNAME', 'health.json', unexpectedPath])
      expect(error.context.unexpectedPaths).toEqual([unexpectedPath])
      expect(error.message).toContain(unexpectedPath)
    },
  )

  it('test_AC_1_rejects_an_empty_list_naming_both_missing_files', () => {
    const error = expectFailure([])
    expect(error.context).toEqual({ unexpectedPaths: [], missingPaths: ['CNAME', 'health.json'] })
    expect(error.message).toBe('public/ is missing required files: CNAME, health.json.')
  })

  it('test_AC_1_public_folder_on_disk_holds_exactly_CNAME_and_health_json', () => {
    const filesOnDisk = listEveryNonDirectoryUnderPublic()
    expect(filesOnDisk).toEqual(['CNAME', 'health.json'])
    expect(checkPublicFilesForPublishing(filesOnDisk)).toEqual({ ok: true })
  })
})
