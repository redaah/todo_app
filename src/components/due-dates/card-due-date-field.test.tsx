import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState, type FormEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { CardDueDateField } from './card-due-date-field'

// The editor's 'Due date' field: a native date input plus "Clear due date" when a date is set.
// It only reports changes (the editor draft keeps the value); '' from the input means null.

/** Holds the value like the editor draft does and records every onChange call. */
function DraftHolder(props: { initial: string | null; onChange: (value: string | null) => void }) {
  const [value, setValue] = useState(props.initial)
  return (
    <CardDueDateField
      value={value}
      onChange={(next) => {
        props.onChange(next)
        setValue(next)
      }}
    />
  )
}

describe('CardDueDateField', () => {
  it('test_AC_2_shows_the_date_in_a_date_input_labelled_due_date', () => {
    render(<CardDueDateField value="2026-03-09" onChange={vi.fn()} />)

    const input = screen.getByLabelText('Due date')
    expect(input).toHaveAttribute('type', 'date')
    expect(input).toHaveValue('2026-03-09')
    expect(screen.getByRole('button', { name: 'Clear due date' })).toBeVisible()
  })

  it('test_AC_2_with_no_date_the_input_is_empty_and_there_is_no_clear_button', () => {
    render(<CardDueDateField value={null} onChange={vi.fn()} />)

    expect(screen.getByLabelText('Due date')).toHaveValue('')
    expect(screen.queryByRole('button', { name: 'Clear due date' })).not.toBeInTheDocument()
  })

  it('test_AC_2_picking_a_date_reports_the_yyyy_mm_dd_string', () => {
    const onChange = vi.fn()
    render(<CardDueDateField value={null} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2026-03-11' } })

    expect(onChange).toHaveBeenLastCalledWith('2026-03-11')
  })

  it('test_AC_2_emptying_the_input_reports_null_not_an_empty_string', () => {
    const onChange = vi.fn()
    render(<CardDueDateField value="2026-03-09" onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '' } })

    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(onChange).not.toHaveBeenCalledWith('')
  })

  it('test_AC_2_clear_due_date_reports_null_empties_the_input_and_focuses_it', async () => {
    const onChange = vi.fn()
    render(<DraftHolder initial="2026-03-09" onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Clear due date' }))

    expect(onChange).toHaveBeenLastCalledWith(null)
    const input = screen.getByLabelText('Due date')
    expect(input).toHaveValue('')
    await waitFor(() => expect(input).toHaveFocus())
    expect(screen.queryByRole('button', { name: 'Clear due date' })).not.toBeInTheDocument()
  })

  it('test_AC_2_clear_due_date_is_a_plain_button_that_never_submits_a_form', () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <CardDueDateField value="2026-03-09" onChange={vi.fn()} />
      </form>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Clear due date' }))

    expect(onSubmit).not.toHaveBeenCalled()
  })
})
