import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
})

global.URL.createObjectURL = vi.fn()

class WorkerMock {
  url: string
  onmessage: ((e: MessageEvent) => void) | null = null
  onerror: ((e: ErrorEvent) => void) | null = null

  constructor(stringUrl: string | URL) {
    this.url = stringUrl.toString()
  }

  postMessage(msg: any) {
    if (this.onmessage) {
      this.onmessage(new MessageEvent('message', { data: msg }))
    }
  }

  terminate() {}
}

global.Worker = WorkerMock as any

const matchMediaMock = (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
})

global.matchMedia = matchMediaMock as any
