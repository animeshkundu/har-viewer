import { describe, it, expect } from 'vitest'
import { computeFilteredEntries } from '../filterUtils'
import { mockEntry } from '../../test/mocks/har-data'
import type { Entry } from '../../types/har'
import type { ViewFilterState } from '../../types/app'

/**
 * Acceptance spec for the HTTP-method filter capability.
 *
 * This capability does not exist on the untouched base: `computeFilteredEntries`
 * ignores any `methods` selection, so a `{ methods: ['POST'] }` filter returns
 * every entry instead of narrowing to the POST request. These assertions
 * therefore FAIL on the base and PASS once method-narrowing (OR within methods,
 * AND with the existing filters) is implemented.
 */

const getEntryA: Entry = {
  ...mockEntry,
  request: { ...mockEntry.request, method: 'GET', url: 'https://example.com/api/a' },
}

const getEntryB: Entry = {
  ...mockEntry,
  request: { ...mockEntry.request, method: 'GET', url: 'https://example.com/api/b' },
}

const postEntry: Entry = {
  ...mockEntry,
  request: { ...mockEntry.request, method: 'POST', url: 'https://example.com/api/c' },
}

const entries: Entry[] = [getEntryA, getEntryB, postEntry]

// Base ViewFilterState fields that must be no-ops so only the method filter is exercised.
const passthrough = {
  resourceType: 'all' as const,
  searchText: '',
  showErrorsOnly: false,
}

describe('computeFilteredEntries — HTTP method filtering (acceptance)', () => {
  it('narrows the visible list to a single selected method (POST)', () => {
    const filters = { ...passthrough, methods: ['POST'] } as ViewFilterState
    const result = computeFilteredEntries(entries, filters)
    expect(result).toHaveLength(1)
    expect(result[0]).toBe(postEntry)
  })

  it('ORs within multiple selected methods (GET or POST)', () => {
    const filters = { ...passthrough, methods: ['GET', 'POST'] } as ViewFilterState
    const result = computeFilteredEntries(entries, filters)
    expect(result).toHaveLength(3)
  })

  it('matches methods case-insensitively', () => {
    const filters = { ...passthrough, methods: ['post'] } as ViewFilterState
    const result = computeFilteredEntries(entries, filters)
    expect(result).toHaveLength(1)
    expect(result[0]).toBe(postEntry)
  })

  it('treats an empty methods selection as no-op (shows all)', () => {
    const filters = { ...passthrough, methods: [] } as ViewFilterState
    const result = computeFilteredEntries(entries, filters)
    expect(result).toHaveLength(3)
  })
})
