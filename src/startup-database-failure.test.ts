// F4 AC-3: when the database cannot be opened, startup fails loudly instead of running.
// The child server uses its own temp DATABASE_URL and a free port: it never touches the dev app.
import { spawn, type ChildProcess } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { openDatabaseConnection } from './services/database/index.js'

const REPO_ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const EXIT_DEADLINE_MS = 5_000
const STACK_TRACE_LINE = /^\s+at /m
const tempFolders: string[] = []
const spawnedServers: ChildProcess[] = []

interface ServerRunResult {
  exitCode: number | null
  killedAfterDeadline: boolean
  stdout: string
  stderr: string
}

/** Path whose parent is a regular file, so it cannot be opened (not even as root). */
function makeUnopenableDatabaseUrl(): string {
  const folder = mkdtempSync(join(tmpdir(), 'todo-app-startup-'))
  tempFolders.push(folder)
  const notAFolder = join(folder, 'not-a-folder')
  writeFileSync(notAFolder, 'regular file')
  return join(notAFolder, 'todo.db')
}

/** Asks the OS for a free port, then releases it for the child server. */
function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer()
    probe.once('error', reject)
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address()
      const port = typeof address === 'object' && address ? address.port : 0
      probe.close(() => (port ? resolve(port) : reject(new Error('No free port found'))))
    })
  })
}

/** The message of the error underneath the named one, as the implementation reports it. */
function readOpenFailureCauseMessage(databaseUrl: string): string {
  try {
    openDatabaseConnection(databaseUrl).close()
  } catch (error) {
    const cause = (error as Error).cause
    if (cause instanceof Error) return cause.message
  }
  throw new Error('openDatabaseConnection did not throw an error with a cause')
}

function killServerGroup(child: ChildProcess): void {
  if (child.pid === undefined) return
  // tsx runs the server in a grandchild node process: kill the whole process group.
  try {
    process.kill(-child.pid, 'SIGKILL')
  } catch {
    // The group is already gone.
  }
}

async function runServerUntilExit(databaseUrl: string): Promise<ServerRunResult> {
  const appPort = String(await findFreePort())
  const child = spawn(join(REPO_ROOT, 'node_modules/.bin/tsx'), ['src/index.ts'], {
    cwd: REPO_ROOT,
    detached: true,
    env: { ...process.env, APP_ENV: 'test', APP_PORT: appPort, DATABASE_URL: databaseUrl },
  })
  spawnedServers.push(child)
  const result: ServerRunResult = {
    exitCode: null,
    killedAfterDeadline: false,
    stdout: '',
    stderr: '',
  }
  child.stdout.on('data', (chunk: Buffer) => (result.stdout += chunk.toString()))
  child.stderr.on('data', (chunk: Buffer) => (result.stderr += chunk.toString()))
  return new Promise((resolve, reject) => {
    const deadline = setTimeout(() => {
      result.killedAfterDeadline = true
      killServerGroup(child)
    }, EXIT_DEADLINE_MS)
    child.on('error', (error) => {
      clearTimeout(deadline)
      reject(error)
    })
    child.on('close', (exitCode) => {
      clearTimeout(deadline)
      resolve({ ...result, exitCode })
    })
  })
}

afterEach(() => {
  try {
    for (const child of spawnedServers.splice(0)) killServerGroup(child)
  } finally {
    for (const folder of tempFolders.splice(0)) rmSync(folder, { recursive: true, force: true })
  }
})

describe('server startup with a database that cannot be opened', () => {
  it('test_AC_3_exits_non_zero_within_5s_naming_the_database_path', async () => {
    const databaseUrl = makeUnopenableDatabaseUrl()

    const run = await runServerUntilExit(databaseUrl)

    expect(run.killedAfterDeadline, `still running after 5 s; stdout: ${run.stdout}`).toBe(false)
    expect(run.exitCode).not.toBe(0)
    expect(run.exitCode).not.toBeNull()
    expect(run.stderr).toContain(`Cannot open database at ${databaseUrl}`)
    expect(run.stdout).not.toContain('listening')
  }, 15_000)

  it('test_AC_3_logs_message_and_cause_without_a_stack_trace', async () => {
    const databaseUrl = makeUnopenableDatabaseUrl()
    const causeMessage = readOpenFailureCauseMessage(databaseUrl)

    const run = await runServerUntilExit(databaseUrl)

    expect(run.stderr).toContain(`Cannot open database at ${databaseUrl}`)
    expect(run.stderr).toContain(causeMessage)
    expect(run.stderr).not.toMatch(STACK_TRACE_LINE)
  }, 15_000)
})
