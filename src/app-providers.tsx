import type { ReactNode } from 'react'
import { WiredBoardFilterProvider } from './board-filter-wiring'
import {
  CardEditorProvider,
  CardTileLabelsProvider,
  CardTileMetaProvider,
} from './components/cards'
import {
  BoardChecklistProgressProvider,
  CardChecklistEditor,
  CardChecklistProgress,
} from './components/checklists'
import { BoardDueDatesProvider, CardDueDateBadge, CardDueDateField } from './components/due-dates'
import { BoardLabelsProvider, CardLabelChips, CardLabelPicker } from './components/labels'
import type { Board } from './services/database'

/**
 * Every provider the open board's content needs, in dependency order: labels, due dates,
 * checklist progress, filter, then the card tile and card editor slots filled by the
 * labels, due-dates and checklists components. Keyed by board id, so switching boards resets.
 */
export function OpenBoardProviders(props: { board: Board; children: ReactNode }): ReactNode {
  const { board } = props
  return (
    <BoardLabelsProvider key={board.id} boardId={board.id}>
      <BoardDueDatesProvider boardId={board.id}>
        <BoardChecklistProgressProvider boardId={board.id}>
          <WiredBoardFilterProvider boardId={board.id}>
            <CardTileLabelsProvider
              renderCardLabels={(labelIds, textId) => (
                <CardLabelChips labelIds={labelIds} textId={textId} />
              )}
            >
              <CardTileMetaProvider
                renderCardMeta={(card, displayColumnId, textIds) => (
                  <>
                    <CardDueDateBadge
                      card={card}
                      displayColumnId={displayColumnId}
                      dueTextId={textIds.dueTextId}
                      overdueId={textIds.overdueId}
                    />
                    <CardChecklistProgress cardId={card.id} textId={textIds.progressTextId} />
                  </>
                )}
              >
                <CardEditorProvider
                  renderLabelPicker={(selectedLabelIds, onToggleLabel) => (
                    <CardLabelPicker
                      selectedLabelIds={selectedLabelIds}
                      onToggleLabel={onToggleLabel}
                    />
                  )}
                  renderEditorSections={({ cardId, draft, updateDraft }) => (
                    <>
                      <CardDueDateField
                        value={draft.dueDate}
                        onChange={(dueDate) => updateDraft({ dueDate })}
                      />
                      <CardChecklistEditor cardId={cardId} />
                    </>
                  )}
                >
                  {props.children}
                </CardEditorProvider>
              </CardTileMetaProvider>
            </CardTileLabelsProvider>
          </WiredBoardFilterProvider>
        </BoardChecklistProgressProvider>
      </BoardDueDatesProvider>
    </BoardLabelsProvider>
  )
}
