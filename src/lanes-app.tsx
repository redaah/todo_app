import type { ReactNode } from 'react'
import { OpenBoardProviders } from './app-providers'
import { FilteredColumnCardList, WiredBoardFilterBar } from './board-filter-wiring'
import { BackupButtons, BackupMessageBar, BackupProvider } from './components/backups'
import { BoardsShell } from './components/boards'
import { NoCardsMatchBanner } from './components/board-filters'
import { BoardCardOrderProvider } from './components/cards'
import { BoardColumnsView } from './components/columns'
import { LANES_EXPORT_RULES } from './lanes-export-rules'
import { LanesDatabaseProvider, type LanesDatabase } from './services/database'
import styles from './lanes-app.module.css'

/**
 * The whole app: database and backup providers, the boards shell with the backup buttons
 * and message bar in its top bar, and the open board's filter bar, banner and columns.
 */
export function LanesApp(props: { database: LanesDatabase }): ReactNode {
  return (
    <LanesDatabaseProvider database={props.database}>
      <BackupProvider rules={LANES_EXPORT_RULES}>
        <div className={styles.page}>
          <BoardsShell
            renderAppActions={({ hasBoards, focusBoardHeading }) => (
              <BackupButtons hasBoards={hasBoards} focusBoardHeading={focusBoardHeading} />
            )}
            renderAppMessages={() => <BackupMessageBar />}
            renderOpenBoard={(board) => (
              <OpenBoardProviders board={board}>
                <div className={styles.openBoard}>
                  <WiredBoardFilterBar />
                  <NoCardsMatchBanner />
                  <div className={styles.columnsArea}>
                    <BoardColumnsView
                      board={board}
                      renderColumnCards={(column, cardsInColumn) => (
                        <FilteredColumnCardList column={column} cardsInColumn={cardsInColumn} />
                      )}
                      wrapColumnsRow={(row, rows) => (
                        <BoardCardOrderProvider cards={rows.cards} columns={rows.columns}>
                          {row}
                        </BoardCardOrderProvider>
                      )}
                    />
                  </div>
                </div>
              </OpenBoardProviders>
            )}
          />
        </div>
      </BackupProvider>
    </LanesDatabaseProvider>
  )
}
