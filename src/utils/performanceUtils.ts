import type { Entry } from '../types/har'

export const PERFORMANCE_INSIGHT_LIMIT = 5

export interface PerformanceInsight {
  entry: Entry
  value: number
}

export interface PerformanceInsights {
  slowestRequests: PerformanceInsight[]
  largestResponses: PerformanceInsight[]
  slowestTtfb: PerformanceInsight[]
}

export function getResponseSize(entry: Entry): number {
  return entry.response.bodySize > 0 ? entry.response.bodySize : entry.response.content.size
}

function getTtfb(entry: Entry): number {
  const wait = entry.timings.wait
  return Number.isFinite(wait) && wait >= 0 ? wait : 0
}

function compareText(left: string, right: string): number {
  if (left < right) return -1
  if (left > right) return 1
  return 0
}

function rankEntries(
  entries: readonly Entry[],
  getValue: (entry: Entry) => number,
  limit: number
): PerformanceInsight[] {
  return entries
    .map((entry, index) => ({ entry, index, value: getValue(entry) }))
    .sort(
      (left, right) =>
        right.value - left.value ||
        compareText(left.entry.request.url, right.entry.request.url) ||
        compareText(left.entry.startedDateTime, right.entry.startedDateTime) ||
        left.index - right.index
    )
    .slice(0, Math.max(0, Math.floor(limit)))
    .map(({ entry, value }) => ({ entry, value }))
}

export function computePerformanceInsights(
  entries: readonly Entry[],
  limit = PERFORMANCE_INSIGHT_LIMIT
): PerformanceInsights {
  return {
    slowestRequests: rankEntries(entries, (entry) => entry.time, limit),
    largestResponses: rankEntries(entries, getResponseSize, limit),
    slowestTtfb: rankEntries(entries, getTtfb, limit),
  }
}
