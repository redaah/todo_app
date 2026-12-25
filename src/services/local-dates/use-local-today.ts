import { useEffect, useState } from 'react'
import { formatLocalDate, type LocalDate } from './local-date-format'

/** One second after midnight, so the new day is already showing when the timer fires. */
const AFTER_MIDNIGHT_MS = 1000

function readLocalToday(): LocalDate {
  return formatLocalDate(new Date())
}

/** Milliseconds from now until one second after the next local midnight. */
function measureTimeUntilNextDay(): number {
  const now = new Date()
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return nextMidnight.getTime() - now.getTime() + AFTER_MIDNIGHT_MS
}

/**
 * Today's local calendar day ('YYYY-MM-DD'). Read again just after each local midnight,
 * and when the window gets focus or the page becomes visible (the clock may have jumped
 * while the tab slept).
 */
export function useLocalToday(): LocalDate {
  const [today, setToday] = useState(readLocalToday)

  useEffect(() => {
    const refreshToday = () => setToday(readLocalToday())
    let midnightTimer: ReturnType<typeof setTimeout>
    const scheduleMidnightRefresh = () => {
      midnightTimer = setTimeout(() => {
        refreshToday()
        scheduleMidnightRefresh()
      }, measureTimeUntilNextDay())
    }
    scheduleMidnightRefresh()
    window.addEventListener('focus', refreshToday)
    document.addEventListener('visibilitychange', refreshToday)
    return () => {
      clearTimeout(midnightTimer)
      window.removeEventListener('focus', refreshToday)
      document.removeEventListener('visibilitychange', refreshToday)
    }
  }, [])

  return today
}
