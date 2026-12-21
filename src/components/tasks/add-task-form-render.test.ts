import { describe, expect, it } from 'vitest'
import { findOpeningTag, hasAttribute, readElementText } from '../../test-support/read-html-tag.js'
import { renderAddTaskForm } from './add-task-form.js'

const readTitleInput = (html: string) => findOpeningTag(html, 'input', 'id="task-title"')
const readErrorLine = (html: string) => findOpeningTag(html, 'p', 'id="task-title-error"')

describe('renderAddTaskForm', () => {
  it('test_AC_1_renders_form_label_and_add_button', () => {
    const html = renderAddTaskForm({})
    const form = findOpeningTag(html, 'form', 'data-testid="add-task-form"')
    const button = findOpeningTag(html, 'button', 'type="submit"')

    for (const attribute of ['method="post"', 'action="/tasks"']) {
      expect(form).toContain(attribute)
    }
    expect(readElementText(html, 'label', 'for="task-title"')?.trim()).toBe('Title')
    expect(readElementText(html, 'button', 'type="submit"')?.trim()).toBe('Add')
    expect(button).not.toBe('')
  })

  it('test_AC_1_normal_state_input_is_empty_text_field_with_focus', () => {
    const input = readTitleInput(renderAddTaskForm({}))

    for (const attribute of ['name="title"', 'type="text"', 'autocomplete="off"', 'value=""']) {
      expect(input).toContain(attribute)
    }
    expect(hasAttribute(input, 'autofocus')).toBe(true)
    expect(input).not.toContain('undefined')
  })

  it('test_AC_1_no_error_markup_without_error', () => {
    const html = renderAddTaskForm({ titleDraft: '' })
    const input = readTitleInput(html)

    expect(input).not.toBe('')
    expect(hasAttribute(input, 'aria-invalid')).toBe(false)
    expect(hasAttribute(input, 'aria-describedby')).toBe(false)
    expect(html).not.toContain('data-testid="add-task-error"')
    expect(html).not.toContain('role="alert"')
  })

  it('test_AC_5_never_sets_maxlength_or_required', () => {
    for (const state of [{}, { addTaskError: 'Title is required', titleDraft: 'x' }]) {
      const html = renderAddTaskForm(state)
      const input = readTitleInput(html)
      expect(input).toContain('name="title"')
      expect(html).not.toMatch(/maxlength/i)
      expect(hasAttribute(input, 'required')).toBe(false)
    }
  })

  it('test_AC_3_error_is_an_alert_tied_to_the_input', () => {
    const html = renderAddTaskForm({ addTaskError: 'Title is required', titleDraft: '' })
    const input = readTitleInput(html)
    const errorLine = readErrorLine(html)

    expect(input).toContain('aria-invalid="true"')
    expect(input).toContain('aria-describedby="task-title-error"')
    expect(errorLine).toContain('role="alert"')
    expect(errorLine).toContain('data-testid="add-task-error"')
    expect(readElementText(html, 'p', 'id="task-title-error"')).toBe('Title is required')
  })

  it('test_AC_3_escapes_draft_inside_value_attribute', () => {
    const html = renderAddTaskForm({ addTaskError: 'x', titleDraft: '"><script>&' })

    expect(html).not.toContain('<script>')
    expect(readTitleInput(html)).toMatch(/\svalue="&(quot|#34|#x22);&gt;&lt;script&gt;&amp;"/)
  })
})
