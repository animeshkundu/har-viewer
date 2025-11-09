import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DetailPane } from '../DetailPane'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry } from '../../test/mocks/har-data'

/* eslint-disable @typescript-eslint/no-explicit-any */
vi.mock('../../store/useHarStore')
vi.mock('../tabs/HeadersTab', () => ({
  HeadersTab: () => <div data-testid="headers-tab">Headers</div>,
}))
vi.mock('../tabs/ResponseTab', () => ({
  ResponseTab: () => <div data-testid="response-tab">Response</div>,
}))
vi.mock('../tabs/TimingsTab', () => ({
  TimingsTab: () => <div data-testid="timings-tab">Timings</div>,
}))
vi.mock('../tabs/QueryStringTab', () => ({
  QueryStringTab: () => <div data-testid="querystring-tab">Query String</div>,
}))
vi.mock('../tabs/PostDataTab', () => ({
  PostDataTab: () => <div data-testid="postdata-tab">Post Data</div>,
}))
vi.mock('../tabs/RawJsonTab', () => ({
  RawJsonTab: () => <div data-testid="rawjson-tab">Raw JSON</div>,
}))

describe('DetailPane', () => {
  const mockSetSelectedEntry = vi.fn()

  beforeEach(() => {
    mockSetSelectedEntry.mockClear()
  })

  it('should show empty state when no entry is selected', () => {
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
      setSelectedEntry: mockSetSelectedEntry,
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<DetailPane />)
    expect(screen.getByText('Select a request to view details')).toBeInTheDocument()
  })

  it('should render tabs when entry is selected', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: mockEntry,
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
      setSelectedEntry: mockSetSelectedEntry,
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<DetailPane />)
    expect(screen.getByRole('tab', { name: /headers/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /response/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /timings/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /raw json/i })).toBeInTheDocument()
  })

  it('should show query string tab when entry has query string', () => {
    const entryWithQuery = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        queryString: [{ name: 'param', value: 'value' }],
      },
    }

    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: entryWithQuery,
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
      setSelectedEntry: mockSetSelectedEntry,
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<DetailPane />)
    expect(screen.getByRole('tab', { name: /query string/i })).toBeInTheDocument()
  })

  it('should show post data tab when entry has post data', () => {
    const entryWithPostData = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        postData: {
          mimeType: 'application/json',
          text: '{"key":"value"}',
        },
      },
    }

    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: entryWithPostData,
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
      setSelectedEntry: mockSetSelectedEntry,
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<DetailPane />)
    expect(screen.getByRole('tab', { name: /post data/i })).toBeInTheDocument()
  })

  it('should call setSelectedEntry when close button is clicked', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: mockEntry,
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
      setSelectedEntry: mockSetSelectedEntry,
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<DetailPane />)
    const closeButton = screen.getByRole('button')
    fireEvent.click(closeButton)
    expect(mockSetSelectedEntry).toHaveBeenCalledWith(null)
  })

  it('should close on Escape key press', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: mockEntry,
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
      setSelectedEntry: mockSetSelectedEntry,
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<DetailPane />)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(mockSetSelectedEntry).toHaveBeenCalledWith(null)
  })

  it('should not show query string tab when no query string', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: mockEntry,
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
      setSelectedEntry: mockSetSelectedEntry,
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<DetailPane />)
    expect(screen.queryByRole('tab', { name: /query string/i })).not.toBeInTheDocument()
  })

  it('should not show post data tab when no post data', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: mockEntry,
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
      setSelectedEntry: mockSetSelectedEntry,
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<DetailPane />)
    expect(screen.queryByRole('tab', { name: /post data/i })).not.toBeInTheDocument()
  })
})
