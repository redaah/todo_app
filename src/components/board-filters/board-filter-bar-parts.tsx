import { useEffect, useState, type ReactNode } from 'react'
import { useBoardFilter } from './board-filter-context'
import { CLEAR_FILTERS_TO_MOVE_HINT, formatFilterResultsAnnouncement } from './board-filter-copy'
import styles from './blocked-move-hint.module.css'

const ANNOUNCE_DELAY_MS = 500

/** The magnifier drawn in the search field and the "No cards match" banner. */
export function SearchIcon(props: { className: string }): ReactNode {
  return (
    <svg className={props.className} viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </svg>
  )
}

/**
 * "Clear filters to move cards", shown after a blocked card move. It is both the visible text
 * and the announcement; each new try redraws the text (and flashes it) so it is said again.
 */
export function BlockedMoveHint(props: { tryCount: number }): ReactNode {
  return (
    <p role="status" className={styles.hint}>
      <svg className={styles.hintIcon} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6" />
        <path d="M8 7.5v3.5M8 5h.01" />
      </svg>
      <span key={props.tryCount} className={styles.hintText}>
        {CLEAR_FILTERS_TO_MOVE_HINT}
      </span>
    </p>
  )
}

/**
 * The bar's hidden status text: "Filter results: X of Y." once input has been still for 500ms
 * (nothing when filters end). The setter lets the bar say "Filters cleared.".
 */
export function useFilterResultsAnnouncement(): [string, (text: string) => void] {
  const { filter, isActive, counts } = useBoardFilter()
  const [announcement, setAnnouncement] = useState('')
  const shown = counts?.shown
  const total = counts?.total
  useEffect(() => {
    if (!isActive || shown === undefined || total === undefined) return
    const timer = setTimeout(
      () => setAnnouncement(formatFilterResultsAnnouncement(shown, total)),
      ANNOUNCE_DELAY_MS,
    )
    return () => clearTimeout(timer)
  }, [filter, isActive, shown, total])
  return [announcement, setAnnouncement]
}
