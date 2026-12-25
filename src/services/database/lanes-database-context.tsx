import { createContext, useContext, type ReactNode } from 'react'
import type { LanesDatabase } from './lanes-database'

const LanesDatabaseContext = createContext<LanesDatabase | null>(null)

/** Gives every component below it the open Lanes database. */
export function LanesDatabaseProvider(props: {
  database: LanesDatabase
  children: ReactNode
}): ReactNode {
  return (
    <LanesDatabaseContext.Provider value={props.database}>
      {props.children}
    </LanesDatabaseContext.Provider>
  )
}

/** The database from the nearest LanesDatabaseProvider. Throws when there is none. */
export function useLanesDatabase(): LanesDatabase {
  const database = useContext(LanesDatabaseContext)
  if (database === null) throw new Error('LanesDatabaseProvider is missing')
  return database
}
