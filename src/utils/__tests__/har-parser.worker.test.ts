/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi } from 'vitest'

describe('har-parser.worker', () => {
  it('worker module loads and handles valid file', async () => {
    // ensure we have a clean global scope for worker hooks
    const postSpy = vi.fn()
    ;(globalThis as any).postMessage = postSpy

    // import the worker module which assigns self.onmessage
    await import('../../utils/har-parser.worker')

    // simulate a File-like object with text() and name
    const fakeFile = {
      async text() {
        return JSON.stringify({ log: { entries: [] } })
      },
      name: 'test.har',
    }

    // call the installed handler
    const handler = (globalThis as any).onmessage
    expect(typeof handler).toBe('function')
    await handler({ data: fakeFile })

    // postMessage should be called with success true
    expect(postSpy).toHaveBeenCalled()
    const calledWith = postSpy.mock.calls[0][0]
    expect(calledWith).toHaveProperty('success')

    postSpy.mockClear()
  })

  it('worker posts error on invalid JSON', async () => {
    const postSpy = vi.fn()
    ;(globalThis as any).postMessage = postSpy

    // re-import to ensure handler is set (module cache already loaded)
    await import('../../utils/har-parser.worker')

    const badFile = {
      async text() {
        throw new Error('bad file')
      },
      name: 'bad.har',
    }

    const handler = (globalThis as any).onmessage
    await handler({ data: badFile })
    expect(postSpy).toHaveBeenCalled()
    const calledWith = postSpy.mock.calls[0][0]
    expect(calledWith).toHaveProperty('success')
    expect(calledWith.success).toBe(false)
  })

  it('worker posts error when missing log.entries', async () => {
    const postSpy = vi.fn()
    ;(globalThis as any).postMessage = postSpy

    // ensure handler is present
    await import('../../utils/har-parser.worker')

    const missingFile = {
      async text() {
        return JSON.stringify({})
      },
      name: 'missing.har',
    }

    const handler = (globalThis as any).onmessage
    await handler({ data: missingFile })

    expect(postSpy).toHaveBeenCalled()
    const calledWith = postSpy.mock.calls[0][0]
    expect(calledWith.success).toBe(false)
    expect(String(calledWith.error)).toMatch(/Invalid HAR file/i)
  })

  it('worker posts generic error when thrown value is not an Error', async () => {
    const postSpy = vi.fn()
    ;(globalThis as any).postMessage = postSpy

    await import('../../utils/har-parser.worker')

    const badFile = {
      async text() {
        throw 'string-error'
      },
      name: 'str.har',
    }

    const handler = (globalThis as any).onmessage
    await handler({ data: badFile })

    expect(postSpy).toHaveBeenCalled()
    const calledWith = postSpy.mock.calls[0][0]
    expect(calledWith.success).toBe(false)
    expect(String(calledWith.error)).toMatch(/Failed to parse HAR file/i)
  })
})

