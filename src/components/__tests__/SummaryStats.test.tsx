import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SummaryStats } from '../SummaryStats'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')

describe('SummaryStats', () => {
  beforeEach(() => {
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
    })
  })

  it('should display total requests', () => {
    render(<SummaryStats />)
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('should format bytes correctly', () => {
    render(<SummaryStats />)
    expect(screen.getByText(/1000.0 KB/)).toBeInTheDocument()
    expect(screen.getByText(/2000.0 KB/)).toBeInTheDocument()
  })

  it('should format time in milliseconds', () => {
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
    })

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
    })

    render(<SummaryStats />)
    expect(screen.queryByText('DOMContentLoaded:')).not.toBeInTheDocument()
  })
})
