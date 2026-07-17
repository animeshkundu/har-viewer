/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FilterControls } from '../FilterControls'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')

/**
 * Acceptance spec for the request-list HTTP-method chip group.
 *
 * On the untouched base, FilterControls renders only the resource-type chips
 * (All/XHR/JS/CSS/Img/Font), so there is no accessible button named 'GET' and
 * `getByRole` throws — the spec FAILS. Once the static method chips render, the
 * 'GET' chip resolves as role=button/name='GET' and toggling it drives
 * `setFilter({ methods: ['GET'] })` through the existing store flow.
 */

describe('FilterControls — HTTP method chips (acceptance)', () => {
  const mockSetFilter = vi.fn()

  beforeEach(() => {
    mockSetFilter.mockClear()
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
      setFilter: mockSetFilter,
      setSelectedEntry: vi.fn(),
      clearHarData: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))
  })

  it('renders the core HTTP-method chips', () => {
    render(<FilterControls />)
    expect(screen.getByRole('button', { name: 'GET' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'POST' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'PUT' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'DELETE' })).toBeInTheDocument()
  })

  it('toggles a method by calling setFilter with the selected method', () => {
    render(<FilterControls />)
    const getChip = screen.getByRole('button', { name: 'GET' })
    fireEvent.click(getChip)
    expect(mockSetFilter).toHaveBeenCalledWith({ methods: ['GET'] })
  })
})
