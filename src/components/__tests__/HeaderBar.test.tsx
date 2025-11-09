import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HeaderBar } from '../HeaderBar'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')

describe('HeaderBar', () => {
  const mockClearHarData = vi.fn()

  beforeEach(() => {
    const state = {
      data: null,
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
      clearHarData: mockClearHarData,
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))
  })

  it('should display filename', () => {
    render(<HeaderBar />)
    expect(screen.getByText(/Analyzing: test.har/i)).toBeInTheDocument()
  })

  it('should call clearHarData when Load New File is clicked', () => {
    render(<HeaderBar />)
    const button = screen.getByRole('button', { name: /load new file/i })
    fireEvent.click(button)
    expect(mockClearHarData).toHaveBeenCalledTimes(1)
  })
})
