import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RequestListView } from '../RequestListView'

vi.mock('../FilterControls', () => ({ FilterControls: () => <div data-testid="filters" /> }))
vi.mock('../RequestListTable', () => ({ RequestListTable: () => <div data-testid="table" /> }))

describe('RequestListView basic render', () => {
  it('renders filter controls and table', () => {
    render(<RequestListView />)
    expect(screen.getByTestId('filters')).toBeInTheDocument()
    expect(screen.getByTestId('table')).toBeInTheDocument()
  })
})
