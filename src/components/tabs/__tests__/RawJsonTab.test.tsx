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

  it('should show no data message when harData is null', () => {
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

    render(<RawJsonTab />)
    expect(screen.getByText('No data available')).toBeInTheDocument()
  })

  it('should render JSON view when data exists', () => {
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

    render(<RawJsonTab />)
    expect(screen.getByTestId('json-view')).toBeInTheDocument()
  })

  it('should pass har data to JsonView', () => {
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

    render(<RawJsonTab />)
    const jsonView = screen.getByTestId('json-view')
    expect(jsonView.textContent).toContain('log')
  })
})
