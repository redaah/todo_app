import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { createElement } from 'react'
import { vi } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type LanesDatabase } from '../../services/database'

// Test setup only (F6 integration tests): a fresh database per test, a fixed local "today"
// (2026-03-10 12:00, only Date is faked so waits still run), the app, and file picks.
let databaseName = ''

export async function startBackupTest(): Promise<LanesDatabase> {
  vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true })
  vi.setSystemTime(new Date(2026, 2, 10, 12, 0, 0))
  databaseName = `lanes-test-${crypto.randomUUID()}`
  return openLanesDatabase(databaseName)
}

export async function endBackupTest(database: LanesDatabase): Promise<void> {
  cleanup()
  vi.useRealTimers()
  database.close()
  await Dexie.delete(databaseName)
}

/** Renders the app and waits until its "Import" button is there. */
export async function renderLanesAppForBackup(database: LanesDatabase): Promise<HTMLElement> {
  render(createElement(LanesApp, { database }))
  return screen.findByRole('button', { name: 'Import' })
}

/** Picks a file in the hidden import input, as the system file picker would. */
export function pickImportFile(text: string, fileName = 'backup.json'): void {
  const file = new File([text], fileName, { type: 'application/json' })
  fireEvent.change(screen.getByTestId('import-file-input'), { target: { files: [file] } })
}

/**
 * Counts how often the app sets the import input's value to '' (the reset that lets the same
 * file be picked twice). jsdom never fills a file input's value, so only the setter shows it.
 * Wraps the current setter, React's own or the prototype's, and keeps it working.
 */
export function countImportInputResets(): () => number {
  const input = screen.getByTestId('import-file-input')
  const original =
    Object.getOwnPropertyDescriptor(input, 'value') ??
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
  if (!original?.set || !original.get) throw new Error('input value has no setter')
  const { get, set } = original
  let resets = 0
  Object.defineProperty(input, 'value', {
    configurable: true,
    get() {
      return get.call(this)
    },
    set(next: string) {
      if (next === '') resets += 1
      set.call(this, next)
    },
  })
  return () => resets
}

/** The open replace dialog and its two buttons. */
export async function findReplaceDialog(title: string) {
  const dialog = await screen.findByRole('dialog', { name: title })
  return {
    dialog,
    cancelButton: within(dialog).getByRole('button', { name: 'Cancel' }),
    replaceButton: within(dialog).getByRole('button', { name: 'Replace' }),
  }
}

/** Waits until the board heading shows this board, then returns the switcher's state. */
export async function findShownOpenBoard(boardName: string) {
  const heading = await screen.findByRole('heading', { level: 2, name: boardName })
  const switcher = screen.getByRole('combobox', { name: 'Board' }) as HTMLSelectElement
  return {
    heading,
    selectedOption: switcher.selectedOptions[0]?.textContent,
    optionNames: Array.from(switcher.options).map((option) => option.textContent),
  }
}

/**
 * Waits for a message with exactly this text (no extra full stop) and checks that it sits
 * in an element with the given live role ('alert' for errors, 'status' for success).
 */
export async function findAnnouncement(text: string, role: 'alert' | 'status') {
  const message = await screen.findByText(text)
  const liveRegion = message.closest(`[role="${role}"]`)
  if (!liveRegion) throw new Error(`"${text}" is not inside a role="${role}" element`)
  return liveRegion as HTMLElement
}
