/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { mockHarData } from '../../test/mocks/har-data'

const successToast = vi.fn()
const errorToast = vi.fn()
vi.mock('sonner', () => ({ toast: { success: successToast, error: errorToast } }))

describe('useHarStore loadHarFile via Worker', () => {
  it('handles successful worker response', async () => {
    vi.resetModules()

  successToast.mockClear()
  errorToast.mockClear()

    class FakeWorker {
      onmessage: any = null
      onerror: any = null
      constructor(_url: any, _opts: any) {}
      postMessage(file: any) {
        // simulate async worker parsing
        Promise.resolve().then(async () => {
          try {
            const t = await file.text()
            const data = JSON.parse(t)
            if (this.onmessage) this.onmessage({ data: { success: true, data, filename: file.name } })
          } catch (e) {
            if (this.onmessage) this.onmessage({ data: { success: false, error: (e as Error).message } })
          }
        })
      }
    }

    // stub global Worker before importing the store
    vi.stubGlobal('Worker', FakeWorker as any)

    const { useHarStore } = await import('../useHarStore')
    const { result } = renderHook(() => useHarStore())

    const fakeFile = {
      async text() {
        return JSON.stringify(mockHarData)
      },
      name: 'test.har',
    }

    await act(async () => {
      result.current.loadHarFile(fakeFile as any)
      // allow microtasks
      await Promise.resolve()
    })

    expect(successToast).toHaveBeenCalled()
    expect(result.current.isLoaded).toBe(true)
  })

  it('handles worker parsing error', async () => {
    vi.resetModules()

  successToast.mockClear()
  errorToast.mockClear()

    class FakeWorkerErr {
      onmessage: any = null
      onerror: any = null
      constructor(_url: any, _opts: any) {}
      postMessage(file: any) {
        Promise.resolve().then(async () => {
          try {
            const t = await file.text()
            JSON.parse(t) // will throw
            if (this.onmessage) this.onmessage({ data: { success: false, error: 'bad' } })
          } catch (e) {
            if (this.onmessage) this.onmessage({ data: { success: false, error: (e as Error).message } })
          }
        })
      }
    }

    vi.stubGlobal('Worker', FakeWorkerErr as any)

    const { useHarStore } = await import('../useHarStore')
    const { result } = renderHook(() => useHarStore())

    const badFile = {
      async text() {
        return 'not-json'
      },
      name: 'bad.har',
    }

    await act(async () => {
      result.current.loadHarFile(badFile as any)
      await Promise.resolve()
    })

    expect(errorToast).toHaveBeenCalled()
    // data should remain null on error
    expect(result.current.isLoaded).toBe(false)
  })
})
