/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FilterControls } from '../FilterControls'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')

describe('FilterControls', () => {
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

  it('should render all resource type buttons', () => {
    render(<FilterControls />)
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'XHR' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'JS' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'CSS' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Img' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Font' })).toBeInTheDocument()
  })

  it('should call setFilter when resource type is clicked', () => {
    render(<FilterControls />)
    const jsButton = screen.getByRole('button', { name: 'JS' })
    fireEvent.click(jsButton)
    expect(mockSetFilter).toHaveBeenCalledWith({ resourceType: 'js' })
  })

  it('should render search input', () => {
    render(<FilterControls />)
    const input = screen.getByPlaceholderText('Filter by URL...')
    expect(input).toBeInTheDocument()
  })

  it('should call setFilter on search input change', () => {
    render(<FilterControls />)
    const input = screen.getByPlaceholderText('Filter by URL...')
    fireEvent.change(input, { target: { value: 'test' } })
    expect(mockSetFilter).toHaveBeenCalledWith({ searchText: 'test' })
  })

  it('should show clear button when search text exists', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: false,
      viewFilters: {
        resourceType: 'all',
        searchText: 'test',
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

    render(<FilterControls />)
    const clearButtons = screen.getAllByRole('button')
    const clearButton = clearButtons.find((btn) => btn.querySelector('svg'))
    expect(clearButton).toBeInTheDocument()
  })

  it('should clear search text when clear button is clicked', () => {
    const state = {
      data: null,
      filename: '',
      isLoaded: false,
      viewFilters: {
        resourceType: 'all',
        searchText: 'test',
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

    render(<FilterControls />)
    const clearButtons = screen.getAllByRole('button')
    const clearButton = clearButtons.find((btn) => btn.querySelector('svg'))
    if (clearButton) {
      fireEvent.click(clearButton)
      expect(mockSetFilter).toHaveBeenCalledWith({ searchText: '' })
    }
  })

  it('should render errors only checkbox', () => {
    render(<FilterControls />)
    expect(screen.getByLabelText('Errors Only')).toBeInTheDocument()
  })

  it('should call setFilter when errors only is toggled', () => {
    render(<FilterControls />)
    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)
    expect(mockSetFilter).toHaveBeenCalled()
  })
})
