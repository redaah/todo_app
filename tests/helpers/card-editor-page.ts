import { expect, type Locator, type Page } from '@playwright/test'
import { findCardTile } from './card-drag-gestures'
import { readLanesRows, type LanesRow } from './lanes-indexeddb'

// Page-level steps for the card editor specs (F4). Scope every editor control to the dialog.

/** The open card editor: `<dialog>` named by its "Edit card" heading. */
export function findCardEditor(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Edit card', exact: true })
}

/** Clicks the card's tile and waits for the editor. */
export async function openCardEditorByClick(page: Page, cardTitle: string): Promise<Locator> {
  await findCardTile(page, cardTitle).click()
  const editor = findCardEditor(page)
  await expect(editor).toBeVisible()
  return editor
}

/** The editor's Title and Description fields and its footer buttons. */
export function findCardEditorParts(editor: Locator) {
  return {
    titleField: editor.getByRole('textbox', { name: 'Title', exact: true }),
    descriptionField: editor.getByRole('textbox', { name: 'Description', exact: true }),
    saveButton: editor.getByRole('button', { name: 'Save', exact: true }),
    cancelButton: editor.getByRole('button', { name: 'Cancel', exact: true }),
    closeButton: editor.getByRole('button', { name: 'Close', exact: true }),
  }
}

/** One saved card row by id (undefined when missing). */
export async function readSavedCard(page: Page, cardId: string): Promise<LanesRow | undefined> {
  return (await readLanesRows(page, 'cards')).find((card) => card.id === cardId)
}
