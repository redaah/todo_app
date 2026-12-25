import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLocalToday } from './index'

// useLocalToday re-reads the local day at the next local midnight (+1 s) and on window focus or
// visibilitychange. Timers are fully faked here (no database), so time moves only when told to.
function TodayProbe() {
  return <p>today {useLocalToday()}</p>
}

describe('useLocalToday', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
    })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('test_AC_2_rolls_over_to_the_new_day_just_after_local_midnight', () => {
    vi.setSystemTime(new Date(2026, 2, 9, 23, 59, 30))
    render(<TodayProbe />)
    expect(screen.getByText('today 2026-03-09')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(29_000))
    expect(screen.getByText('today 2026-03-09')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(2_000))
    expect(screen.getByText('today 2026-03-10')).toBeInTheDocument()
  })

  it('test_AC_2_rereads_the_day_when_the_page_becomes_visible_after_the_clock_jumped', () => {
    vi.setSystemTime(new Date(2026, 2, 9, 12, 0, 0))
    render(<TodayProbe />)
    vi.setSystemTime(new Date(2026, 2, 10, 9, 0, 0))
    expect(screen.getByText('today 2026-03-09')).toBeInTheDocument()

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(screen.getByText('today 2026-03-10')).toBeInTheDocument()
  })

  it('test_AC_2_rereads_the_day_on_window_focus_after_the_clock_jumped', () => {
    vi.setSystemTime(new Date(2026, 2, 9, 12, 0, 0))
    render(<TodayProbe />)
    vi.setSystemTime(new Date(2026, 2, 11, 8, 0, 0))

    act(() => {
      window.dispatchEvent(new Event('focus'))
    })
    expect(screen.getByText('today 2026-03-11')).toBeInTheDocument()
  })

  it('test_AC_2_keeps_rolling_over_on_the_following_midnight_too', () => {
    vi.setSystemTime(new Date(2026, 2, 9, 23, 59, 30))
    render(<TodayProbe />)
    act(() => vi.advanceTimersByTime(31_000))
    expect(screen.getByText('today 2026-03-10')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(24 * 60 * 60 * 1000))
    expect(screen.getByText('today 2026-03-11')).toBeInTheDocument()
  })
})
