/* eslint-disable @typescript-eslint/no-explicit-any */
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mockHarData } from '../../test/mocks/har-data'
import { useHarStore } from '../useHarStore'

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))

const cloneHar = () => JSON.parse(JSON.stringify(mockHarData))

describe('useHarStore resilience', () => {
  it('assigns index-based IDs and keeps a hidden selected entry', () => {
    const { result } = renderHook(() => useHarStore())

    act(() => {
      result.current.clearHarData()
      result.current._setHarData(cloneHar(), 'requests.har')
    })

    expect(result.current.data?.log.entries.map((entry) => entry._id)).toEqual(
      result.current.data?.log.entries.map((_, index) => String(index))
    )

    const selected = result.current.filteredEntries[0]
    act(() => {
      result.current.setSelectedEntry(selected)
      result.current.setFilter({ searchText: 'no-matching-request' })
    })

    expect(result.current.filteredEntries).toEqual([])
    expect(result.current.selectedEntry?._id).toBe(selected._id)
  })

  it('tracks loading and error states and ignores stale worker results', async () => {
    vi.resetModules()
    const workerInstances: FakeWorker[] = []

    class FakeWorker {
      onmessage: any = null
      onerror: any = null

      constructor(_url: any, _options: any) {
        workerInstances.push(this)
      }

      postMessage(_file: File) {}
    }

    vi.stubGlobal('Worker', FakeWorker as any)
    const { useHarStore: isolatedStore } = await import('../useHarStore')
    const { result } = renderHook(() => isolatedStore())

    act(() => {
      result.current.loadHarFile({ name: 'first.har' } as File)
    })
    expect(result.current.parseStatus).toBe('loading')
    expect(result.current.filename).toBe('first.har')

    act(() => {
      result.current.loadHarFile({ name: 'second.har' } as File)
      workerInstances[0]?.onmessage({
        data: { success: true, data: cloneHar(), filename: 'first.har', requestId: 1 },
      })
    })
    expect(result.current.parseStatus).toBe('loading')
    expect(result.current.data).toBeNull()

    act(() => {
      workerInstances[0]?.onmessage({
        data: { success: false, error: 'Invalid JSON: unexpected token', filename: 'second.har', requestId: 2 },
      })
    })
    expect(result.current.parseStatus).toBe('error')
    expect(result.current.error).toBe('Invalid JSON: unexpected token')
    expect(result.current.filename).toBe('second.har')
    expect(result.current.isLoaded).toBe(false)
  })
})
