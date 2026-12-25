import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
  type SyntheticEvent,
} from 'react'

/** The element that has focus now, so a dialog can give focus back when it closes. */
function findFocusedElement(): HTMLElement | null {
  return document.activeElement instanceof HTMLElement ? document.activeElement : null
}

export interface ModalDialogControls {
  dialogRef: RefObject<HTMLDialogElement | null>
  /** Call for Cancel buttons: runs onCancel and gives focus back to the opener on close. */
  cancelDialog: () => void
  dialogEventProps: {
    onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void
    onKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => void
  }
}

/**
 * Shared behaviour of every in-page dialog: showModal() on mount, focus on `initialFocusRef`,
 * Escape (native cancel event, plus keydown for jsdom) and Cancel call `onCancel` and return
 * focus to the element focused before the dialog opened. close() on unmount never calls onCancel.
 */
export function useModalDialog(
  onCancel: () => void,
  initialFocusRef: RefObject<HTMLElement | null>,
): ModalDialogControls {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const wasCancelledRef = useRef(false)
  // Read once, on the first render, before the dialog takes focus (StrictMode remounts).
  const [opener] = useState(findFocusedElement)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return
    if (!dialog.open) dialog.showModal()
    initialFocusRef.current?.focus()
    return () => {
      if (dialog.open) dialog.close()
      if (wasCancelledRef.current) opener?.focus()
    }
  }, [opener, initialFocusRef])

  function cancelDialog(): void {
    wasCancelledRef.current = true
    onCancel()
  }

  return {
    dialogRef,
    cancelDialog,
    dialogEventProps: {
      onCancel: (event) => {
        event.preventDefault()
        cancelDialog()
      },
      onKeyDown: (event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        cancelDialog()
      },
    },
  }
}
