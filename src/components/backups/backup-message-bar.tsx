import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useBackupTransfer } from './backup-context'
import styles from './backups.module.css'

const SUCCESS_VISIBLE_MS = 6000

/**
 * One message under the top bar. Both live regions are always in the page (empty with no
 * message), so screen readers announce new text. Errors (`role="alert"`) stay until "Dismiss"
 * or the next export or import; success (`role="status"`) hides after 6 seconds, paused while
 * the pointer is over the bar or focus is inside it.
 */
export function BackupMessageBar(): ReactNode {
  const { message, dismissMessage, requestFocus } = useBackupTransfer()
  const [isPaused, setIsPaused] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)
  const isSuccess = message?.kind === 'success'

  useEffect(() => {
    if (!isSuccess || isPaused) return
    const timer = setTimeout(dismissMessage, SUCCESS_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [message, isSuccess, isPaused, dismissMessage])

  function dismissAndMoveFocus(): void {
    const focusWasInBar = barRef.current?.contains(document.activeElement) ?? false
    dismissMessage()
    setIsPaused(false)
    if (focusWasInBar) requestFocus({ target: 'import' })
  }

  const kindClass =
    message === null ? styles.barEmpty : isSuccess ? styles.barSuccess : styles.barError
  return (
    <div
      ref={barRef}
      className={`${styles.bar} ${kindClass}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      {message !== null && (
        <svg className={styles.barIcon} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" />
          <path d={isSuccess ? 'M5.5 8.2 7.2 10l3.3-3.6' : 'M8 4.5v4M8 11h.01'} />
        </svg>
      )}
      <div role="status" className={styles.barText}>
        {isSuccess ? message.text : null}
      </div>
      <div role="alert" className={styles.barText}>
        {message?.kind === 'error' ? message.text : null}
      </div>
      {message !== null && (
        <button
          type="button"
          className={styles.dismissButton}
          aria-label="Dismiss"
          title="Dismiss"
          onClick={dismissAndMoveFocus}
        >
          <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      )}
    </div>
  )
}
