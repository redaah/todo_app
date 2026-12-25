import { expect, type Page } from '@playwright/test'

// Today for every e2e test, so the sample board's dates are fixed.
const E2E_TODAY = new Date('2026-03-10T12:00:00')

/** Fixes the browser clock (E2E_TODAY unless a moment is given), opens '/', and waits for
 *  the open board's heading. Pass an explicit UTC moment ('...Z') with `test.use({ timezoneId })`
 *  when the test's local day must not depend on the machine running Playwright. */
export async function openLanesAppOnBoard(
  page: Page,
  boardName: string,
  fixedTime: Date = E2E_TODAY,
): Promise<void> {
  await page.clock.setFixedTime(fixedTime)
  await page.goto('/')
  await expectOpenBoard(page, boardName)
}

/** The board heading and the switcher both show this board as the open one. */
export async function expectOpenBoard(page: Page, boardName: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 2, name: boardName, exact: true })).toBeVisible()
  const switcher = page.getByRole('combobox', { name: 'Board', exact: true })
  await expect(switcher.locator('option:checked')).toHaveText(boardName)
}
