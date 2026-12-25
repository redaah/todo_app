// Test helper (owned by the tests, not exported from index.ts): runs the real Vite build
// into a fresh temp folder outside the repo, so the live Docker mount and dist/ stay untouched.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT_PATH = fileURLToPath(new URL('..', import.meta.url))
const VITE_CLI_PATH = join(REPO_ROOT_PATH, 'node_modules', 'vite', 'bin', 'vite.js')
const BUILD_TIMEOUT_MS = 110_000

/** Post: returns the absolute path of a temp folder holding the built site. Throws with
 *  Vite's stderr when the build fails, after removing the temp folder. */
export function buildSiteIntoTempFolder(): string {
  const outputFolderPath = mkdtempSync(join(tmpdir(), 'lanes-built-site-'))
  try {
    execFileSync(
      process.execPath,
      [
        VITE_CLI_PATH,
        'build',
        '--outDir',
        outputFolderPath,
        '--emptyOutDir',
        '--logLevel',
        'error',
      ],
      {
        cwd: REPO_ROOT_PATH,
        env: { ...process.env, NODE_ENV: 'production' },
        timeout: BUILD_TIMEOUT_MS,
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    )
  } catch (buildError) {
    removeBuiltSite(outputFolderPath)
    const stderr = (buildError as { stderr?: Buffer }).stderr?.toString() ?? ''
    throw new Error(`vite build failed: ${stderr || String(buildError)}`, { cause: buildError })
  }
  return outputFolderPath
}

export function removeBuiltSite(builtSitePath: string): void {
  rmSync(builtSitePath, { recursive: true, force: true })
}
