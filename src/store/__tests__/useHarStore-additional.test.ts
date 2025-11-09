import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useHarStore } from '../useHarStore'
import { mockHarData } from '../../test/mocks/har-data'

describe('useHarStore additional coverage', () => {
  it('should set HAR data and compute statistics', () => {
    const { result } = renderHook(() => useHarStore())
    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })
    expect(result.current.isLoaded).toBe(true)
    expect(result.current.filename).toBe('test.har')
    expect(result.current.filteredEntries.length).toBeGreaterThan(0)
  })

  it('should set filters and clear data', () => {
    const { result } = renderHook(() => useHarStore())
    act(() => {
      result.current._setHarData(mockHarData, 'test.har')
    })

    act(() => {
      result.current.setFilter({ resourceType: 'js' })
    })
    expect(result.current.viewFilters.resourceType).toBe('js')

    act(() => {
      result.current.clearHarData()
    })
    expect(result.current.isLoaded).toBe(false)
  })
})
