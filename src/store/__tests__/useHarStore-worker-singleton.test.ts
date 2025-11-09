/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'

describe('useHarStore worker singleton', () => {
  it('creates the Worker only once across multiple loadHarFile calls', async () => {
    vi.resetModules()

    const constructed = { count: 0 }

    class SingleWorker {
      onmessage: any = null
      onerror: any = null
      constructor(_url: any, _opts: any) {
        constructed.count += 1
      }
      postMessage(_m: any) {
        // no-op
      }
    }

    vi.stubGlobal('Worker', SingleWorker as any)

    const { useHarStore } = await import('../useHarStore')
    const { result } = renderHook(() => useHarStore())

    await act(async () => {
      result.current.loadHarFile({ text: async () => '{}', name: 'a.har' } as any)
      await Promise.resolve()
    })

    await act(async () => {
      result.current.loadHarFile({ text: async () => '{}', name: 'b.har' } as any)
      await Promise.resolve()
    })

    expect(constructed.count).toBe(1)
  })
})
