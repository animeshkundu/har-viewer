/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi } from 'vitest'

describe('har-parser.worker resilience', () => {
  it('assigns stable IDs from each entry original index', async () => {
    const postSpy = vi.fn()
    ;(globalThis as any).postMessage = postSpy
    await import('../../utils/har-parser.worker')

    const handler = (globalThis as any).onmessage
    await handler({
      data: {
        async text() {
          return JSON.stringify({ log: { entries: [{ request: {} }, { request: {} }] } })
        },
        name: 'entries.har',
      },
    })

    expect(postSpy.mock.calls[0][0].data.log.entries.map((entry: any) => entry._id)).toEqual(['0', '1'])
  })

  it('distinguishes malformed JSON from a structurally invalid HAR', async () => {
    const postSpy = vi.fn()
    ;(globalThis as any).postMessage = postSpy
    await import('../../utils/har-parser.worker')

    const handler = (globalThis as any).onmessage
    await handler({
      data: {
        async text() {
          return '{ malformed'
        },
        name: 'malformed.har',
      },
    })

    expect(postSpy.mock.calls[0][0].error).toMatch(/^Invalid JSON:/)
  })
})
