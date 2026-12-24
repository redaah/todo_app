import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './global-theme.css'
import { LanesApp } from './lanes-app'
import { openLanesDatabase } from './services/database'

function findRootElement(): HTMLElement {
  const rootElement = document.getElementById('root')
  if (rootElement === null) {
    throw new Error('index.html is missing the #root element')
  }
  return rootElement
}

async function startLanesApp(): Promise<void> {
  await openLanesDatabase()
  createRoot(findRootElement()).render(
    <StrictMode>
      <LanesApp />
    </StrictMode>,
  )
}

void startLanesApp()
