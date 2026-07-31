import type { Entry } from '../types/har'
import { getDomain, getEntrySize, getFilename } from './requestDisplay'

export type SortColumn = 'name' | 'status' | 'method' | 'domain' | 'size' | 'time'
export type SortDirection = 'asc' | 'desc'

export interface SortState {
  /** null means "no explicit sort" — the natural/start-time order is kept. */
  column: SortColumn | null
  direction: SortDirection
}

export const DEFAULT_SORT: SortState = { column: null, direction: 'asc' }

function getSortValue(entry: Entry, column: SortColumn): string | number {
  switch (column) {
    case 'name':
      return getFilename(entry.request.url).toLowerCase()
    case 'status':
      return entry.response.status
    case 'method':
      return entry.request.method.toLowerCase()
    case 'domain':
      return getDomain(entry.request.url).toLowerCase()
    case 'size':
      return getEntrySize(entry)
    case 'time':
      return entry.time
    default:
      return 0
  }
}

/**
 * Advances a column header's sort toggle: clicking a new column starts it
 * ascending, clicking the active column flips its direction.
 */
export function toggleSort(current: SortState, column: SortColumn): SortState {
  if (current.column !== column) {
    return { column, direction: 'asc' }
  }
  return { column, direction: current.direction === 'asc' ? 'desc' : 'asc' }
}

/**
 * Sorts entries for display without mutating the input array or the entry
 * objects themselves, so object identity (and therefore the currently
 * selected entry) is preserved across re-sorts.
 */
export function sortEntries(entries: Entry[], sort: SortState): Entry[] {
  if (!sort.column) return entries

  const column = sort.column
  const direction = sort.direction === 'asc' ? 1 : -1

  const keyedEntries = entries.map((entry) => ({
    entry,
    value: getSortValue(entry, column),
  }))

  keyedEntries.sort((a, b) => {
    if (a.value < b.value) return -1 * direction
    if (a.value > b.value) return 1 * direction
    return 0
  })

  return keyedEntries.map(({ entry }) => entry)
}
