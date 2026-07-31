/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RequestListTable } from '../RequestListTable'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry, mockHarData, mockHarDataNoPages } from '../../test/mocks/har-data'

vi.mock('../../store/useHarStore')

function mockState(overrides: Record<string, unknown> = {}) {
  return {
    data: mockHarData,
    filename: 'test.har',
    isLoaded: true,
    viewFilters: { resourceType: 'all', searchText: '', showErrorsOnly: false },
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
    ...overrides,
  }
}

describe('RequestListTable empty states', () => {
  beforeEach(() => {
    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(mockState()))
  })

  it('shows "No requests found" with filtered-zero messaging when a valid HAR has entries but filters hide them all', () => {
    const setFilter = vi.fn()
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(
        mockState({
          data: { ...mockHarData, log: { ...mockHarData.log, entries: [mockEntry] } },
          filteredEntries: [],
          setFilter,
        })
      )
    )

    render(<RequestListTable />)

    expect(screen.getByText('No requests found')).toBeInTheDocument()
    expect(screen.getByText(/no requests match the current filters/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }))
    expect(setFilter).toHaveBeenCalledWith({
      resourceType: 'all',
      searchText: '',
      showErrorsOnly: false,
    })
  })

  it('shows "No requests found" with distinct messaging for a genuinely empty HAR file', () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(
        mockState({
          data: mockHarDataNoPages.log.entries.length === 0 ? mockHarDataNoPages : { ...mockHarDataNoPages, log: { ...mockHarDataNoPages.log, entries: [] } },
          filteredEntries: [],
        })
      )
    )

    render(<RequestListTable />)

    expect(screen.getByText('No requests found')).toBeInTheDocument()
    expect(screen.getByText(/this har file has no captured network requests/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /clear filters/i })).not.toBeInTheDocument()
  })

  it('keeps a filtered-out selection visible as inspector context', () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(
        mockState({
          data: { ...mockHarData, log: { ...mockHarData.log, entries: [mockEntry] } },
          filteredEntries: [],
          selectedEntry: mockEntry,
        })
      )
    )

    render(<RequestListTable />)

    expect(screen.getByText(/selected request hidden by filter/i)).toBeInTheDocument()
  })
})
