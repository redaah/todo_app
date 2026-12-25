import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { readColumnCardTitles } from './helpers/card-drag-gestures'
import { findColumnRegion } from './helpers/column-board-page'
import { expectOpenBoard, openLanesAppOnBoard } from './helpers/open-lanes-app'

// AC-6: export the sample board with an extra card, then restore it in a fresh browser
// context (its own empty IndexedDB, seeded with the plain sample board on first load).
// The clock is fixed at 2026-03-10 12:00 local, so the file name's date is known.

async function addCardToBacklog(page: Page, title: string) {
  const backlog = findColumnRegion(page, 'Backlog')
  const titleField = backlog.getByRole('textbox', { name: 'Card title', exact: true })
  await titleField.fill(title)
  await titleField.press('Enter')
  await expect.poll(() => readColumnCardTitles(page, 'Backlog')).toContain(title)
}

test('test_AC_6_exported_file_restores_the_added_card_in_a_fresh_browser', async ({
  page,
  browser,
}) => {
  await openLanesAppOnBoard(page, 'Product launch')
  await addCardToBacklog(page, 'Imported card')

  const downloadStarted = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const download = await downloadStarted
  expect(download.suggestedFilename()).toMatch(/^lanes-backup-\d{4}-\d{2}-\d{2}\.json$/)
  expect(download.suggestedFilename()).toBe('lanes-backup-2026-03-10.json')
  const backupPath = test.info().outputPath('backup.json')
  await download.saveAs(backupPath)
  await expect(page.getByRole('status').filter({ hasText: 'Backup exported.' })).toBeVisible()
  const savedFile = JSON.parse(await readFile(backupPath, 'utf8'))
  expect(savedFile).toMatchObject({ format: 'lanes-export', version: 1 })

  const projectOptions = test.info().project.use
  const freshContext = await browser.newContext({
    ...projectOptions,
    baseURL: projectOptions.baseURL,
  })
  try {
    const freshPage = await freshContext.newPage()
    await openLanesAppOnBoard(freshPage, 'Product launch')
    expect(await readColumnCardTitles(freshPage, 'Backlog')).not.toContain('Imported card')

    const chooserOpened = freshPage.waitForEvent('filechooser')
    await freshPage.getByRole('button', { name: 'Import', exact: true }).click()
    await (await chooserOpened).setFiles(backupPath)
    const dialog = freshPage.getByRole('dialog', {
      name: 'Replace your 1 board with 1 board from the file?',
      exact: true,
    })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
    await dialog.getByRole('button', { name: 'Replace', exact: true }).click()

    await expect(dialog).toBeHidden()
    await expectOpenBoard(freshPage, 'Product launch')
    await expect.poll(() => readColumnCardTitles(freshPage, 'Backlog')).toContain('Imported card')
    await expect(
      freshPage.getByRole('status').filter({ hasText: 'Backup imported: 1 board.' }),
    ).toBeVisible()
  } finally {
    await freshContext.close()
  }
})
