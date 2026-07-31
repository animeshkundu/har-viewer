/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RequestListTable } from '../RequestListTable'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry, mockHarData } from '../../test/mocks/har-data'
import type { Entry } from '../../types/har'

vi.mock('../../store/useHarStore')

function makeEntries(count: number): Entry[] {
  return Array.from({ length: count }, (_, i) => ({
    ...mockEntry,
    _id: String(i),
    startedDateTime: new Date(Date.parse(mockEntry.startedDateTime) + i * 10).toISOString(),
    request: {
      ...mockEntry.request,
      url: `https://example.com/api/resource-${i}.json`,
    },
  }))
}

function mockState(overrides: Record<string, unknown> = {}) {
  return {
    data: mockHarData,
    filename: 'huge.har',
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

describe('RequestListTable virtualization', () => {
  beforeEach(() => {
    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(mockState()))
  })

  it('keeps the number of rendered DOM rows well under the entry count for 5000 entries', () => {
    const entries = makeEntries(5000)
    const setSelectedEntry = vi.fn()
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ filteredEntries: entries, setSelectedEntry }))
    )

    const { container } = render(<RequestListTable />)

    // role="row" includes the sticky header row plus every rendered data
    // row; the DOM should stay small regardless of the logical list size.
    const rows = container.querySelectorAll('[role="row"]')
    expect(rows.length).toBeLessThan(100)
    expect(rows.length).toBeGreaterThan(1)

    // Sanity: the scrollable spacer still reports the full logical height,
    // so native scrollbars/gestures reflect the true list size.
    const grid = screen.getByRole('grid')
    const spacer = grid.querySelector(':scope > div:last-child') as HTMLElement
    expect(spacer.style.height).toBe(`${entries.length * 40}px`)
  })

  it('still renders every row for small lists (happy-dom zero-height container)', () => {
    const entries = makeEntries(2)
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ filteredEntries: entries }))
    )

    render(<RequestListTable />)

    const dataRows = screen.getAllByRole('row').filter((row) => !row.className.includes('request-row-header'))
    expect(dataRows).toHaveLength(2)
  })
})
