import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import type { Plugin } from 'vite'
import { checkPublicFilesForPublishing } from './public-files-rules.ts'

/**
 * Lists every entry under rootFolderPath that is not a directory: hidden files,
 * nested files and symlinks included. Paths are relative, '/'-separated, sorted.
 */
export function listPublicFolderFiles(rootFolderPath: string): string[] {
  return readdirSync(rootFolderPath, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory())
    .map((entry) => relative(rootFolderPath, join(entry.parentPath, entry.name)))
    .map((relativePath) => relativePath.split(sep).join('/'))
    .sort()
}

/** Throws an Error with the check message unless the folder holds exactly CNAME and health.json. */
export function assertPublicFolderPublishable(publicFolderPath: string): void {
  const result = checkPublicFilesForPublishing(listPublicFolderFiles(publicFolderPath))
  if (!result.ok) throw new Error(result.error.message)
}

/** Vite plugin: stops `vite build` at its start when public/ holds anything it should not publish. */
export function guardPublicFilesOnBuild(): Plugin {
  let publicFolderPath = ''
  return {
    name: 'lanes:guard-public-files',
    apply: 'build',
    configResolved(config) {
      publicFolderPath = config.publicDir
    },
    buildStart() {
      try {
        assertPublicFolderPublishable(publicFolderPath)
      } catch (thrown) {
        this.error(thrown as Error)
      }
    },
  }
}
