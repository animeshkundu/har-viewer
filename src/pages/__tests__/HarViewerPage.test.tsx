import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HarViewerPage } from '../HarViewerPage'

vi.mock('../../components/RequestListView', () => ({
  RequestListView: () => <div data-testid="request-list">Request List</div>,
}))
vi.mock('../../components/DetailPane', () => ({
  DetailPane: () => <div data-testid="detail-pane">Detail</div>,
}))

describe('HarViewerPage', () => {
  it('renders main sections', () => {
    render(<HarViewerPage />)
    expect(screen.getByTestId('request-list')).toBeInTheDocument()
    expect(screen.getByTestId('detail-pane')).toBeInTheDocument()
  })
})
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HarViewerPage } from '../HarViewerPage'
import { useHarStore } from '../../store/useHarStore'
import { mockHarData } from '../../test/mocks/har-data'

vi.mock('../../store/useHarStore')
vi.mock('../../components/HeaderBar', () => ({
  HeaderBar: () => <div data-testid="header-bar">Header</div>,
}))
vi.mock('../../components/SummaryStats', () => ({
  SummaryStats: () => <div data-testid="summary-stats">Stats</div>,
}))
vi.mock('../../components/RequestListView', () => ({
  RequestListView: () => <div data-testid="request-list">Requests</div>,
}))
vi.mock('../../components/DetailPane', () => ({
  DetailPane: () => <div data-testid="detail-pane">Details</div>,
}))

describe('HarViewerPage', () => {
  beforeEach(() => {
    vi.mocked(useHarStore).mockReturnValue({
      data: mockHarData,
      filename: 'test.har',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: null,
      filteredEntries: mockHarData.log.entries,
      statistics: {
        totalRequests: 4,
        totalTransferred: 1000,
        totalResourceSize: 2000,
        pageLoadTime: 1000,
        domContentLoadedTime: 500,
      },
      loadHarFile: vi.fn(),
      _setHarData: vi.fn(),
      setFilter: vi.fn(),
      setSelectedEntry: vi.fn(),
      clearHarData: vi.fn(),
    })
  })

  it('should render all main components', () => {
    render(<HarViewerPage />)

    expect(screen.getByTestId('header-bar')).toBeInTheDocument()
    expect(screen.getByTestId('summary-stats')).toBeInTheDocument()
    expect(screen.getByTestId('request-list')).toBeInTheDocument()
    expect(screen.getByTestId('detail-pane')).toBeInTheDocument()
  })
})
