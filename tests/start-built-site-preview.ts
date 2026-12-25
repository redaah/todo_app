// Test helper for built-site-preview.spec.ts: builds the site into a temp folder and serves it
// with `npm run preview` on a free port. Never touches the Docker app, port 5174 or dist/.
import { spawn, type ChildProcess } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import {
  buildSiteIntoTempFolder,
  removeBuiltSite,
} from '../site-publishing/build-site-into-temp-folder'

const REPO_ROOT_PATH = fileURLToPath(new URL('..', import.meta.url))
const PREVIEW_READY_TIMEOUT_MS = 30_000
const STDERR_TAIL_LINES = 20
const START_ATTEMPTS = 2 // one retry: another process may grab the free port first

export interface BuiltSitePreview {
  url: string
  stop: () => void
}

interface RunningPreview {
  process: ChildProcess
  stderrTail: () => string
}

function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer()
    probe.once('error', reject)
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address()
      const port = typeof address === 'object' && address ? address.port : 0
      probe.close(() => resolve(port))
    })
  })
}

function spawnPreview(builtSitePath: string, port: number): RunningPreview {
  const args = ['run', 'preview', '--', '--outDir', builtSitePath, '--host', '127.0.0.1']
  const child = spawn('npm', args, {
    cwd: REPO_ROOT_PATH,
    env: { ...process.env, APP_PORT: String(port) },
    detached: true,
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  let stderrLines: string[] = []
  child.stderr?.on('data', (chunk: Buffer) => {
    stderrLines = [...stderrLines, ...chunk.toString().split('\n')].slice(-STDERR_TAIL_LINES)
  })
  return { process: child, stderrTail: () => stderrLines.join('\n').trim() }
}

function killPreview(preview: RunningPreview): void {
  try {
    if (preview.process.pid !== undefined) process.kill(-preview.process.pid, 'SIGTERM')
  } catch {
    // Already gone.
  }
}

/** Post: true when the preview answers 200; false when it exited early. Throws on timeout. */
async function waitUntilAnswering(url: string, preview: RunningPreview): Promise<boolean> {
  const deadline = Date.now() + PREVIEW_READY_TIMEOUT_MS
  while (Date.now() < deadline) {
    if (preview.process.exitCode !== null) return false
    try {
      if ((await fetch(url)).status === 200) return true
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  const tail = preview.stderrTail()
  throw new Error(
    `preview did not answer 200 at ${url} in ${PREVIEW_READY_TIMEOUT_MS} ms:\n${tail}`,
  )
}

/** Post: the built site answers at `url`; `stop()` kills the preview's process group and
 *  removes the temp folder. Safe to call twice. On any start failure nothing is left behind. */
export async function startBuiltSitePreview(): Promise<BuiltSitePreview> {
  const builtSitePath = buildSiteIntoTempFolder()
  let preview: RunningPreview | undefined
  let stopped = false
  const stop = (): void => {
    if (stopped) return
    stopped = true
    process.off('exit', stop)
    process.off('SIGINT', stop)
    if (preview) killPreview(preview)
    removeBuiltSite(builtSitePath)
  }
  process.once('exit', stop)
  process.once('SIGINT', stop)
  try {
    for (let attempt = 1; ; attempt += 1) {
      const port = await findFreePort()
      const url = `http://127.0.0.1:${port}/`
      preview = spawnPreview(builtSitePath, port)
      if (await waitUntilAnswering(url, preview)) return { url, stop }
      if (attempt >= START_ATTEMPTS) {
        const code = preview.process.exitCode
        throw new Error(`npm run preview exited early with code ${code}:\n${preview.stderrTail()}`)
      }
    }
  } catch (startError) {
    stop()
    throw startError
  }
}
