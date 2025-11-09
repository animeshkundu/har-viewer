import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RequestListView } from '../RequestListView'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')
vi.mock('../FilterControls', () => ({
  FilterControls: () => <div data-testid="filter-controls">Filters</div>,
}))
vi.mock('../RequestListTable', () => ({
  RequestListTable: () => <div data-testid="request-list-table">Table</div>,
}))

describe('RequestListView', () => {
  beforeEach(() => {
    vi.mocked(useHarStore).mockReturnValue({
      data: null,
      filename: '',
      isLoaded: false,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: null,
      filteredEntries: [],
      statistics: {
        totalRequests: 0,
        totalTransferred: 0,
        totalResourceSize: 0,
        pageLoadTime: 0,
        domContentLoadedTime: 0,
      },
      loadHarFile: vi.fn(),
      _setHarData: vi.fn(),
      setFilter: vi.fn(),
      setSelectedEntry: vi.fn(),
      clearHarData: vi.fn(),
    })
  })

  it('should render FilterControls component', () => {
    render(<RequestListView />)
    expect(screen.getByTestId('filter-controls')).toBeInTheDocument()
  })

  it('should render RequestListTable component', () => {
    render(<RequestListView />)
    expect(screen.getByTestId('request-list-table')).toBeInTheDocument()
  })
})
