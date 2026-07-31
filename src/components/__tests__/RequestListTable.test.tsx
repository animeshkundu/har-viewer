/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RequestListTable } from '../RequestListTable'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry, mockJsEntry } from '../../test/mocks/har-data'

vi.mock('../../store/useHarStore')
// RequestRow now composes the WaterfallBar for its entry (rendered inside
// the row, not in a parallel list). The mock forwards `waterfallBar` so
// these existing per-entry count assertions still hold true for the new
// composition.
vi.mock('../RequestRow', () => ({
  RequestRow: ({ entry, onClick, waterfallBar }: any) => (
    <div data-testid="request-row" onClick={onClick}>
      {entry.request.url}
      {waterfallBar}
    </div>
  ),
}))
vi.mock('../WaterfallBar', () => ({
  WaterfallBar: () => <div data-testid="waterfall-bar">Waterfall</div>,
}))

describe('RequestListTable', () => {
  const mockSetSelectedEntry = vi.fn()

  beforeEach(() => {
    mockSetSelectedEntry.mockClear()
  })

  it('should show empty state when no entries', () => {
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

    render(<RequestListTable />)
    expect(screen.getByText('No requests found')).toBeInTheDocument()
  })

  it('should render table headers when entries exist', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: null,
      filteredEntries: [mockEntry, mockJsEntry],
      statistics: {
        totalRequests: 2,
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

  render(<RequestListTable />)
  expect(screen.getByText('Name')).toBeInTheDocument()
  expect(screen.getByText('Status')).toBeInTheDocument()
  expect(screen.getByText('Method')).toBeInTheDocument()
  expect(screen.getByText('Domain')).toBeInTheDocument()
  expect(screen.getByText('Size')).toBeInTheDocument()
  expect(screen.getByText('Time')).toBeInTheDocument()
  // column header 'Waterfall' may appear multiple times (header + bars), ensure at least one exists
  const waterfallHeaders = screen.getAllByText('Waterfall')
  expect(waterfallHeaders.length).toBeGreaterThanOrEqual(1)
  })

  it('should render RequestRow for each entry', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: null,
      filteredEntries: [mockEntry, mockJsEntry],
      statistics: {
        totalRequests: 2,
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

    render(<RequestListTable />)
    const requestRows = screen.getAllByTestId('request-row')
    expect(requestRows).toHaveLength(2)
  })

  it('should call setSelectedEntry when row is clicked', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: null,
      filteredEntries: [mockEntry],
      statistics: {
        totalRequests: 1,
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

    render(<RequestListTable />)
    const requestRow = screen.getByTestId('request-row')
    fireEvent.click(requestRow)
    expect(mockSetSelectedEntry).toHaveBeenCalledWith(mockEntry)
  })

  it('should render WaterfallBar for each entry', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: null,
      filteredEntries: [mockEntry, mockJsEntry],
      statistics: {
        totalRequests: 2,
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

    render(<RequestListTable />)
    const waterfallBars = screen.getAllByTestId('waterfall-bar')
    expect(waterfallBars).toHaveLength(2)
  })
})
