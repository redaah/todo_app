import { afterEach, describe, expect, it, vi } from 'vitest'
import { STARTUP_FAILED_MESSAGE, showStartupFailure } from './show-startup-failure'

describe('showStartupFailure', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('replaces the page with one alert and logs the error', () => {
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const rootElement = document.createElement('div')
    rootElement.append(document.createElement('span'))
    const error = new Error('IndexedDB blocked')

    showStartupFailure(rootElement, error)

    expect(rootElement.children).toHaveLength(1)
    expect(rootElement.firstElementChild?.getAttribute('role')).toBe('alert')
    expect(rootElement.textContent).toBe(STARTUP_FAILED_MESSAGE)
    expect(errorLog).toHaveBeenCalledWith('Starting Lanes failed', error)
  })
})
