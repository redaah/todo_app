import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from './confirm-dialog'

// F6 extends F1's ConfirmDialog: `tone: 'danger'` (red confirm button, styling only),
// `busy` (both buttons disabled, confirm aria-busy, Escape ignored) and a node `message`.
const TITLE = 'Replace your 3 boards with 2 boards from the file?'
const BODY =
  "All your current boards, with their columns, cards, labels and checklist items, will be deleted. This can't be undone."

function renderReplaceDialog(busy: boolean) {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(
    <ConfirmDialog
      title={TITLE}
      message={
        <>
          <p>{BODY}</p>
          <p>Tip: export first to keep a copy.</p>
        </>
      }
      confirmLabel="Replace"
      tone="danger"
      busy={busy}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  )
  const dialog = screen.getByRole('dialog', { name: TITLE })
  return {
    dialog,
    onConfirm,
    onCancel,
    cancelButton: within(dialog).getByRole('button', { name: 'Cancel' }),
    replaceButton: within(dialog).getByRole('button', { name: 'Replace' }),
  }
}

describe('ConfirmDialog tone, busy and node message', () => {
  afterEach(() => {
    cleanup()
  })

  it('test_AC_4_a_node_message_is_shown_and_describes_the_dialog', () => {
    const { dialog } = renderReplaceDialog(false)

    expect(within(dialog).getByText('Tip: export first to keep a copy.')).toBeVisible()
    expect(dialog).toHaveAccessibleDescription(expect.stringContaining(BODY))
    expect(dialog).toHaveAccessibleDescription(
      expect.stringContaining('Tip: export first to keep a copy.'),
    )
  })

  it('test_AC_4_while_not_busy_both_buttons_work_and_escape_cancels', () => {
    const { dialog, cancelButton, replaceButton, onConfirm, onCancel } = renderReplaceDialog(false)

    expect(cancelButton).toBeEnabled()
    expect(replaceButton).toBeEnabled()
    expect(replaceButton).not.toHaveAttribute('aria-busy', 'true')
    fireEvent.click(replaceButton)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' })
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('test_AC_4_busy_disables_both_buttons_marks_replace_busy_and_ignores_escape', () => {
    const { dialog, cancelButton, replaceButton, onConfirm, onCancel } = renderReplaceDialog(true)

    expect(cancelButton).toBeDisabled()
    expect(replaceButton).toBeDisabled()
    expect(replaceButton).toHaveAttribute('aria-busy', 'true')
    expect(replaceButton).toHaveTextContent('Replace')
    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' })
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    fireEvent.click(replaceButton)
    fireEvent.click(cancelButton)
    expect(onCancel).not.toHaveBeenCalled()
    expect(onConfirm).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: TITLE })).toBeVisible()
  })
})
