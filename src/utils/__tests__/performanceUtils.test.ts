import { describe, expect, it } from 'vitest'
import type { Entry } from '../../types/har'
import { mockEntry } from '../../test/mocks/har-data'
import {
  computePerformanceInsights,
  getResponseSize,
  PERFORMANCE_INSIGHT_LIMIT,
} from '../performanceUtils'

function createEntry(
  url: string,
  time: number,
  bodySize: number,
  contentSize: number,
  wait: number
): Entry {
  return {
    ...mockEntry,
    time,
    request: { ...mockEntry.request, url },
    response: {
      ...mockEntry.response,
      bodySize,
      content: { ...mockEntry.response.content, size: contentSize },
    },
    timings: { ...mockEntry.timings, wait },
  }
}

describe('computePerformanceInsights', () => {
  it('ranks each metric independently without mutating the entries', () => {
    const fastLarge = createEntry('https://example.com/large.js', 100, 8000, 100, 20)
    const slow = createEntry('https://example.com/slow.js', 900, 100, 100, 50)
    const slowTtfb = createEntry('https://example.com/ttfb.js', 300, 200, 200, 250)
    const entries = [fastLarge, slow, slowTtfb]

    const insights = computePerformanceInsights(entries)

    expect(insights.slowestRequests[0]).toEqual({ entry: slow, value: 900 })
    expect(insights.largestResponses[0]).toEqual({ entry: fastLarge, value: 8000 })
    expect(insights.slowestTtfb[0]).toEqual({ entry: slowTtfb, value: 250 })
    expect(entries).toEqual([fastLarge, slow, slowTtfb])
  })

  it('uses content size when body size is unavailable', () => {
    const entry = createEntry('https://example.com/fallback.js', 100, -1, 4096, 20)

    expect(getResponseSize(entry)).toBe(4096)
    expect(computePerformanceInsights([entry]).largestResponses[0].value).toBe(4096)
  })

  it('normalizes negative TTFB values and sorts ties by URL', () => {
    const beta = createEntry('https://example.com/beta.js', 100, 100, 100, -1)
    const alpha = createEntry('https://example.com/alpha.js', 100, 100, 100, 0)

    const insights = computePerformanceInsights([beta, alpha])

    expect(insights.slowestTtfb.map(({ entry }) => entry.request.url)).toEqual([
      alpha.request.url,
      beta.request.url,
    ])
    expect(insights.slowestTtfb.map(({ value }) => value)).toEqual([0, 0])
  })

  it('returns at most five entries per category by default', () => {
    const entries = Array.from({ length: PERFORMANCE_INSIGHT_LIMIT + 2 }, (_, index) =>
      createEntry(`https://example.com/${index}.js`, index, index, index, index)
    )

    const insights = computePerformanceInsights(entries)

    expect(insights.slowestRequests).toHaveLength(PERFORMANCE_INSIGHT_LIMIT)
    expect(insights.largestResponses).toHaveLength(PERFORMANCE_INSIGHT_LIMIT)
    expect(insights.slowestTtfb).toHaveLength(PERFORMANCE_INSIGHT_LIMIT)
  })

  it('handles an empty entry list', () => {
    expect(computePerformanceInsights([])).toEqual({
      slowestRequests: [],
      largestResponses: [],
      slowestTtfb: [],
    })
  })
})
