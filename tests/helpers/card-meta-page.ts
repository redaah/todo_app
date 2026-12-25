import { expect, type Locator, type Page } from '@playwright/test'
import { readLanesRows, type LanesRow } from './lanes-indexeddb'

// Page-level steps for the due date and checklist specs (F9).

/** 11:00 on 2026-03-10 in New York (EDT, UTC-4): today '2026-03-10' with
 *  `test.use({ timezoneId: 'America/New_York' })`, whatever the machine's own zone. */
export const NEW_YORK_TODAY_MOMENT = new Date('2026-03-10T16:00:00Z')

/** The `<li>` of a card in any card list, found by CSS so it still works while the modal
 *  editor makes the board inert (role queries skip inert content). The meta row is inside it. */
export function findCardListItem(page: Page, cardTitle: string): Locator {
  return page.locator('ol[aria-label^="Cards in "] li').filter({ hasText: cardTitle })
}

/** The editor's native date input, labelled 'Due date'. */
export function findDueDateField(editor: Locator): Locator {
  return editor.getByLabel('Due date', { exact: true })
}

/** The editor's checklist `<section>` (a region named by its 'Checklist' heading). */
export function findChecklistSection(editor: Locator): Locator {
  return editor.getByRole('region', { name: 'Checklist', exact: true })
}

/** Types into 'Checklist item' and clicks "Add item"; waits for the new checkbox. */
export async function addChecklistItemInEditor(editor: Locator, text: string): Promise<void> {
  const checklist = findChecklistSection(editor)
  await checklist.getByRole('textbox', { name: 'Checklist item', exact: true }).fill(text)
  await checklist.getByRole('button', { name: 'Add item', exact: true }).click()
  await expect(checklist.getByRole('checkbox', { name: text, exact: true })).toBeVisible()
}

/** The saved checklist rows of one card, by position. */
export async function readSavedChecklist(page: Page, cardId: string): Promise<LanesRow[]> {
  return (await readLanesRows(page, 'checklistItems'))
    .filter((item) => item.cardId === cardId)
    .sort((left, right) => Number(left.position) - Number(right.position))
}

/** The browser's current moment as an ISO string (checks that the fixed clock survived). */
export async function readBrowserNow(page: Page): Promise<string> {
  return page.evaluate(() => new Date().toISOString())
}
