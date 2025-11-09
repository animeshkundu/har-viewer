/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RawJsonTab } from '../../tabs/RawJsonTab'
import { useHarStore } from '../../../store/useHarStore'
import { mockHarData } from '../../../test/mocks/har-data'

vi.mock('../../../store/useHarStore')
vi.mock('@uiw/react-json-view', () => ({
  default: ({ value }: any) => <div data-testid="json-view">{JSON.stringify(value)}</div>,
}))

describe('RawJsonTab', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })
  it('renders no data when rawData is null', () => {
    const state = {
      selectedEntry: null,
      filteredEntries: [],
      getEntryById: () => null,
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<RawJsonTab />)

    // Raw JSON view should render a JSON string with null data OR show no data
    const maybePre = screen.queryByTestId('raw-json-pre')
    if (maybePre) {
      const text = maybePre.textContent || ''
      expect(text.includes('null') || text.includes('"data":null')).toBe(true)
    } else {
      // fallback: there may be a simple 'No data available' message
      expect(screen.getByText('No data available') || screen.getByText(/null/)).toBeTruthy()
    }
  })

  it('should show no data message when harData is null', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: false,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<RawJsonTab />)
    expect(screen.getByText('No data available')).toBeInTheDocument()
  })

  it('should render JSON view when data exists', () => {
    const state = {
      data: mockHarData,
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

    render(<RawJsonTab />)
    expect(screen.getByTestId('json-view')).toBeInTheDocument()
  })

  it('should pass har data to JsonView', () => {
    const state = {
      data: mockHarData,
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

    render(<RawJsonTab />)
    const jsonView = screen.getByTestId('json-view')
    expect(jsonView.textContent).toContain('log')
  })
})
