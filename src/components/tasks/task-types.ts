/** One saved task (glossary: Task). `createdAtMs` is whole milliseconds since the epoch. */
export interface Task {
  id: number
  title: string
  done: boolean
  createdAtMs: number
}
