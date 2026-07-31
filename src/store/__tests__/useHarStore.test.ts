import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useHarStore } from '../useHarStore'
import { mockHarData } from '../../test/mocks/har-data'
// view filter types not used directly in tests

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

describe('useHarStore', () => {
  beforeEach(() => {
    const { result } = renderHook(() => useHarStore())
    act(() => {
      result.current.clearHarData()
    })
  })

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useHarStore())

    expect(result.current.data).toBeNull()
    expect(result.current.filename).toBe('')
    expect(result.current.isLoaded).toBe(false)
    expect(result.current.selectedEntry).toBeNull()
    expect(result.current.filteredEntries).toHaveLength(0)
    expect(result.current.statistics.totalRequests).toBe(0)
  })

  it('should set HAR data correctly', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    expect(result.current.data).toBe(mockHarData)
    expect(result.current.filename).toBe('test.har')
    expect(result.current.isLoaded).toBe(true)
    expect(result.current.filteredEntries.length).toBeGreaterThan(0)
    expect(result.current.statistics.totalRequests).toBeGreaterThan(0)
  })

  it('should filter entries by resource type', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    const initialCount = result.current.filteredEntries.length

    act(() => {
      result.current.setFilter({ resourceType: 'js' })
    })

    expect(result.current.filteredEntries.length).toBeLessThan(initialCount)
    expect(result.current.viewFilters.resourceType).toBe('js')
  })

  it('should filter entries by search text', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    act(() => {
      result.current.setFilter({ searchText: 'app.js' })
    })

    expect(result.current.viewFilters.searchText).toBe('app.js')
    expect(result.current.filteredEntries.length).toBeGreaterThan(0)
  })

  it('should filter errors only', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    act(() => {
      result.current.setFilter({ showErrorsOnly: true })
    })

    expect(result.current.viewFilters.showErrorsOnly).toBe(true)
    expect(result.current.filteredEntries.every((e) => e.response.status >= 400)).toBe(true)
  })

  it('should set selected entry', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    const entry = mockHarData.log.entries[0]

    act(() => {
      result.current.setSelectedEntry(entry)
    })

    expect(result.current.selectedEntry).toBe(entry)
  })

  it('should preserve selected entry when filtering hides it', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    const entry = mockHarData.log.entries[0]

    act(() => {
      result.current.setSelectedEntry(entry)
    })

    expect(result.current.selectedEntry).toBe(entry)

    act(() => {
      result.current.setFilter({ resourceType: 'js' })
    })

    expect(result.current.filteredEntries).not.toContain(entry)
    expect(result.current.selectedEntry).toBe(entry)
  })

  it('should clear HAR data', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    expect(result.current.isLoaded).toBe(true)

    act(() => {
      result.current.clearHarData()
    })

    expect(result.current.data).toBeNull()
    expect(result.current.filename).toBe('')
    expect(result.current.isLoaded).toBe(false)
    expect(result.current.selectedEntry).toBeNull()
    expect(result.current.filteredEntries).toHaveLength(0)
  })

  it('should combine multiple filters', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    act(() => {
      result.current.setFilter({
        resourceType: 'xhr',
        searchText: 'error',
        showErrorsOnly: true,
      })
    })

    expect(result.current.viewFilters.resourceType).toBe('xhr')
    expect(result.current.viewFilters.searchText).toBe('error')
    expect(result.current.viewFilters.showErrorsOnly).toBe(true)
  })
})
