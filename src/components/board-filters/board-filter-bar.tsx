import { useId, useRef, type ReactNode } from 'react'
import type { Label } from '../../services/database'
import type { CardDueState } from './board-card-filter-rule'
import { BlockedMoveHint, SearchIcon, useFilterResultsAnnouncement } from './board-filter-bar-parts'
import { useBoardFilter } from './board-filter-context'
import {
  ALL_LABELS_OPTION,
  ANY_DUE_DATE_OPTION,
  CARD_DUE_STATE_NAMES,
  CLEAR_FILTERS_BUTTON,
  DUE_SELECT_NAME,
  FILTER_REGION_NAME,
  FILTERS_CLEARED_ANNOUNCEMENT,
  formatMatchingCardCount,
  LABEL_SELECT_NAME,
  SEARCH_CARDS_LABEL,
} from './board-filter-copy'
import styles from './board-filter-bar.module.css'

const DUE_STATES = Object.keys(CARD_DUE_STATE_NAMES) as CardDueState[]

function readFieldClass(isSet: boolean, extraClass: string): string {
  return `${styles.field} ${extraClass}${isSet ? ` ${styles.active}` : ''}`
}

/**
 * The filter bar of the open board: search field, "Label" (only when the board has labels) and
 * "Due" selects, then, while a filter is active, "X of Y cards" and "Clear filters". Escape in
 * the search clears only the text; "Clear filters" resets all three and focuses the search.
 */
export function BoardFilterBar(props: {
  labels: readonly Pick<Label, 'id' | 'name'>[]
}): ReactNode {
  const {
    filter,
    isActive,
    updateFilter,
    clearFilters,
    counts,
    isMoveHintShown,
    blockedMoveCount,
  } = useBoardFilter()
  const [announcement, setAnnouncement] = useFilterResultsAnnouncement()
  const searchRef = useRef<HTMLInputElement>(null)
  const searchId = useId()
  const labelId = useId()
  const dueId = useId()
  const countId = useId()
  const isCountShown = isActive && counts !== null

  function handleClearFilters(): void {
    clearFilters()
    setAnnouncement(FILTERS_CLEARED_ANNOUNCEMENT)
    searchRef.current?.focus()
  }

  return (
    <div role="search" aria-label={FILTER_REGION_NAME} className={styles.bar}>
      <div className={styles.searchBox}>
        <label htmlFor={searchId} className="visually-hidden">
          {SEARCH_CARDS_LABEL}
        </label>
        <SearchIcon className={styles.searchIcon} />
        <input
          ref={searchRef}
          id={searchId}
          type="search"
          className={readFieldClass(filter.searchText.trim() !== '', styles.search)}
          placeholder={SEARCH_CARDS_LABEL}
          value={filter.searchText}
          aria-describedby={isCountShown ? countId : undefined}
          onChange={(event) => updateFilter({ searchText: event.target.value })}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || filter.searchText === '') return
            event.preventDefault()
            updateFilter({ searchText: '' })
          }}
        />
      </div>
      {props.labels.length > 0 && (
        <div className={styles.selectGroup}>
          <label htmlFor={labelId} className={styles.selectLabel}>
            {LABEL_SELECT_NAME}
          </label>
          <select
            id={labelId}
            className={readFieldClass(filter.labelId !== null, styles.select)}
            value={filter.labelId ?? ''}
            onChange={(event) => updateFilter({ labelId: event.target.value || null })}
          >
            <option value="">{ALL_LABELS_OPTION}</option>
            {props.labels.map((label) => (
              <option key={label.id} value={label.id}>
                {label.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className={styles.selectGroup}>
        <label htmlFor={dueId} className={styles.selectLabel}>
          {DUE_SELECT_NAME}
        </label>
        <select
          id={dueId}
          className={readFieldClass(filter.dueState !== null, styles.select)}
          value={filter.dueState ?? ''}
          onChange={(event) =>
            updateFilter({ dueState: (event.target.value || null) as CardDueState | null })
          }
        >
          <option value="">{ANY_DUE_DATE_OPTION}</option>
          {DUE_STATES.map((dueState) => (
            <option key={dueState} value={dueState}>
              {CARD_DUE_STATE_NAMES[dueState]}
            </option>
          ))}
        </select>
      </div>
      {isCountShown && (
        <p id={countId} className={styles.count}>
          {formatMatchingCardCount(counts.shown, counts.total)}
        </p>
      )}
      {isActive && (
        <button type="button" className={styles.clearButton} onClick={handleClearFilters}>
          <span aria-hidden="true">×</span>
          {CLEAR_FILTERS_BUTTON}
        </button>
      )}
      {isMoveHintShown && <BlockedMoveHint tryCount={blockedMoveCount} />}
      <div role="status" className="visually-hidden">
        {announcement}
      </div>
    </div>
  )
}
