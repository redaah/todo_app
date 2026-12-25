export const STARTUP_FAILED_MESSAGE =
  "Lanes couldn't open its storage in this browser. Private windows and blocked site data can cause this. Reload to try again."

/** Replaces a blank page with a plain message when the app cannot start (e.g. IndexedDB blocked). */
export function showStartupFailure(rootElement: HTMLElement, error: unknown): void {
  console.error('Starting Lanes failed', error)
  const message = document.createElement('p')
  message.setAttribute('role', 'alert')
  message.style.margin = '2rem'
  message.textContent = STARTUP_FAILED_MESSAGE
  rootElement.replaceChildren(message)
}
