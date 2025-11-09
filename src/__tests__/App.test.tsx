import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../App'
import { useHarStore } from '../store/useHarStore'

vi.mock('../store/useHarStore')
vi.mock('../pages/HomePage', () => ({
  HomePage: () => <div data-testid="home-page">Home Page</div>,
}))
vi.mock('../pages/HarViewerPage', () => ({
  HarViewerPage: () => <div data-testid="har-viewer-page">HAR Viewer Page</div>,
}))

describe('App', () => {
  it('should render HomePage when not loaded', () => {
    const state = {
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
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<App />)
    expect(screen.getByTestId('home-page')).toBeInTheDocument()
    expect(screen.queryByTestId('har-viewer-page')).not.toBeInTheDocument()
  })

  it('should render HarViewerPage when loaded', () => {
    const state = {
      data: { log: { version: '1.2', creator: { name: 'test', version: '1.0' }, entries: [] } },
      filename: 'test.har',
      isLoaded: true,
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
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<App />)
    expect(screen.getByTestId('har-viewer-page')).toBeInTheDocument()
    expect(screen.queryByTestId('home-page')).not.toBeInTheDocument()
  })
})
