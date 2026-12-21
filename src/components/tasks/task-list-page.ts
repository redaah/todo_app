import { escapeHtml, renderHtmlDocument } from '../../services/html/index.js'
import { renderAddTaskForm } from './add-task-form.js'
import type { Task } from './task-types.js'

/** What the task list page shows: the tasks, plus the add-task form's error and kept text. */
export interface TaskListPageView {
  tasks: Task[]
  addTaskError?: string
  titleDraft?: string
}

/**
 * Renders one `<li data-testid="task-row">`: the checkbox first, then the escaped title.
 * Open task: the checkbox sits in a POST form to `/tasks/{id}/done` and submits on change.
 * Done task: no form, a bare `checked disabled` checkbox and a struck-through title.
 */
function renderTaskRow(task: Task): string {
  const titleId = `task-title-${task.id}`
  const titleHtml = escapeHtml(task.title)
  if (task.done) {
    return `<li data-testid="task-row" class="task-row">
<input type="checkbox" aria-labelledby="${titleId}" checked disabled>
<span data-testid="task-title" class="task-title task-title--done" id="${titleId}">${titleHtml}</span>
</li>`
  }
  return `<li data-testid="task-row" class="task-row">
<form class="task-done-form" method="post" action="/tasks/${task.id}/done"><input type="checkbox" aria-labelledby="${titleId}" onchange="this.form.submit()"></form>
<span data-testid="task-title" class="task-title" id="${titleId}">${titleHtml}</span>
</li>`
}

function renderTaskList(tasks: Task[]): string {
  if (tasks.length === 0) {
    return '<p data-testid="empty-task-list" class="empty-task-list">No tasks yet</p>'
  }
  return `<ul class="task-list">
${tasks.map(renderTaskRow).join('\n')}
</ul>`
}

/** Renders the full home page: heading, the add-task form, then the list. */
export function renderTaskListPage(view: TaskListPageView): string {
  const addTaskForm = renderAddTaskForm({
    addTaskError: view.addTaskError,
    titleDraft: view.titleDraft,
  })
  const bodyHtml = `<h1>Tasks</h1>
${addTaskForm}
${renderTaskList(view.tasks)}`
  return renderHtmlDocument('Tasks', bodyHtml)
}
