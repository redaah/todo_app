import 'fake-indexeddb/auto'
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom has no HTMLDialogElement.showModal/close: showModal sets `open`; close removes it
// and fires `close`, like a browser. The shared dialogs (F1, F2, F6) rely on this.
// Node-environment suites (site-publishing/) have no HTMLDialogElement at all.
if (
  typeof HTMLDialogElement !== 'undefined' &&
  typeof HTMLDialogElement.prototype.showModal !== 'function'
) {
  HTMLDialogElement.prototype.showModal = function showModalInJsdom(this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function closeInJsdom(this: HTMLDialogElement) {
    if (!this.open) return
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
}

afterEach(() => {
  cleanup()
})
