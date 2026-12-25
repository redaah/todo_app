import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './global-theme.css'
import { LanesApp } from './lanes-app'
import { LANES_DATABASE_NAME } from './services/database'
import { formatLocalDate } from './services/local-dates'
import { showStartupFailure } from './show-startup-failure'
import { startLanesSession } from './start-lanes-session'

function findRootElement(): HTMLElement {
  const rootElement = document.getElementById('root')
  if (rootElement === null) {
    throw new Error('index.html is missing the #root element')
  }
  return rootElement
}

async function startLanesApp(): Promise<void> {
  const rootElement = findRootElement()
  try {
    const database = await startLanesSession(LANES_DATABASE_NAME, formatLocalDate(new Date()))
    createRoot(rootElement).render(
      <StrictMode>
        <LanesApp database={database} />
      </StrictMode>,
    )
  } catch (error: unknown) {
    showStartupFailure(rootElement, error)
  }
}

void startLanesApp()
