import type { Entry } from '../types/har'
import type { ViewFilterState, ResourceType, StatusClass } from '../types/app'

export function getResourceType(entry: Entry): ResourceType {
  const mimeType = entry.response.content.mimeType.toLowerCase()
  const url = entry.request.url.toLowerCase()

  if (mimeType.includes('javascript') || url.endsWith('.js')) {
    return 'js'
  }

  if (mimeType.includes('css') || url.endsWith('.css')) {
    return 'css'
  }
  if (mimeType.includes('image') || /\.(png|jpg|jpeg|gif|svg|webp|ico)$/.test(url)) {
    return 'img'
  }
  if (mimeType.includes('font') || /\.(woff|woff2|ttf|eot)$/.test(url)) {
    return 'font'
  }
  if (mimeType.includes('html') || url.endsWith('.html')) {
    return 'document'
  }
  if (mimeType.includes('json') || mimeType.includes('xml')) {
    return 'xhr'
  }
  return 'other'
}

export function getStatusClass(entry: Entry): Exclude<StatusClass, 'all'> {
  const status = entry.response.status
  if (!Number.isFinite(status) || status === 0) return 'failed'
  if (status >= 100 && status < 200) return '1xx'
  if (status >= 200 && status < 300) return '2xx'
  if (status >= 300 && status < 400) return '3xx'
  if (status >= 400 && status < 500) return '4xx'
  if (status >= 500 && status < 600) return '5xx'
  return 'failed'
}

export function isFailedRequest(entry: Entry): boolean {
  const statusClass = getStatusClass(entry)
  return statusClass === 'failed' || statusClass === '4xx' || statusClass === '5xx'
}

export function computeFilteredEntries(
  entries: Entry[],
  filters: ViewFilterState
): Entry[] {
  const statusClass = filters.statusClass ?? 'all'

  return entries.filter((entry) => {
    if (filters.resourceType !== 'all') {
      const resourceType = getResourceType(entry)
      if (resourceType !== filters.resourceType) {
        return false
      }
    }

    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase()
      if (!entry.request.url.toLowerCase().includes(searchLower)) {
        return false
      }
    }

    if (statusClass !== 'all' && getStatusClass(entry) !== statusClass) {
      return false
    }

    if (filters.showErrorsOnly && !isFailedRequest(entry)) {
      return false
    }

    return true
  })
}
