/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { RequestListTable } from '../RequestListTable'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry, mockJsEntry, mockCssEntry, mockHarData } from '../../test/mocks/har-data'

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

describe('RequestListTable ARIA grid + keyboard navigation', () => {
  const entries = [mockEntry, mockJsEntry, mockCssEntry]
  let setSelectedEntry: ReturnType<typeof vi.fn>

  beforeEach(() => {
    setSelectedEntry = vi.fn()
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ filteredEntries: entries, setSelectedEntry }))
    )
  })

  it('exposes a single unified ARIA grid with a columnheader row and one row per entry', () => {
    render(<RequestListTable />)

    const grid = screen.getByRole('grid', { name: /requests/i })
    expect(grid).toBeInTheDocument()

    const columnHeaders = screen.getAllByRole('columnheader')
    expect(screen.getAllByRole('row')[0]).toHaveAttribute('aria-rowindex', '1')
    const headerNames = columnHeaders.map((h) => h.textContent)
    expect(headerNames.some((t) => t?.includes('Name'))).toBe(true)
    expect(headerNames.some((t) => t?.includes('Status'))).toBe(true)
    expect(headerNames.some((t) => t?.includes('Method'))).toBe(true)
    expect(headerNames.some((t) => t?.includes('Domain'))).toBe(true)
    expect(headerNames.some((t) => t?.includes('Size'))).toBe(true)
    expect(headerNames.some((t) => t?.includes('Time'))).toBe(true)
    expect(headerNames.some((t) => t?.includes('Waterfall'))).toBe(true)

    const dataRows = screen.getAllByRole('row').filter((row) => row.getAttribute('aria-selected') !== null)
    expect(dataRows).toHaveLength(entries.length)
    dataRows.forEach((row) => {
      expect(row.querySelectorAll('[role="gridcell"]').length).toBeGreaterThan(0)
    })
  })

  it('renders exactly one waterfall visualization inside each row (not a parallel list)', () => {
    const { container } = render(<RequestListTable />)

    const dataRows = screen.getAllByRole('row').filter((row) => row.getAttribute('aria-selected') !== null)
    expect(dataRows).toHaveLength(entries.length)

    dataRows.forEach((row) => {
      const waterfallCell = row.querySelector('.request-col-waterfall')
      expect(waterfallCell).toBeTruthy()
      // The WaterfallBar itself renders a "h-6" timeline strip when there is
      // a non-zero log duration; assert it mounted as a descendant of the
      // row's waterfall cell (composition), not in a sibling list.
      expect(waterfallCell?.querySelector('.h-6')).toBeTruthy()
    })

    // No separate/parallel waterfall list outside the grid rows.
    const allWaterfalls = container.querySelectorAll('.request-col-waterfall .h-6')
    expect(allWaterfalls.length).toBe(entries.length)
  })

  it('supports ArrowDown/ArrowUp and j/k roving selection, Enter to confirm, and ARIA sort toggling', () => {
    render(<RequestListTable />)

    const grid = screen.getByRole('grid')

    fireEvent.keyDown(grid, { key: 'ArrowDown' })
    expect(setSelectedEntry).toHaveBeenLastCalledWith(entries[1])

    fireEvent.keyDown(grid, { key: 'j' })
    // focusedIndex only advances from local state; since the mock doesn't
    // feed selection back in, moving "down" again continues from index 1.
    expect(setSelectedEntry).toHaveBeenLastCalledWith(entries[2])

    fireEvent.keyDown(grid, { key: 'k' })
    expect(setSelectedEntry).toHaveBeenLastCalledWith(entries[1])

    fireEvent.keyDown(grid, { key: 'Enter' })
    expect(setSelectedEntry).toHaveBeenLastCalledWith(entries[1])

    const nameHeader = screen.getByRole('columnheader', { name: /name/i })
    expect(nameHeader).toHaveAttribute('aria-sort', 'none')
    fireEvent.click(nameHeader)
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
    fireEvent.click(nameHeader)
    expect(nameHeader).toHaveAttribute('aria-sort', 'descending')
  })

  it('moves DOM focus with roving keyboard navigation', async () => {
    render(<RequestListTable />)

    const rows = screen
      .getAllByRole('row')
      .filter((row) => row.getAttribute('aria-selected') !== null)
    rows[0].focus()
    fireEvent.keyDown(rows[0], { key: 'ArrowDown' })

    await waitFor(() => expect(document.activeElement).toBe(rows[1]))
  })

  it('sorts from the keyboard without opening request details', () => {
    render(<RequestListTable />)

    const nameHeader = screen.getByRole('columnheader', { name: /name/i })
    fireEvent.keyDown(nameHeader, { key: 'Enter' })

    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(setSelectedEntry).not.toHaveBeenCalled()
  })

  it('reflects aria-selected on the currently selected row', () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ filteredEntries: entries, selectedEntry: entries[1], setSelectedEntry }))
    )

    render(<RequestListTable />)

    const dataRows = screen.getAllByRole('row').filter((row) => row.getAttribute('aria-selected') !== null)
    const selected = dataRows.find((row) => row.getAttribute('aria-selected') === 'true')
    expect(selected).toBeTruthy()
    expect(selected?.textContent).toContain('app.js')
  })
})
