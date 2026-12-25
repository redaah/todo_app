import { expect, test, type Page } from '@playwright/test'
import { findCardTile } from './helpers/card-drag-gestures'
import { openLanesAppOnBoard } from './helpers/open-lanes-app'

// The sample 'Product launch' board, seeded on first open with today Wednesday 2026-03-11 in
// New York (week ends Sunday 2026-03-15). Expected titles are hardcoded from F1's sample (offsets
// from today), not recomputed with the filter rule. 13 cards; due dates by title:
// −1 'Finalize pricing page' (Urgent, In progress: overdue); −6 'Choose launch date' (Done, the
// last column: not overdue); 0 'Record product demo video'; +1 'Fix sign-up email bug' (Urgent);
// +2 'Write press release'; +3 'Landing page hero copy'; +5 'Design social media kit' (Monday
// 2026-03-16: not this week); +9 'Collect beta testimonials'; five cards have no date.
test.use({ timezoneId: 'America/New_York' })

const SAMPLE_TODAY_MOMENT = new Date('2026-03-11T16:00:00Z')
const TOTAL_CARDS = 13
const OVERDUE = ['Finalize pricing page']
const DUE_THIS_WEEK = [
  'Write press release',
  'Record product demo video',
  'Fix sign-up email bug',
  'Landing page hero copy',
]
const NO_DATE = [
  'Plan launch webinar',
  'Translate onboarding emails',
  'Update pricing FAQ',
  'Prepare launch-day runbook',
  'Set up analytics dashboard',
]
const URGENT_AND_DUE_THIS_WEEK = ['Fix sign-up email bug']
const ALL_TITLES = [
  ...NO_DATE,
  ...OVERDUE,
  ...DUE_THIS_WEEK,
  'Choose launch date',
  'Design social media kit',
  'Collect beta testimonials',
]

function findFilterBar(page: Page) {
  const bar = page.getByRole('search', { name: 'Filter cards', exact: true })
  return {
    searchField: bar.getByRole('searchbox', { name: 'Search cards', exact: true }),
    labelSelect: bar.getByRole('combobox', { name: 'Label', exact: true }),
    dueSelect: bar.getByRole('combobox', { name: 'Due', exact: true }),
    clearButton: bar.getByRole('button', { name: 'Clear filters', exact: true }),
  }
}

/** Every card `<li>` in the card lists, hidden or not: a filtered-out card must have no `<li>`. */
function findShownCardItems(page: Page) {
  return page
    .getByRole('main')
    .getByRole('list', { name: /^Cards in /, includeHidden: true })
    .locator(':scope > li')
}

/** Exactly these cards show (every other card is hidden) and the count reads "X of 13 cards". */
async function expectOnlyCardsShown(page: Page, titles: string[]) {
  expect(titles.length).toBeGreaterThanOrEqual(1)
  await expect(findShownCardItems(page)).toHaveCount(titles.length)
  for (const title of titles) await expect(findCardTile(page, title)).toBeVisible()
  const count = `${titles.length} of ${TOTAL_CARDS} cards`
  await expect(page.getByText(count, { exact: true })).toBeVisible()
}

async function expectEveryCardAndNoCount(page: Page) {
  await expect(findShownCardItems(page)).toHaveCount(TOTAL_CARDS)
  for (const title of ALL_TITLES) await expect(findCardTile(page, title)).toBeVisible()
  await expect(page.getByText(/ of 13 cards$/)).toHaveCount(0)
}

test.beforeEach(async ({ page }) => {
  await openLanesAppOnBoard(page, 'Product launch', SAMPLE_TODAY_MOMENT)
  await expectEveryCardAndNoCount(page)
})

test('test_AC_4_each_due_choice_and_label_shows_exactly_the_matching_sample_cards', async ({
  page,
}) => {
  const { labelSelect, dueSelect, clearButton } = findFilterBar(page)
  await expect(labelSelect.locator('option')).toHaveText([
    'All labels',
    'Design',
    'Docs',
    'Engineering',
    'Marketing',
    'Urgent',
  ])
  await expect(dueSelect.locator('option')).toHaveText([
    'Any due date',
    'Overdue',
    'Due this week',
    'No date',
  ])

  await dueSelect.selectOption({ label: 'Overdue' })
  await expectOnlyCardsShown(page, OVERDUE)
  await dueSelect.selectOption({ label: 'Due this week' })
  await expectOnlyCardsShown(page, DUE_THIS_WEEK)
  await dueSelect.selectOption({ label: 'No date' })
  await expectOnlyCardsShown(page, NO_DATE)

  await labelSelect.selectOption({ label: 'Urgent' })
  await dueSelect.selectOption({ label: 'Overdue' })
  await expectOnlyCardsShown(page, OVERDUE)
  await dueSelect.selectOption({ label: 'Due this week' })
  await expectOnlyCardsShown(page, URGENT_AND_DUE_THIS_WEEK)

  await clearButton.click()
  await expectEveryCardAndNoCount(page)
  await expect(labelSelect.locator('option:checked')).toHaveText('All labels')
  await expect(dueSelect.locator('option:checked')).toHaveText('Any due date')
  await expect(clearButton).toHaveCount(0)
})

test('test_AC_4_reload_clears_the_search_text_label_and_due_state', async ({ page }) => {
  const bar = findFilterBar(page)
  await bar.searchField.fill('pricing')
  await bar.labelSelect.selectOption({ label: 'Urgent' })
  await bar.dueSelect.selectOption({ label: 'Overdue' })
  await expectOnlyCardsShown(page, OVERDUE)

  await page.reload()
  await expect(page.getByRole('heading', { level: 2, name: 'Product launch' })).toBeVisible()

  const reloaded = findFilterBar(page)
  await expect(reloaded.searchField).toHaveValue('')
  await expect(reloaded.labelSelect.locator('option:checked')).toHaveText('All labels')
  await expect(reloaded.dueSelect.locator('option:checked')).toHaveText('Any due date')
  await expectEveryCardAndNoCount(page)
  await expect(reloaded.clearButton).toHaveCount(0)
})
