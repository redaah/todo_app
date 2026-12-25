# F5: Search and filter the board (code design)

By code-architect in sprint-plan (sprint 001), short form. Builds on the F1–F4 and F9 designs (none built yet).
Screen spec `F5-filters.md`; the "Reconciled" section at the end overrides copy and behaviour above it.

## Approach
- **Pure rule** in new folder `components/board-filters/`: takes cards, the filter and a context
  `{ today, isCardOverdue(card) }`. It never imports `components/due-dates`; the wiring wraps F9's
  `isCardOverdue(card, lastColumnId, today)` and passes it in.
- **Text**: trim + lower-case; empty ('   ') = no text filter; `String.includes` on title or description, so '[' is
  literal. **Label**: one id or none. **Due state**: `'overdue' | 'due-this-week' | 'no-date'` or none. All three
  must match (AND). `Array.filter` keeps input order and never changes the input.
- **Due this week** = today through this week's Sunday (Monday–Sunday weeks; on Sunday only that day; past dates
  excluded). New `readLocalWeekEnd(today)` in `services/local-dates` (weekday via `Date.UTC`, then F1's `addDaysToLocalDate`).
- **Filter state is React-only**: `BoardFilterProvider` keyed by board id, so reload or board switch clears it. It
  runs F2's `readBoardColumnsAndCards` live query to count shown and total cards.
- **Header counts ignore the filter**: `BoardColumnsView` and `BoardCardOrderProvider` still get every saved card;
  only `ColumnCardList` hides cards (new prop `isCardShown`), so 'Doing' still reads '6 / 5' (AC-2).
- **No card drags while filtered**: `ColumnCardList` gets `onBlockedCardMove: (() => void) | null` (null = no filter).
  When set: the tile's `useSortable` gets `disabled: { draggable: true }` (no dnd-kit listeners); the tile itself
  calls `onBlockedCardMove` on Space keydown (preventDefault) and on pointerdown followed by a pointermove past 4px.
  Tiles stay focusable; click and Enter still open the F4 editor, but a blocked pointer try sets F4's swallow-next-
  click flag so it does not open the editor. Column drags stay on. Gesture code lives in `use-blocked-card-move.ts`.
- **Wiring** in new `src/board-filter-wiring.tsx`: reads `useBoardDueDates()` and `useBoardLabels()`, feeds the
  provider, bar and banner, and wraps `ColumnCardList` (`FilteredColumnCardList`). `lanes-app.tsx` only nests.
- No new npm package.

## Files
Create `src/components/board-filters/`: `board-card-filter-rule.ts`, `board-filter-copy.ts`,
`board-filter-context.tsx`, `use-board-filter-counts.ts`, `board-filter-bar.tsx`, `no-cards-match-banner.tsx`, `board-filter-bar.module.css`,
`index.ts`, `Claude.md`; `src/services/local-dates/local-week-end.ts`; `src/board-filter-wiring.tsx`.
Modify: `services/local-dates/index.ts` + `Claude.md`; `services/drag-and-drop/use-board-sortable-item.ts` (optional
third argument `{ isDragDisabled }`, default false) + `Claude.md`; `components/cards/column-card-list.tsx`,
`sortable-card-tile.tsx` (`listeners?.onKeyDown`), new `use-blocked-card-move.ts`, `card-tile.module.css` (no grab cursor;
`not-allowed` while pressed), `cards/Claude.md`; `src/lanes-app.tsx`, `src/lanes-app.module.css` (open-board area is a
flex column: bar `flex: none`, columns `flex: 1; min-height: 0`), `src/Claude.md`; glossary (term "Board filter"; user
words search, filter, filter bar), `.claude/specs/e2e-flows.md`, `src/components/Claude.md`.

## Interfaces
```ts
// services/local-dates
/** Pre: valid LocalDate. Post: the Sunday on or after today (today itself if Sunday). */
export function readLocalWeekEnd(today: LocalDate): LocalDate
// components/board-filters
export type CardDueState = 'overdue' | 'due-this-week' | 'no-date'
export interface BoardCardFilter { searchText: string; labelId: string | null; dueState: CardDueState | null }
export const EMPTY_BOARD_CARD_FILTER: BoardCardFilter                // { '', null, null }
export interface BoardCardFilterContext { today: LocalDate; isCardOverdue(card: Card): boolean }
export function isBoardCardFilterActive(filter: BoardCardFilter): boolean   // trimmed text, label or due state set
export function matchesBoardCardFilter(card: Card, filter: BoardCardFilter, context: BoardCardFilterContext): boolean
/** Pure. Post: matching subset in input order; `cards` unchanged. */
export function filterBoardCards(cards: readonly Card[], filter: BoardCardFilter, context: BoardCardFilterContext): Card[]
export const NO_CARDS_MATCH_TEXT = 'No cards match'
export const CLEAR_FILTERS_TO_MOVE_HINT = 'Clear filters to move cards'
export const CARD_DUE_STATE_NAMES: Record<CardDueState, string>     // 'Overdue', 'Due this week', 'No date'
export function formatMatchingCardCount(shown: number, total: number): string  // `${shown} of ${total} cards`, always "cards"
export function formatFilterResultsAnnouncement(shown: number, total: number): string // `Filter results: ${shown} of ${total}.`
export function BoardFilterProvider(props: { boardId: string; today: LocalDate; isCardOverdue(card: Card): boolean
  children: ReactNode }): ReactNode
/** Throws without the provider. counts null while loading. */
export function useBoardFilter(): { filter: BoardCardFilter; isActive: boolean
  updateFilter(patch: Partial<BoardCardFilter>): void; clearFilters(): void
  isCardShown(card: Card): boolean                       // always true when inactive
  counts: { shown: number; total: number } | null
  isMoveHintShown: boolean; reportBlockedCardMove(): void }   // hint resets when filters end
export function BoardFilterBar(props: { labels: readonly Pick<Label, 'id' | 'name'>[] }): ReactNode
export function NoCardsMatchBanner(): ReactNode          // null unless active and shown === 0
// components/cards: ColumnCardList props gain (required)
//   isCardShown: (card: Card) => boolean; onBlockedCardMove: (() => void) | null
// src/board-filter-wiring.tsx
export function WiredBoardFilterProvider(props: { boardId: string; children: ReactNode }): ReactNode
export function WiredBoardFilterBar(): ReactNode; export function FilteredColumnCardList(props: ColumnCardListBaseProps): ReactNode
```
Nesting: `<BoardLabelsProvider key><BoardDueDatesProvider><BoardChecklistProgressProvider><WiredBoardFilterProvider key>
<CardEditorProvider …>` then `<WiredBoardFilterBar />` in the board header, `<NoCardsMatchBanner />` and `<BoardColumnsView …>`.

## Markup contract (from the screen spec)
- `<div role="search" aria-label="Filter cards">`; `<input type="search">` with hidden label and placeholder
  "Search cards" (Escape clears the text only); combobox "Label" ("All labels" then label names, not rendered with no
  labels); combobox "Due" ("Any due date", "Overdue", "Due this week", "No date").
- While active only: `<p>` "X of Y cards" and button "Clear filters" (resets all three, focus to the search field).
- "No cards match": one banner above the column row (`<p>` pair, no button); column headings stay.
- Hint: one `<p role="status">` "Clear filters to move cards", shown after the first blocked try, until filters end.
- Hidden cards have no `<li>`. While active, F2's "No cards yet" box is not drawn, and tiles drop the drag
  instructions from `aria-describedby`.
- Own visually hidden `role="status"` in the bar: "Filter results: X of Y." 500ms after the last change; "Filters cleared.".

## Tests to write
| AC | Kind | File and what it asserts |
|---|---|---|
| AC-1 | unit | `src/components/board-filters/board-card-filter-rule.test.ts`: text in title and description, any case, padded; '   ' no filter; '[' literal; one label; overdue via F9's `isCardOverdue` (imported in the test only), past-due card in the last column dropped; today '2026-03-11': 03-11 and 03-15 kept, 03-16 and 03-10 dropped; today '2026-03-15': only 03-15; 'No date'; AND of all three; order kept; deep-frozen input unchanged |
| AC-1 | unit | `src/services/local-dates/local-week-end.test.ts`: Wed 03-11 → 03-15, Sun 03-15 → 03-15, Mon 03-16 → 03-22 |
| AC-2 | integration | `src/components/board-filters/board-search-count.test.tsx`: 10 cards, 'Doing' (limit 5, 6 cards) and 'Todo' (4); 'Press kit' title, 'Call the press' description; type 'press' → 2 tiles, '2 of 10 cards', 'Doing' still '6 / 5' with "Over limit"; clear → 10 tiles in order, no /of 10 cards/; every table deep-equals its snapshot |
| AC-3 | integration | `src/components/board-filters/board-filter-no-match.test.tsx`: 3 cards, no dates; 'zzz' → `getAllByText('No cards match')` length 1, '0 of 3 cards', both h3 present, no 'No cards yet'; clear, pick 'Overdue' in 'Due' → same |
| AC-4 | e2e | `tests/board-filters.spec.ts`: sample board only; per choice (Overdue; Due this week; No date; 'Urgent' + Overdue; 'Urgent' + Due this week) expected titles hardcoded from F1's sample for 2026-03-11 (not recomputed with the rule); visible set equals expected (≥ 1) and text `${n} of ${total} cards`; 'Clear filters' shows all; search + 'Urgent', reload → field '', 'All labels', 'Any due date', all cards, no count |
| AC-5 | integration | `src/components/board-filters/filtered-drag-blocked.test.tsx`: 2 columns, search matching all; keyboard (focus tile, Space, ArrowDown, ArrowRight, Space): `aria-pressed` never 'true'; pointer (pointerDown, pointerMove +20px, pointerUp; no dialog opens after the release); after each: DOM order unchanged, rows deep-equal snapshot, hint text shown once |

Keep green: F3 `cards-move-*.spec.ts`, `card-move-over-limit.test.tsx`, F3 AC-5 layout (add field bottom ≤ 740 with
the bar present); F2 `column-card-count.test.tsx`; F4 and F9 tile and editor tests (scope 'Overdue' badge queries to
tiles: the Due select now has an "Overdue" option); F1 `start-lanes-session.test.tsx`, `tests/seed.spec.ts`.

## Test setup choices
- Vitest: F1's per-test database; seed with Dexie (rows + `openBoardId`), render `<LanesApp database={db} />`;
  `fireEvent.change` on 'Search cards' and 'Due'; `findBy…`/`waitFor`. AC-2/3/5 cards have no dates; AC-1 passes `today`.
- E2e AC-4: `test.use({ timezoneId: 'America/New_York' })`; `page.clock.setFixedTime(new Date('2026-03-11T16:00:00Z'))`
  before `goto('/')`; wait h2 'Product launch' (seeded with that today). F1's sample guarantees overdue
  'Finalize pricing page' (Urgent), cards due this week, a +5 Monday card to hide, no-date cards, a past-due Done card.
  `exact: true`; `selectOption({ label })`; app on `APP_PORT=5174`; never restart Docker.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Week-end date helper | services/local-dates/local-week-end.ts, index.ts, Claude.md | S |
| T2 | Pure filter rule and copy | board-filters/board-card-filter-rule.ts, board-filter-copy.ts | S |
| T3 | Filter provider with live counts and move hint state | board-filters/board-filter-context.tsx, use-board-filter-counts.ts | M |
| T4 | Filter bar, no-match banner, announcements | board-filters/board-filter-bar.tsx, no-cards-match-banner.tsx, board-filter-bar.module.css, index.ts, Claude.md | M |
| T5 | Drag-disable option on sortable items | services/drag-and-drop/use-board-sortable-item.ts, Claude.md | S |
| T6 | Card list hides cards; tile blocks moves and reports tries | cards/column-card-list.tsx, sortable-card-tile.tsx, use-blocked-card-move.ts, card-tile.module.css, cards/Claude.md | M |
| T7 | Wiring and open-board layout | src/board-filter-wiring.tsx, src/lanes-app.tsx, src/lanes-app.module.css, src/Claude.md | S |
| T8 | Docs: glossary "Board filter", e2e flows, folder notes | .claude/specs/glossary.md, .claude/specs/e2e-flows.md, src/components/Claude.md | S |
Order: T1, T2, T5 first; T3 needs T2; T4 needs T3; T6 needs T5; T7 needs T4 and T6; T8 last.

## Reconciled with the screen spec (overrides the above)
- Label default option "All labels" (architect had "Any label"); count always "cards" (architect: "card" for 1).
- Count is a plain `<p>` shown only while active; announcements go to the bar's own hidden status after 500ms with
  "Filter results: X of Y." (never repeats visible text). Assumed: a bar-owned status, not F2's region (no
  component-to-component import).
- "No cards match" is a banner above the columns (`NoCardsMatchBanner`), not inside the bar.
- The hint appears after a blocked try (architect: always while active), so `onBlockedCardMove` replaces the
  architect's `cardMoveBlockedHintId`; tiles drop drag instructions instead of pointing at the hint.
- "No cards yet" is hidden for every column while filtering (architect: only for truly empty columns).
- Assumed (unattended): filter on every keystroke; native selects; add-card stays on and a new non-matching card stays
  hidden; column drags stay on; due menu named "Due" (F9 owns "Due date"); AC-1 test imports F9's rule (tests may).

## Second opinion (haiku fallback; opencode models rate-limited)
Applied: (1) blocked pointer try swallows the next click, AC-5 asserts no dialog; (2) F5's test-designer, not the
implementer, rescopes the bare 'Overdue' queries in F4/F9 tests (incl. `tests/due-date-overdue.spec.ts`) to tiles in
the F5 test commit; (3) AC-4 expected titles hardcoded, checked by the test-designer against F1's sample; (4) added
'Urgent' + 'Due this week' to tell AND from OR; (6) the test-designer confirms jsdom pointer events carry clientX
(MouseEvent-based pointermove or a test-setup polyfill); (7) split `use-board-filter-counts.ts` and
`use-blocked-card-move.ts`; (9) the provider builds one shown-id set from its single live query, and both
`isCardShown` and `counts` read it; (11) `WiredBoardFilterProvider` keyed by board id too. (8) T3/T4 own: focus to the
search field when an edit hides the open card, "Filters cleared.", hint flash (none under reduced motion), 500ms
debounce, Escape clears text only, `aria-describedby` to the count; only Escape and "Filters cleared." get test lines
(AC-3 file). Rejected: (5) rewording AC-4 in the backlog (Assumed: "a label with 'Overdue'" means label 'Urgent' +
due state 'Overdue'); (12) folding the copy file (keeps the rule file small); `readLocalWeekEnd` stays in services as a
calendar helper, noted in local-dates/Claude.md. (10) already in Keep green.
