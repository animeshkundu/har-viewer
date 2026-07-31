/* eslint-disable @typescript-eslint/no-explicit-any */
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FilterControls } from '../FilterControls'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry } from '../../test/mocks/har-data'

vi.mock('../../store/useHarStore')

afterEach(() => {
  vi.useRealTimers()
})

describe('FilterControls large-capture search', () => {
  it('exposes the active resource filter to assistive technology', () => {
    const state = {
      data: null,
      viewFilters: { resourceType: 'xhr', searchText: '', showErrorsOnly: false },
      selectedEntry: null,
      filteredEntries: [],
      setFilter: vi.fn(),
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))
    render(<FilterControls />)

    expect(screen.getByRole('button', { name: 'XHR' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('debounces filtering while keeping the input responsive', () => {
    vi.useFakeTimers()
    const setFilter = vi.fn()
    const entries = Array.from({ length: 5000 }, (_, index) => ({
      ...mockEntry,
      _id: String(index),
    }))
    const state = {
      data: { log: { entries } },
      viewFilters: { resourceType: 'all', searchText: '', showErrorsOnly: false },
      selectedEntry: null,
      filteredEntries: entries,
      setFilter,
    }

    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(state))
    render(<FilterControls />)

    const input = screen.getByPlaceholderText('Filter by URL...')
    fireEvent.change(input, { target: { value: 'account' } })

    expect(input).toHaveValue('account')
    expect(setFilter).not.toHaveBeenCalled()

    vi.advanceTimersByTime(150)
    expect(setFilter).toHaveBeenCalledWith({ searchText: 'account' })
  })
})
