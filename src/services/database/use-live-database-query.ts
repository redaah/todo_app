import { liveQuery, type Observable } from 'dexie'
import { useEffect, useState, type DependencyList } from 'react'
import type { LanesDatabase } from './lanes-database'
import { useLanesDatabase } from './lanes-database-context'

interface LiveQuerySource<T> {
  database: LanesDatabase
  deps: DependencyList
  observable: Observable<T>
}

interface LiveQueryResult<T> {
  observable: Observable<T>
  value: T
}

function haveSameDeps(left: DependencyList, right: DependencyList): boolean {
  return (
    left.length === right.length && left.every((value, index) => Object.is(value, right[index]))
  )
}

function createSource<T>(
  database: LanesDatabase,
  deps: DependencyList,
  readRows: (database: LanesDatabase) => Promise<T>,
): LiveQuerySource<T> {
  return { database, deps, observable: liveQuery(() => readRows(database)) }
}

/**
 * Reads rows with Dexie's liveQuery and re-renders whenever they change in this tab.
 * Returns undefined until the first result (and again right after `deps` change).
 * Resubscribes only when `deps` change, so `readRows` may be an inline function.
 * Read related rows in ONE query so they never settle a frame apart.
 */
export function useLiveDatabaseQuery<T>(
  readRows: (database: LanesDatabase) => Promise<T>,
  deps: DependencyList = [],
): T | undefined {
  const database = useLanesDatabase()
  const [source, setSource] = useState(() => createSource(database, deps, readRows))
  const [result, setResult] = useState<LiveQueryResult<T> | undefined>(undefined)
  const sourceIsCurrent = source.database === database && haveSameDeps(source.deps, deps)
  if (!sourceIsCurrent) setSource(createSource(database, deps, readRows))

  const { observable } = source
  useEffect(() => {
    const subscription = observable.subscribe({
      next: (value) => setResult({ observable, value }),
      error: (error: unknown) => console.error('Live database query failed', error),
    })
    return () => subscription.unsubscribe()
  }, [observable])

  return sourceIsCurrent && result?.observable === observable ? result.value : undefined
}
