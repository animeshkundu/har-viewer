import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import type { AppState } from '../../types/app'
import type { Entry, Har } from '../../types/har'
import { mockEntry } from '../../test/mocks/har-data'
import { useHarStore } from '../../store/useHarStore'
import { PerformanceInsights } from '../PerformanceInsights'

vi.mock('../../store/useHarStore')

function createEntry(
  url: string,
  time: number,
  bodySize: number,
  contentSize: number,
  wait: number
): Entry {
  return {
    ...mockEntry,
    time,
    request: { ...mockEntry.request, url },
    response: {
      ...mockEntry.response,
      bodySize,
      content: { ...mockEntry.response.content, size: contentSize },
    },
    timings: { ...mockEntry.timings, wait },
  }
}

describe('PerformanceInsights', () => {
  const setSelectedEntry = vi.fn()
  const slowEntry = createEntry('https://example.com/slow.js', 2500, 100, 100, 100)
  const largeEntry = createEntry('https://cdn.example.com/large.css', 100, 0, 5120, 50)
  const ttfbEntry = createEntry('https://api.example.com/ttfb', 500, 2048, 2048, 900)
  const data: Har = {
    log: {
      version: '1.2',
      creator: { name: 'Test', version: '1.0' },
      entries: [slowEntry, largeEntry, ttfbEntry],
    },
  }

  function mockState(stateOverrides: Partial<AppState> = {}) {
    const state: AppState = {
      data,
      filename: 'performance.har',
      isLoaded: true,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: null,
      filteredEntries: [],
      statistics: {
        totalRequests: 3,
        totalTransferred: 0,
        totalResourceSize: 0,
        pageLoadTime: 0,
        domContentLoadedTime: 0,
      },
      loadHarFile: vi.fn(),
      _setHarData: vi.fn(),
      setFilter: vi.fn(),
      setSelectedEntry,
      clearHarData: vi.fn(),
      ...stateOverrides,
    }

    vi.mocked(useHarStore).mockImplementation((selector) => selector(state))
  }

  beforeAll(async () => {
    await import('../PerformanceInsightGroups')
  })

  beforeEach(() => {
    setSelectedEntry.mockClear()
    mockState()
  })

  function openInsights() {
    fireEvent.click(screen.getByRole('button', { name: 'View insights' }))
  }

  it('renders ranked insights from the full loaded HAR', async () => {
    render(<PerformanceInsights />)
    openInsights()

    const slowestCard = (await screen.findByRole('heading', { name: 'Slowest Requests' }))
      .closest<HTMLElement>('[data-slot="card"]')
    const largestCard = screen
      .getByRole('heading', { name: 'Largest Responses' })
      .closest<HTMLElement>('[data-slot="card"]')
    const ttfbCard = screen
      .getByRole('heading', { name: 'Slow TTFB' })
      .closest<HTMLElement>('[data-slot="card"]')

    expect(slowestCard).not.toBeNull()
    expect(largestCard).not.toBeNull()
    expect(ttfbCard).not.toBeNull()
    expect(within(slowestCard!).getByText('2.50s')).toBeInTheDocument()
    expect(within(largestCard!).getByText('5.0 KB')).toBeInTheDocument()
    expect(within(ttfbCard!).getByText('900ms')).toBeInTheDocument()
    expect(within(largestCard!).getByText('large.css')).toBeInTheDocument()
  })

  it('selects an insight through the existing store action', async () => {
    render(<PerformanceInsights />)
    openInsights()

    fireEvent.click(await screen.findByRole('button', { name: /Slow TTFB: ttfb, 900ms/ }))

    expect(setSelectedEntry).toHaveBeenCalledWith(ttfbEntry)
    expect(screen.queryByRole('heading', { name: 'Slow TTFB' })).not.toBeInTheDocument()
  })

  it('marks the currently selected request', async () => {
    mockState({ selectedEntry: slowEntry })
    render(<PerformanceInsights />)
    openInsights()

    expect(
      await screen.findByRole('button', { name: /Slowest Requests: slow\.js, 2\.50s/ })
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('renders nothing when no HAR is loaded', () => {
    mockState({ data: null, isLoaded: false })

    const { container } = render(<PerformanceInsights />)

    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing when the loaded HAR has no entries', () => {
    mockState({
      data: {
        ...data,
        log: { ...data.log, entries: [] },
      },
    })

    const { container } = render(<PerformanceInsights />)

    expect(container).toBeEmptyDOMElement()
  })
})
