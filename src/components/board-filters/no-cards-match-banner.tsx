import type { ReactNode } from 'react'
import { SearchIcon } from './board-filter-bar-parts'
import { useBoardFilter } from './board-filter-context'
import { NO_CARDS_MATCH_HELP, NO_CARDS_MATCH_TEXT } from './board-filter-copy'
import styles from './no-cards-match-banner.module.css'

/** One banner above the columns while a filter is active and no card matches; else nothing. */
export function NoCardsMatchBanner(): ReactNode {
  const { isActive, counts } = useBoardFilter()
  if (!isActive || counts?.shown !== 0) return null
  return (
    <div className={styles.banner}>
      <SearchIcon className={styles.icon} />
      <div>
        <p className={styles.title}>{NO_CARDS_MATCH_TEXT}</p>
        <p className={styles.help}>{NO_CARDS_MATCH_HELP}</p>
      </div>
    </div>
  )
}
