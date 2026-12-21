import type { DatabaseSync } from 'node:sqlite'
import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { renderErrorPage } from '../../services/html/index.js'
import { validateTaskTitle } from './add-task-form.js'
import { renderTaskListPage, type TaskListPageView } from './task-list-page.js'
import { parseTaskIdParam } from './task-id-param.js'
import { renderTaskNotFoundPage } from './task-not-found-page.js'
import { findTaskById, insertTask, listTasksOldestFirst, markTaskDone } from './task-queries.js'

type TaskListPageExtras = Omit<TaskListPageView, 'tasks'>

/** Largest add-task form body accepted; bigger posts get 413 before the body is read. */
const MAX_ADD_TASK_BODY_BYTES = 64 * 1024

/** Reads the posted `title` field; a body that is not a readable form counts as no title. */
async function readPostedTitle(c: Context): Promise<string | undefined> {
  try {
    const formBody = await c.req.parseBody()
    return typeof formBody.title === 'string' ? formBody.title : undefined
  } catch {
    return undefined
  }
}

/**
 * Answers with the task list page, or a 500 "Could not load tasks" page when reading fails.
 * The real error goes to stderr only; the page never shows it.
 */
function respondWithTaskListPage(
  c: Context,
  database: DatabaseSync,
  status: 200 | 400,
  pageExtras: TaskListPageExtras,
): Response {
  try {
    const tasks = listTasksOldestFirst(database)
    return c.html(renderTaskListPage({ ...pageExtras, tasks }), status)
  } catch (error) {
    console.error('Could not load tasks', error)
    return c.html(renderErrorPage('Could not load tasks'), 500)
  }
}

/**
 * Handles the add-task form post. A refused title re-renders the home page with 400
 * (blank: empty draft; too long: the value as typed). A saved task redirects 303 to `/`.
 * An insert failure logs the real error and answers 500 "Could not save task".
 */
async function handleAddTaskPost(c: Context, database: DatabaseSync): Promise<Response> {
  const rawTitle = await readPostedTitle(c)
  const validation = validateTaskTitle(rawTitle)
  if (!validation.ok) {
    const titleDraft = validation.error.errorCode === 'TASK_TITLE_TOO_LONG' ? (rawTitle ?? '') : ''
    return respondWithTaskListPage(c, database, 400, {
      addTaskError: validation.error.message,
      titleDraft,
    })
  }
  try {
    insertTask(database, validation.title, Date.now())
  } catch (error) {
    console.error('Could not save task', error)
    return c.html(renderErrorPage('Could not save task'), 500)
  }
  return c.redirect('/', 303)
}

/**
 * Handles the complete-task post. A bad or unknown id answers 404 "Task not found" and
 * changes nothing. An open task is marked done; open or already done, it redirects 303 to `/`.
 * No try/catch: an unexpected database error goes to Hono's default 500.
 */
function handleCompleteTaskPost(c: Context, database: DatabaseSync): Response {
  const taskId = parseTaskIdParam(c.req.param('id') ?? '')
  const task = taskId === undefined ? undefined : findTaskById(database, taskId)
  if (task === undefined) {
    return c.html(renderTaskNotFoundPage(), 404)
  }
  if (!task.done) {
    markTaskDone(database, task.id)
  }
  return c.redirect('/', 303)
}

/** Builds the task routes (`GET /`, `POST /tasks`, `POST /tasks/:id/done`). Mounted at `/`. */
export function createTaskRoutes(database: DatabaseSync): Hono {
  const taskRoutes = new Hono()
  taskRoutes.get('/', (c) => respondWithTaskListPage(c, database, 200, {}))
  taskRoutes.post('/tasks', bodyLimit({ maxSize: MAX_ADD_TASK_BODY_BYTES }), (c) =>
    handleAddTaskPost(c, database),
  )
  taskRoutes.post('/tasks/:id/done', (c) => handleCompleteTaskPost(c, database))
  return taskRoutes
}
