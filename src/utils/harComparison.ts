import type { Entry } from '../types/har'
import type { CompareCategory, HarComparisonItem } from '../types/app'

export const DEFAULT_IGNORED_QUERY_PARAMS = ['_', 'cachebuster', 'cb', 'timestamp', 'ts']

export function getComparisonKey(
  entry: Entry,
  ignoredQueryParams: readonly string[] = DEFAULT_IGNORED_QUERY_PARAMS
): string | null {
  try {
    const url = new URL(entry.request.url)
    const ignored = new Set(ignoredQueryParams.map((name) => name.toLowerCase()))
    const retained = [...url.searchParams.entries()]
      .filter(([name]) => !ignored.has(name.toLowerCase()))
      .sort(([leftName, leftValue], [rightName, rightValue]) =>
        leftName.localeCompare(rightName) || leftValue.localeCompare(rightValue)
      )
    const normalizedParams = new URLSearchParams()
    retained.forEach(([name, value]) => normalizedParams.append(name, value))
    const query = normalizedParams.toString()
    return `${entry.request.method.toUpperCase()} ${url.origin}${url.pathname}${query ? `?${query}` : ''}`
  } catch {
    return null
  }
}

function groupEntries(entries: Entry[], ignoredQueryParams: readonly string[]) {
  const groups = new Map<string, Entry[]>()
  const invalid: Entry[] = []
  entries.forEach((entry) => {
    const key = getComparisonKey(entry, ignoredQueryParams)
    if (!key) {
      invalid.push(entry)
      return
    }
    groups.set(key, [...(groups.get(key) ?? []), entry])
  })
  return { groups, invalid }
}

export function compareHarEntries(
  beforeEntries: Entry[],
  afterEntries: Entry[],
  ignoredQueryParams: readonly string[] = DEFAULT_IGNORED_QUERY_PARAMS
): HarComparisonItem[] {
  const before = groupEntries(beforeEntries, ignoredQueryParams)
  const after = groupEntries(afterEntries, ignoredQueryParams)
  const keys = new Set([...before.groups.keys(), ...after.groups.keys()])
  const results: HarComparisonItem[] = []

  keys.forEach((key) => {
    const beforeGroup = before.groups.get(key) ?? []
    const afterGroup = after.groups.get(key) ?? []
    if (beforeGroup.length > 1 || afterGroup.length > 1) {
      results.push(
        ...beforeGroup.map((entry) => ({ key, category: 'unmatched' as const, before: entry })),
        ...afterGroup.map((entry) => ({ key, category: 'unmatched' as const, after: entry }))
      )
      return
    }
    if (beforeGroup.length === 0) {
      results.push({ key, category: 'added', after: afterGroup[0] })
      return
    }
    if (afterGroup.length === 0) {
      results.push({ key, category: 'removed', before: beforeGroup[0] })
      return
    }

    const beforeEntry = beforeGroup[0]
    const afterEntry = afterGroup[0]
    const category: CompareCategory =
      afterEntry.time > beforeEntry.time
        ? 'slower'
        : afterEntry.time < beforeEntry.time
          ? 'faster'
          : 'unchanged'
    results.push({ key, category, before: beforeEntry, after: afterEntry })
  })

  return [
    ...results,
    ...before.invalid.map((entry) => ({ key: entry.request.url, category: 'unmatched' as const, before: entry })),
    ...after.invalid.map((entry) => ({ key: entry.request.url, category: 'unmatched' as const, after: entry })),
  ].sort((left, right) => left.key.localeCompare(right.key))
}
