import { afterEach, expect, it, vi } from 'vitest'
import { mockEntry } from '../../test/mocks/har-data'
import { sortEntries } from '../sortUtils'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('parses each URL only once when sorting by a URL-derived column', () => {
  const entries = Array.from({ length: 1_000 }, (_, index) => ({
    ...mockEntry,
    request: {
      ...mockEntry.request,
      url: `https://host-${1_000 - index}.example/path-${index}`,
    },
  }))
  const OriginalURL = URL
  let constructorCalls = 0

  class CountingURL extends OriginalURL {
    constructor(url: string | URL, base?: string | URL) {
      constructorCalls += 1
      super(url, base)
    }
  }

  vi.stubGlobal('URL', CountingURL)
  sortEntries(entries, { column: 'domain', direction: 'asc' })

  expect(constructorCalls).toBe(entries.length)
})
