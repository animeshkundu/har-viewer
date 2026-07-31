import type { Entry } from '../types/har'

/**
 * Shared display/formatting helpers for request rows, the request grid, and
 * sorting. Extracted so RequestRow, RequestListTable, and sortUtils all agree
 * on how a value is derived and formatted for a given entry.
 */

export function getFilename(url: string): string {
  try {
    const urlObj = new URL(url)
    const pathname = urlObj.pathname
    const parts = pathname.split('/')
    return parts[parts.length - 1] || urlObj.hostname
  } catch {
    return url
  }
}

/**
 * Returns the last two meaningful (non-empty) path segments joined by a
 * slash, e.g. "api/test" for "https://example.com/v2/api/test". Falls back
 * to the single filename (or hostname) when there aren't two segments to
 * disambiguate with.
 */
export function getLastTwoSegments(url: string): string {
  try {
    const urlObj = new URL(url)
    const parts = urlObj.pathname.split('/').filter(Boolean)
    if (parts.length >= 2) {
      return parts.slice(-2).join('/')
    }
    return parts[parts.length - 1] || urlObj.hostname
  } catch {
    return url
  }
}

export function getDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname
  } catch {
    return url
  }
}

/**
 * Computes a display name per entry: the plain filename, unless two or more
 * visible entries share that same filename, in which case the last two path
 * segments are used to disambiguate them.
 */
export function computeDisplayNames(entries: Entry[]): Map<Entry, string> {
  const counts = new Map<string, number>()

  for (const entry of entries) {
    const name = getFilename(entry.request.url)
    counts.set(name, (counts.get(name) || 0) + 1)
  }

  const displayNames = new Map<Entry, string>()

  for (const entry of entries) {
    const name = getFilename(entry.request.url)
    const isDuplicate = (counts.get(name) || 0) > 1
    displayNames.set(entry, isDuplicate ? getLastTwoSegments(entry.request.url) : name)
  }

  return displayNames
}

export function getEntrySize(entry: Entry): number {
  return entry.response.bodySize > 0 ? entry.response.bodySize : entry.response.content.size
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1)
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

export function formatTime(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

export function getStatusVariant(status: number): 'default' | 'secondary' | 'destructive' {
  if (status >= 200 && status < 300) return 'default'
  if (status >= 400) return 'destructive'
  return 'secondary'
}
