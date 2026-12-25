// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  assertPublicFolderPublishable,
  guardPublicFilesOnBuild,
  listPublicFolderFiles,
} from './public-files-build-guard'

const CLAUDE_MD_MESSAGE =
  'public/ holds files that must not be published: Claude.md. Keep only CNAME and health.json there.'
const fixtureFolderPaths: string[] = []

function createFixtureFolder(relativeFilePaths: string[]): string {
  const folderPath = mkdtempSync(join(tmpdir(), 'lanes-public-fixture-'))
  fixtureFolderPaths.push(folderPath)
  for (const relativeFilePath of relativeFilePaths) {
    mkdirSync(join(folderPath, relativeFilePath, '..'), { recursive: true })
    writeFileSync(join(folderPath, relativeFilePath), 'x')
  }
  return folderPath
}

// Vite hooks may be a plain function or { handler }.
function hookHandler(hook: Plugin['buildStart'] | Plugin['configResolved']) {
  const handler = typeof hook === 'function' ? hook : hook?.handler
  if (!handler) throw new Error('hook is missing')
  return handler as (this: unknown, argument: unknown) => unknown
}

// Like Vite's real this.error, the spy throws, so the build stops at that call.
async function runGuardHooks(publicDir: string) {
  const plugin = guardPublicFilesOnBuild()
  const errorSpy = vi.fn<(reported: unknown) => never>(() => {
    throw new Error('stopped')
  })
  await hookHandler(plugin.configResolved).call({}, { publicDir } as ResolvedConfig)
  let buildStartError: unknown = null
  try {
    await hookHandler(plugin.buildStart).call({ error: errorSpy }, {})
  } catch (thrown) {
    buildStartError = thrown
  }
  return { errorSpy, buildStartError }
}

function readThrownMessage(action: () => void): string {
  try {
    action()
  } catch (thrown) {
    return (thrown as Error).message
  }
  throw new Error('expected the action to throw')
}

afterEach(() => {
  for (const folderPath of fixtureFolderPaths.splice(0))
    rmSync(folderPath, { recursive: true, force: true })
})

describe('listPublicFolderFiles', () => {
  it('test_AC_1_lists_hidden_nested_and_symlinked_files_sorted_without_folders', () => {
    const folderPath = createFixtureFolder(['a.txt', '.hidden', 'sub/b.md'])
    mkdirSync(join(folderPath, 'empty'))
    symlinkSync(join(folderPath, 'a.txt'), join(folderPath, 'link'))

    expect(listPublicFolderFiles(folderPath)).toEqual(['.hidden', 'a.txt', 'link', 'sub/b.md'])
  })
})

describe('assertPublicFolderPublishable', () => {
  it('test_AC_1_throws_naming_Claude_md_when_public_holds_a_note', () => {
    const folderPath = createFixtureFolder(['CNAME', 'health.json', 'Claude.md'])
    expect(readThrownMessage(() => assertPublicFolderPublishable(folderPath))).toBe(
      CLAUDE_MD_MESSAGE,
    )
  })

  it('test_AC_1_passes_when_public_holds_exactly_CNAME_and_health_json', () => {
    const folderPath = createFixtureFolder(['CNAME', 'health.json'])
    expect(() => assertPublicFolderPublishable(folderPath)).not.toThrow()
  })
})

describe('guardPublicFilesOnBuild', () => {
  it('test_AC_2_is_a_build_only_plugin_named_lanes_guard_public_files', () => {
    const plugin = guardPublicFilesOnBuild()
    expect(plugin.name).toBe('lanes:guard-public-files')
    expect(plugin.apply).toBe('build')
  })

  it('test_AC_2_stops_the_build_with_the_check_message_on_a_bad_public_folder', async () => {
    const badFolderPath = createFixtureFolder(['CNAME', 'health.json', 'Claude.md'])
    const { errorSpy, buildStartError } = await runGuardHooks(badFolderPath)
    expect((buildStartError as Error | null)?.message).toBe('stopped')
    expect(errorSpy).toHaveBeenCalledTimes(1)
    const reported: unknown = errorSpy.mock.calls[0]?.[0]
    const reportedMessage = typeof reported === 'string' ? reported : (reported as Error).message
    expect(reportedMessage).toBe(CLAUDE_MD_MESSAGE)
  })

  it('test_AC_2_lets_the_build_run_on_a_good_public_folder', async () => {
    const { errorSpy, buildStartError } = await runGuardHooks(
      createFixtureFolder(['CNAME', 'health.json']),
    )
    expect(buildStartError).toBeNull()
    expect(errorSpy).not.toHaveBeenCalled()
  })
})
