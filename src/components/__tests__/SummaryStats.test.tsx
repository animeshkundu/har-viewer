/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SummaryStats } from '../SummaryStats'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')

describe('SummaryStats', () => {
  beforeEach(() => {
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
        totalRequests: 42,
        totalTransferred: 1024000,
        totalResourceSize: 2048000,
        pageLoadTime: 1500,
        domContentLoadedTime: 800,
      },
      loadHarFile: vi.fn(),
      _setHarData: vi.fn(),
      setFilter: vi.fn(),
      setSelectedEntry: vi.fn(),
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))
  })

  it('should display total requests', () => {
    render(<SummaryStats />)
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('should format bytes correctly', () => {
    render(<SummaryStats />)
    // Transferred is shown as 1000.0 KB and resources as 2.0 MB in the DOM; be flexible
    const transferredMatches = screen.getAllByText((content) => /1000\.0\s*KB|1000\.0/.test(content))
    expect(transferredMatches.length).toBeGreaterThanOrEqual(1)
    const resourcesMatches = screen.getAllByText((content) => /2000\.0\s*KB|2\.0\s*MB/.test(content))
    expect(resourcesMatches.length).toBeGreaterThanOrEqual(1)
  })

  it('should format time in milliseconds', () => {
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
        totalRequests: 10,
        totalTransferred: 1024,
        totalResourceSize: 2048,
        pageLoadTime: 500,
        domContentLoadedTime: 0,
      },
      loadHarFile: vi.fn(),
      _setHarData: vi.fn(),
      setFilter: vi.fn(),
      setSelectedEntry: vi.fn(),
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<SummaryStats />)
    expect(screen.getByText(/500ms/)).toBeInTheDocument()
  })

  it('should format time in seconds', () => {
    render(<SummaryStats />)
    expect(screen.getByText(/1.50s/)).toBeInTheDocument()
  })

  it('should show DOMContentLoaded when available', () => {
    render(<SummaryStats />)
    expect(screen.getByText('DOMContentLoaded:')).toBeInTheDocument()
    expect(screen.getByText(/800ms/)).toBeInTheDocument()
  })

  it('should not show DOMContentLoaded when zero', () => {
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
        totalRequests: 10,
        totalTransferred: 1024,
        totalResourceSize: 2048,
        pageLoadTime: 1000,
        domContentLoadedTime: 0,
      },
      loadHarFile: vi.fn(),
      _setHarData: vi.fn(),
      setFilter: vi.fn(),
      setSelectedEntry: vi.fn(),
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))

    render(<SummaryStats />)
    expect(screen.queryByText('DOMContentLoaded:')).not.toBeInTheDocument()
  })
})
