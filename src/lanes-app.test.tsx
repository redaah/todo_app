import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LanesApp } from './lanes-app'

describe('LanesApp', () => {
  it('shows the product name as the page heading', () => {
    render(<LanesApp />)

    expect(screen.getByRole('heading', { level: 1, name: 'Lanes' })).toBeInTheDocument()
  })
})
