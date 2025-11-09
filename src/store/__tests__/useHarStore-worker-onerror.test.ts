/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'

const errorToast = vi.fn()
vi.mock('sonner', () => ({ toast: { error: errorToast, success: vi.fn() } }))

describe('useHarStore worker.onerror', () => {
  it('calls toast.error on worker.onerror', async () => {
    vi.resetModules()

    class ErrWorker {
      onmessage: any = null
      onerror: any = null
      constructor(_u: any, _o: any) {}
      postMessage(_m: any) {
        // simulate immediate error
        if (this.onerror) this.onerror(new ErrorEvent('error'))
      }
    }

    vi.stubGlobal('Worker', ErrWorker as any)

    const { useHarStore } = await import('../useHarStore')
    const { result } = renderHook(() => useHarStore())

    await act(async () => {
      result.current.loadHarFile({} as any)
      await Promise.resolve()
    })

    expect(errorToast).toHaveBeenCalled()
  })
})
