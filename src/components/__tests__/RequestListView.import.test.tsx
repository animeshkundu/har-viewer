import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('../FilterControls', () => ({ FilterControls: () => <div data-testid="filters" /> }))
vi.mock('../RequestListTable', () => ({ RequestListTable: () => <div data-testid="table" /> }))

describe('RequestListView import coverage', () => {
  it('dynamically imports and renders', async () => {
    const mod = await import('../../components/RequestListView')
    const { RequestListView } = mod
    render(<RequestListView />)
    expect(screen.getByTestId('filters')).toBeInTheDocument()
    expect(screen.getByTestId('table')).toBeInTheDocument()
  })
})
