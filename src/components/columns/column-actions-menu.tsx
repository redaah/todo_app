import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useBoardDragMonitor } from '../../services/drag-and-drop'
import columnStyles from './board-column.module.css'
import styles from './column-actions-menu.module.css'

export type ColumnAction = 'rename' | 'limit' | 'delete'

const MENU_ITEMS: { action: ColumnAction; label: string }[] = [
  { action: 'rename', label: 'Rename column' },
  { action: 'limit', label: 'Set limit' },
  { action: 'delete', label: 'Delete column' },
]

/**
 * The 'Column actions' button and its popup menu. Arrows move (wrapping), Home/End jump,
 * Escape closes and refocuses the button, Tab or a click outside closes. Choosing an item
 * closes the menu and focuses the button first, so a dialog opened next returns focus there.
 */
export function ColumnActionsMenu(props: {
  columnId: string
  onChoose: (action: ColumnAction) => void
}): ReactNode {
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const isOpen = focusIndex !== null

  useBoardDragMonitor('column', { onDragStart: () => setFocusIndex(null) })

  useEffect(() => {
    if (focusIndex === null) return
    itemRefs.current[focusIndex]?.focus()
  }, [focusIndex])

  useEffect(() => {
    if (!isOpen) return
    function closeOnOutsidePress(event: PointerEvent): void {
      const target = event.target as Node
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return
      setFocusIndex(null)
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [isOpen])

  function closeAndFocusButton(): void {
    setFocusIndex(null)
    buttonRef.current?.focus()
  }

  function moveFocusInMenu(event: KeyboardEvent<HTMLDivElement>): void {
    const lastIndex = MENU_ITEMS.length - 1
    const current = focusIndex ?? 0
    const nextIndexByKey: Record<string, number> = {
      ArrowDown: current === lastIndex ? 0 : current + 1,
      ArrowUp: current === 0 ? lastIndex : current - 1,
      Home: 0,
      End: lastIndex,
    }
    if (event.key in nextIndexByKey) {
      event.preventDefault()
      setFocusIndex(nextIndexByKey[event.key] ?? 0)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      closeAndFocusButton()
    } else if (event.key === 'Tab') {
      setFocusIndex(null)
    }
  }

  return (
    <div className={styles.menuAnchor}>
      <button
        ref={buttonRef}
        type="button"
        className={columnStyles.iconButton}
        aria-label="Column actions"
        title="Column actions"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        data-column-actions={props.columnId}
        onClick={() => setFocusIndex(isOpen ? null : 0)}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
          event.preventDefault()
          setFocusIndex(event.key === 'ArrowDown' ? 0 : MENU_ITEMS.length - 1)
        }}
      >
        <svg className={columnStyles.icon} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8h.01M8 8h.01M13 8h.01" />
        </svg>
      </button>
      {isOpen && (
        <div ref={menuRef} role="menu" className={styles.menu} onKeyDown={moveFocusInMenu}>
          {MENU_ITEMS.map((item, index) => [
            item.action === 'delete' && (
              <div key="divider" role="separator" className={styles.menuDivider} />
            ),
            <button
              key={item.action}
              ref={(element) => {
                itemRefs.current[index] = element
              }}
              type="button"
              role="menuitem"
              tabIndex={index === focusIndex ? 0 : -1}
              className={item.action === 'delete' ? styles.menuItemDanger : styles.menuItem}
              onClick={() => {
                closeAndFocusButton()
                props.onChoose(item.action)
              }}
            >
              {item.label}
            </button>,
          ])}
        </div>
      )}
    </div>
  )
}
