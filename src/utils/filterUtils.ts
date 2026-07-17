import type { Entry } from '../types/har'
import type { ViewFilterState, ResourceType } from '../types/app'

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

export function getPresentMethods(entries: Entry[]): string[] {
  return [...new Set(entries.map((entry) => entry.request.method.toUpperCase()))]
}

export function computeFilteredEntries(
  entries: Entry[],
  filters: ViewFilterState
): Entry[] {
  const selectedMethods = new Set(
    filters.methods?.map((method) => method.toUpperCase()) ?? []
  )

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

    if (filters.showErrorsOnly) {
      if (entry.response.status < 400) {
        return false
      }
    }

    if (
      selectedMethods.size > 0 &&
      !selectedMethods.has(entry.request.method.toUpperCase())
    ) {
      return false
    }

    return true
  })
}
