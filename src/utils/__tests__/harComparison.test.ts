import { describe, expect, it } from 'vitest'
import type { Entry } from '../../types/har'
import { compareHarEntries, getComparisonKey } from '../harComparison'
import { mockEntry } from '../../test/mocks/har-data'

function entry(url: string, time: number, method = 'GET'): Entry {
  return {
    ...mockEntry,
    time,
    request: { ...mockEntry.request, method, url },
  }
}

describe('harComparison', () => {
  it('uses method, origin, and normalized path while excluding cache-busting parameters', () => {
    expect(getComparisonKey(entry('https://example.com/api/items?ts=1&page=2'))).toBe(
      'GET https://example.com/api/items?page=2'
    )
    expect(getComparisonKey(entry('https://example.com/api/items?ts=2&page=2'))).toBe(
      'GET https://example.com/api/items?page=2'
    )
  })

  it('does not match identical paths from different origins', () => {
    const results = compareHarEntries(
      [entry('https://app.example.com/graphql', 20)],
      [entry('https://analytics.example.net/graphql', 20)]
    )

    expect(results).toEqual([
      expect.objectContaining({ category: 'added', key: 'GET https://analytics.example.net/graphql' }),
      expect.objectContaining({ category: 'removed', key: 'GET https://app.example.com/graphql' }),
    ])
  })

  it('categorizes added, removed, slower, faster, unchanged, and ambiguous requests honestly', () => {
    const before = [
      entry('https://example.com/slower', 10),
      entry('https://example.com/faster', 100),
      entry('https://example.com/same', 20),
      entry('https://example.com/removed', 20),
      entry('https://example.com/duplicate', 20),
      entry('https://example.com/duplicate', 30),
    ]
    const after = [
      entry('https://example.com/slower', 30),
      entry('https://example.com/faster', 20),
      entry('https://example.com/same', 20),
      entry('https://example.com/added', 20),
      entry('https://example.com/duplicate', 20),
    ]

    const categories = compareHarEntries(before, after).map((item) => item.category)

    expect(categories.filter((category) => category === 'added')).toHaveLength(1)
    expect(categories.filter((category) => category === 'removed')).toHaveLength(1)
    expect(categories.filter((category) => category === 'slower')).toHaveLength(1)
    expect(categories.filter((category) => category === 'faster')).toHaveLength(1)
    expect(categories.filter((category) => category === 'unchanged')).toHaveLength(1)
    expect(categories.filter((category) => category === 'unmatched')).toHaveLength(3)
  })
})
