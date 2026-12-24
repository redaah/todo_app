// Keeps the SQLite file's bytes in the browser's IndexedDB, so tasks survive closing the tab.
// Each browser has its own copy: nothing is sent anywhere.

const STORAGE_NAME = 'todo-app'
const STORE_NAME = 'files'
const DATABASE_FILE_KEY = 'todo-app.db'

function openStorage(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(STORAGE_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function runInStore<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const storage = await openStorage()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = storage.transaction(STORE_NAME, mode)
      const request = action(transaction.objectStore(STORE_NAME))
      transaction.oncomplete = () => resolve(request.result)
      transaction.onerror = () => reject(transaction.error)
    })
  } finally {
    storage.close()
  }
}

/** Returns the saved database file, or undefined on a first visit. */
export async function loadSavedDatabaseFile(): Promise<Uint8Array | undefined> {
  const saved = await runInStore<unknown>('readonly', (store) => store.get(DATABASE_FILE_KEY))
  return saved instanceof Uint8Array ? saved : undefined
}

/** Replaces the saved database file with these bytes. */
export async function saveDatabaseFile(bytes: Uint8Array): Promise<void> {
  await runInStore('readwrite', (store) => store.put(bytes, DATABASE_FILE_KEY))
}
