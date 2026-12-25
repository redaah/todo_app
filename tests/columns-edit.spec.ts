import { expect, test, type Page } from '@playwright/test'
import { buildColumnBoardRows, toColumnSeedId } from './helpers/column-board-rows'
import {
  chooseColumnAction,
  findColumnHeadings,
  findColumnRegion,
  findColumnWithOpenField,
  openColumnBoard,
} from './helpers/column-board-page'
import { readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard } from './helpers/open-lanes-app'

const DOING_ID = toColumnSeedId(2)
const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'Todo', cardTitles: [] },
    { name: 'Doing', cardTitles: ['First task', 'Second task'] },
  ],
})

async function readSavedDoing(page: Page) {
  const doing = (await readLanesRows(page, 'columns')).find((column) => column.id === DOING_ID)
  return { name: doing?.name, cardLimit: doing?.cardLimit }
}

async function reloadColumnBoard(page: Page) {
  await page.reload()
  await expectOpenBoard(page, 'Columns test')
}

// Only one rename or limit form is open at a time, so its buttons and alert are unique.
const button = (page: Page, name: 'Save' | 'Cancel') =>
  page.getByRole('button', { name, exact: true })
const fieldAlert = (page: Page) => page.getByRole('main').getByRole('alert')
const renameField = (page: Page) =>
  findColumnWithOpenField(page, 'Column name').getByRole('textbox', { name: 'Column name' })
const limitField = (page: Page) => page.getByRole('textbox', { name: 'Card limit', exact: true })
const actionsOf = (page: Page, name: string) =>
  findColumnRegion(page, name).getByRole('button', { name: 'Column actions', exact: true })

test('test_AC_6_rename_to_next_then_set_refuse_and_clear_its_limit_with_reloads', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)

  // Rename to '   ': refused, 'Doing' kept.
  await chooseColumnAction(page, findColumnRegion(page, 'Doing'), 'Rename column')
  await expect(renameField(page)).toHaveValue('Doing')
  await expect(renameField(page)).toBeFocused()
  await renameField(page).fill('   ')
  await renameField(page).press('Enter')
  await expect(fieldAlert(page)).toHaveText('Column name must be 1–60 characters')
  await expect(renameField(page)).toHaveAttribute('aria-invalid', 'true')
  expect(await readSavedDoing(page)).toEqual({ name: 'Doing', cardLimit: null })
  await button(page, 'Cancel').click()
  await expect(findColumnHeadings(page)).toHaveText(['Todo', 'Doing'])

  // Rename to '  Next  ': saved trimmed.
  await chooseColumnAction(page, findColumnRegion(page, 'Doing'), 'Rename column')
  await renameField(page).fill('  Next  ')
  await renameField(page).press('Enter')
  await expect(findColumnHeadings(page)).toHaveText(['Todo', 'Next'])
  await expect(actionsOf(page, 'Next')).toBeFocused()
  await expect.poll(() => readSavedDoing(page)).toEqual({ name: 'Next', cardLimit: null })
  await reloadColumnBoard(page)
  await expect(findColumnHeadings(page)).toHaveText(['Todo', 'Next'])
  const next = findColumnRegion(page, 'Next')

  // Limit '5' on Next: header '2 / 5'.
  await chooseColumnAction(page, next, 'Set limit')
  await expect(limitField(page)).toHaveValue('')
  await expect(limitField(page)).toBeFocused()
  await expect(page.getByText('Leave empty for no limit.', { exact: true })).toBeVisible()
  await expect(limitField(page)).toHaveAccessibleDescription(/Leave empty for no limit\./)
  await limitField(page).fill('5')
  await limitField(page).press('Enter')
  await expect(limitField(page)).toBeHidden()
  await expect(next.getByText('2 / 5', { exact: true })).toBeVisible()
  await expect(actionsOf(page, 'Next')).toBeFocused()
  await expect.poll(() => readSavedDoing(page)).toEqual({ name: 'Next', cardLimit: 5 })
  await reloadColumnBoard(page)
  await expect(next.getByText('2 / 5', { exact: true })).toBeVisible()

  // Limit '0': refused, the saved limit stays 5.
  await chooseColumnAction(page, next, 'Set limit')
  await expect(limitField(page)).toHaveValue('5')
  await limitField(page).fill('0')
  await limitField(page).press('Enter')
  await expect(fieldAlert(page)).toHaveText('Limit must be a whole number from 1 to 99')
  await expect(limitField(page)).toHaveAttribute('aria-invalid', 'true')
  await expect(limitField(page)).toHaveAccessibleDescription(
    /Limit must be a whole number from 1 to 99/,
  )
  expect(await readSavedDoing(page)).toEqual({ name: 'Next', cardLimit: 5 })
  await button(page, 'Cancel').click()
  await expect(next.getByText('2 / 5', { exact: true })).toBeVisible()

  // Cleared: no limit, the header shows the count alone.
  await chooseColumnAction(page, next, 'Set limit')
  await limitField(page).fill('')
  await button(page, 'Save').click()
  await expect(limitField(page)).toBeHidden()
  await expect(next.getByText('2', { exact: true })).toBeVisible()
  await expect(next.getByText('2 / 5', { exact: true })).toHaveCount(0)
  await expect.poll(() => readSavedDoing(page)).toEqual({ name: 'Next', cardLimit: null })
  await reloadColumnBoard(page)
  await expect(next.getByText('2', { exact: true })).toBeVisible()
  expect(await readSavedDoing(page)).toEqual({ name: 'Next', cardLimit: null })
})

test('test_AC_6_escape_closes_the_rename_and_limit_forms_and_saves_nothing', async ({ page }) => {
  await openColumnBoard(page, ROWS)
  const doing = findColumnRegion(page, 'Doing')

  await chooseColumnAction(page, doing, 'Rename column')
  await renameField(page).fill('Not kept')
  await renameField(page).press('Escape')
  await expect(findColumnWithOpenField(page, 'Column name')).toHaveCount(0)
  await expect(findColumnHeadings(page)).toHaveText(['Todo', 'Doing'])
  await expect(actionsOf(page, 'Doing')).toBeFocused()

  await chooseColumnAction(page, doing, 'Set limit')
  await limitField(page).fill('7')
  await limitField(page).press('Escape')
  await expect(limitField(page)).toBeHidden()
  await expect(doing.getByText('2', { exact: true })).toBeVisible()
  await expect(actionsOf(page, 'Doing')).toBeFocused()
  expect(await readSavedDoing(page)).toEqual({ name: 'Doing', cardLimit: null })
})
