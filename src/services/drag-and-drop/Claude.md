# src/services/drag-and-drop/

The board's drag and drop, on dnd-kit (`@dnd-kit/core`, `sortable`, `utilities`). No product
rules and no copy: features pass their own words and decide what a drop means.

## Files

- `index.ts` — public API: `BoardDragContext`, `useRegisterBoardDragKind`,
  `useIsInsideBoardDragOverlay`, `useBoardSortableItem`, `useBoardDropZone`,
  `readSortableItemStyle`, `useBoardDragMonitor`, `createSortableAnnouncements` (+
  `SortableMoveCopy` type), `toBoardDragId`, `readBoardDragItemData`, `BoardDropTargetData`
  (type), plus dnd-kit's `SortableContext`, `horizontalListSortingStrategy`,
  `verticalListSortingStrategy`, `arrayMove`
- `board-drag-context.tsx` — the one `DndContext`: sensors (mouse or pen 4px, touch 200ms
  hold, keyboard), auto-scroll edge band (5% sideways, 20% up/down), default screen-reader
  instructions, the one overlay portalled to `<body>`
- `board-drag-kind-registry.tsx` — each drag kind registers its overlay and announcements
  (`useRegisterBoardDragKind`); `useIsInsideBoardDragOverlay` tells items they are drawn in
  the lifted copy (draw plain faces there)
- `board-collision-detection.ts` — `detectBoardCollisions`: columns by closest centre; cards by
  the pointer (or the lifted card's centre on keyboard), a card beats a list, nothing outside
  the lists (a drop there cancels)
- `board-keyboard-coordinates.ts` — `boardKeyboardCoordinates`: columns use dnd-kit's sortable
  keys; cards step up/down in a column and left/right to the nearest column (same position,
  or the end)
- `board-mouse-pointer-sensor.ts` — `BoardMousePointerSensor`: dnd-kit's pointer sensor for
  mouse and pen only (touch stays with the TouchSensor and its hold)
- `board-keyboard-sensor.ts` — dnd-kit's keyboard sensor that keeps keys pressed right after
  a pick up (dnd-kit only starts listening a timer tick later and would drop them)
- `board-drag-items.ts` — `BoardDragKind` ('column' | 'card'), `BoardDropTargetKind` (adds
  'card-list'), `BoardDropTargetData` / `BoardDragItemData` (`kind`, `itemId`, `label`,
  `parentId`), drag ids `${kind}:${itemId}`
- `use-board-sortable-item.ts` — `useSortable` that is no drop target for other kinds;
  optional `{ isDragDisabled }` stops pick-ups (cards while a board filter is active)
- `use-board-drop-zone.ts` — `useDroppable` (a column's card list) that ignores other kinds
- `use-board-drag-monitor.ts` — `useDndMonitor` filtered to one kind; registers once, so it
  hears each step before the announcements do
- `board-drag-announcements.ts` — builds dnd-kit announcements from a feature's copy

## Used by

- `components/columns/` (column reorder, kind 'column'), `components/cards/` (card moves,
  kind 'card', drop zones 'card-list').

## Conventions

- Every draggable carries `BoardDragItemData`; each feature listens only to its own kind.
- The list keeps its order during a drag; the feature reorders on drop, then saves.
- The overlay is `aria-hidden`: the dnd-kit live region (`role="status"`) speaks.
