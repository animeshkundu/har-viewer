import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useHarStore } from '../store/useHarStore'
import { mockHarData } from '../test/mocks/har-data'
// type Har intentionally unused in this test file

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

describe('HAR Viewer Integration Tests', () => {
  beforeEach(() => {
    const { result } = renderHook(() => useHarStore())
    act(() => {
      result.current.clearHarData()
    })
  })

  it('should preserve a hidden selection through the full load/filter/select/clear workflow', () => {
    const { result } = renderHook(() => useHarStore())

    expect(result.current.isLoaded).toBe(false)

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    expect(result.current.isLoaded).toBe(true)
    expect(result.current.filename).toBe('test.har')
    expect(result.current.data).toBe(mockHarData)
    expect(result.current.filteredEntries.length).toBe(4)
    expect(result.current.statistics.totalRequests).toBe(4)

    act(() => {
      result.current.setFilter({ resourceType: 'js' })
    })

    expect(result.current.filteredEntries.length).toBe(1)
    expect(result.current.viewFilters.resourceType).toBe('js')

    const jsEntry = result.current.filteredEntries[0]

    act(() => {
      result.current.setSelectedEntry(jsEntry)
    })

    expect(result.current.selectedEntry).toBe(jsEntry)

    act(() => {
      result.current.setFilter({ searchText: 'nonexistent' })
    })

    expect(result.current.filteredEntries.length).toBe(0)
    expect(result.current.filteredEntries).not.toContain(jsEntry)
    expect(result.current.selectedEntry).toBe(jsEntry)

    act(() => {
      result.current.clearHarData()
    })

    expect(result.current.isLoaded).toBe(false)
    expect(result.current.data).toBeNull()
    expect(result.current.filename).toBe('')
    expect(result.current.filteredEntries.length).toBe(0)
    expect(result.current.selectedEntry).toBeNull()
  })

  it('should handle complex filter combinations', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    expect(result.current.filteredEntries.length).toBe(4)

    act(() => {
      result.current.setFilter({ resourceType: 'xhr', showErrorsOnly: true })
    })

    const errorXhrEntries = result.current.filteredEntries
    expect(errorXhrEntries.every((e) => e.response.status >= 400)).toBe(true)

    act(() => {
      result.current.setFilter({ resourceType: 'all', showErrorsOnly: false, searchText: 'app.js' })
    })

    expect(result.current.filteredEntries.length).toBe(1)
    expect(result.current.filteredEntries[0].request.url).toContain('app.js')
  })

  it('should maintain statistics across filter changes', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    const initialStats = result.current.statistics

    act(() => {
      result.current.setFilter({ resourceType: 'js' })
    })

    expect(result.current.statistics).toEqual(initialStats)

    act(() => {
      result.current.setFilter({ searchText: 'test' })
    })

    expect(result.current.statistics).toEqual(initialStats)
  })

  it('should handle state persistence across multiple operations', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current._setHarData(mockHarData, 'first.har')
    })

    expect(result.current.filename).toBe('first.har')

    act(() => {
      result.current.setFilter({ resourceType: 'css' })
    })

    const cssFilteredCount = result.current.filteredEntries.length

    act(() => {
      result.current.clearHarData()
    })

    act(() => {
      result.current._setHarData(mockHarData, 'second.har')
    })

    expect(result.current.filename).toBe('second.har')
    expect(result.current.viewFilters.resourceType).toBe('all')
    expect(result.current.filteredEntries.length).toBeGreaterThan(cssFilteredCount)
  })
})
