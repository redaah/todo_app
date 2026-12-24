// The app's server, running in the visitor's browser as a service worker (a script the browser
// runs between this site's pages and the network). It answers the app's own addresses with the
// same Hono app that `src/index.ts` serves, on SQLite compiled for browsers.
// Built into docs/sw.js by `npm run build:browser`.
import type { Hono } from 'hono'
import initSqlJs from 'sql.js'
import { createApp } from '../app.js'
import { loadSavedDatabaseFile, saveDatabaseFile } from './browser-database-storage.js'
import { wrapBrowserSqliteDatabase } from './browser-sqlite-database.js'

interface WorkerEvent {
  waitUntil(promise: Promise<unknown>): void
}
interface WorkerFetchEvent extends WorkerEvent {
  request: Request
  respondWith(response: Promise<Response>): void
}
interface WorkerScope {
  location: Location
  skipWaiting(): Promise<void>
  clients: { claim(): Promise<void> }
  addEventListener(type: 'install' | 'activate', listener: (event: WorkerEvent) => void): void
  addEventListener(type: 'fetch', listener: (event: WorkerFetchEvent) => void): void
}

const worker = self as unknown as WorkerScope
const SQLITE_WASM_PATH = '/sql-wasm.wasm'

interface RunningApp {
  app: Hono
  saveToStorage: () => Promise<void>
}

/** Opens the saved database (or a new one) and builds the app on it. */
async function startApp(): Promise<RunningApp> {
  const sqlite = await initSqlJs({ locateFile: () => SQLITE_WASM_PATH })
  const database = new sqlite.Database(await loadSavedDatabaseFile())
  return {
    app: createApp(wrapBrowserSqliteDatabase(database)),
    saveToStorage: () => saveDatabaseFile(database.export()),
  }
}

let runningApp: Promise<RunningApp> | undefined
let requestQueue: Promise<unknown> = Promise.resolve()

/** True for the app's own routes; everything else (this script, files) goes to the network. */
function isAppRoute(url: URL): boolean {
  if (url.origin !== worker.location.origin) return false
  return url.pathname === '/' || url.pathname === '/health' || url.pathname.startsWith('/tasks')
}

/** Handles one request at a time, and saves the database after anything that can change it. */
function answerWithApp(request: Request): Promise<Response> {
  const answer = requestQueue.then(async () => {
    runningApp ??= startApp().catch((error: unknown) => {
      runningApp = undefined // try again on the next request
      throw error
    })
    const { app, saveToStorage } = await runningApp
    const response = await app.fetch(request)
    if (request.method !== 'GET') await saveToStorage()
    return response
  })
  requestQueue = answer.catch(() => undefined)
  return answer
}

worker.addEventListener('install', (event) => event.waitUntil(worker.skipWaiting()))
worker.addEventListener('activate', (event) => event.waitUntil(worker.clients.claim()))
worker.addEventListener('fetch', (event) => {
  if (isAppRoute(new URL(event.request.url))) event.respondWith(answerWithApp(event.request))
})
