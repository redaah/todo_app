import { escapeHtml } from '../../services/html/index.js'

export const MAX_TASK_TITLE_CODE_POINTS = 200
export const TITLE_REQUIRED_MESSAGE = 'Title is required'
export const TITLE_TOO_LONG_MESSAGE = 'Title must be 200 characters or fewer'

/** Standard error shape (design-by-contract §4). */
export interface AppError {
  errorCode: string
  message: string
  context?: Record<string, unknown>
}

export type TaskTitleValidation = { ok: true; title: string } | { ok: false; error: AppError }

/**
 * Checks a submitted title: trims it, then requires 1-200 code points.
 * A missing field (`undefined`) counts as blank. On success `title` is the trimmed text.
 */
export function validateTaskTitle(rawTitle: string | undefined): TaskTitleValidation {
  const trimmedTitle = (rawTitle ?? '').trim()
  if (trimmedTitle === '') {
    return {
      ok: false,
      error: { errorCode: 'TASK_TITLE_REQUIRED', message: TITLE_REQUIRED_MESSAGE },
    }
  }
  const codePointCount = [...trimmedTitle].length
  if (codePointCount > MAX_TASK_TITLE_CODE_POINTS) {
    return {
      ok: false,
      error: {
        errorCode: 'TASK_TITLE_TOO_LONG',
        message: TITLE_TOO_LONG_MESSAGE,
        context: { codePointCount },
      },
    }
  }
  return { ok: true, title: trimmedTitle }
}

/** What the add-task form shows: an optional error line and the text to put back in the input. */
export interface AddTaskFormState {
  addTaskError?: string
  titleDraft?: string
}

/**
 * Renders the add-task form. No `maxlength` or `required`: the server is the only judge.
 * With an error, the input is marked invalid and tied to a `role="alert"` line below it.
 */
export function renderAddTaskForm(state: AddTaskFormState): string {
  const draftValue = escapeHtml(state.titleDraft ?? '')
  const hasError = state.addTaskError !== undefined
  const errorAttributes = hasError ? ' aria-invalid="true" aria-describedby="task-title-error"' : ''
  const errorLine = hasError
    ? `\n<p id="task-title-error" role="alert" data-testid="add-task-error" class="add-task-error">${escapeHtml(state.addTaskError ?? '')}</p>`
    : ''
  return `<form method="post" action="/tasks" data-testid="add-task-form" class="add-task-form">
<div class="add-task-row">
<label for="task-title">Title</label>
<input id="task-title" name="title" type="text" autocomplete="off" autofocus value="${draftValue}"${errorAttributes}>
<button type="submit">Add</button>
</div>${errorLine}
</form>`
}
