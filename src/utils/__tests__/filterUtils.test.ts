import { describe, it, expect } from 'vitest'
import { getResourceType, getStatusClass, computeFilteredEntries, isFailedRequest } from '../filterUtils'
import { mockEntry, mockJsEntry, mockCssEntry, mockErrorEntry } from '../../test/mocks/har-data'
import type { ViewFilterState } from '../../types/app'
import type { Entry } from '../../types/har'

describe('filterUtils', () => {
  describe('getResourceType', () => {
    it('should identify JavaScript files by extension', () => {
      expect(getResourceType(mockJsEntry)).toBe('js')
    })

    it('should identify CSS files by extension', () => {
      expect(getResourceType(mockCssEntry)).toBe('css')
    })

    it('should identify XHR by mimeType', () => {
      expect(getResourceType(mockEntry)).toBe('xhr')
    })

    it('should identify images by extension', () => {
      const imgEntry: Entry = {
        ...mockEntry,
        request: { ...mockEntry.request, url: 'https://example.com/image.png' },
        response: { ...mockEntry.response, content: { size: 1000, mimeType: 'image/png' } },
      }
      expect(getResourceType(imgEntry)).toBe('img')
    })

    it('should identify fonts by extension', () => {
      const fontEntry: Entry = {
        ...mockEntry,
        request: { ...mockEntry.request, url: 'https://example.com/font.woff2' },
        response: { ...mockEntry.response, content: { size: 1000, mimeType: 'font/woff2' } },
      }
      expect(getResourceType(fontEntry)).toBe('font')
    })

    it('should identify HTML documents', () => {
      const htmlEntry: Entry = {
        ...mockEntry,
        request: { ...mockEntry.request, url: 'https://example.com/index.html' },
        response: { ...mockEntry.response, content: { size: 1000, mimeType: 'text/html' } },
      }
      expect(getResourceType(htmlEntry)).toBe('document')
    })

    it('should return other for unknown types', () => {
      const otherEntry: Entry = {
        ...mockEntry,
        request: { ...mockEntry.request, url: 'https://example.com/file.xyz' },
        response: { ...mockEntry.response, content: { size: 1000, mimeType: 'application/octet-stream' } },
      }
      expect(getResourceType(otherEntry)).toBe('other')
    })
  })

  describe('computeFilteredEntries', () => {
    const entries = [mockEntry, mockJsEntry, mockCssEntry, mockErrorEntry]

    it('should return all entries when filter is "all"', () => {
      const filters: ViewFilterState = {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
        statusClass: 'all',
      }
      expect(computeFilteredEntries(entries, filters)).toHaveLength(4)
    })

    it('filters blocked requests separately from HTTP status classes', () => {
      const blockedEntry: Entry = {
        ...mockEntry,
        response: { ...mockEntry.response, status: 0, statusText: '' },
      }
      const entriesWithStatuses = [
        mockEntry,
        { ...mockEntry, response: { ...mockEntry.response, status: 302 } },
        mockErrorEntry,
        { ...mockEntry, response: { ...mockEntry.response, status: 503 } },
        blockedEntry,
      ]

      expect(getStatusClass(blockedEntry)).toBe('failed')
      expect(
        computeFilteredEntries(entriesWithStatuses, {
          resourceType: 'all',
          searchText: '',
          showErrorsOnly: false,
          statusClass: 'failed',
        })
      ).toEqual([blockedEntry])
      expect(
        computeFilteredEntries(entriesWithStatuses, {
          resourceType: 'all',
          searchText: '',
          showErrorsOnly: false,
          statusClass: '5xx',
        })
      ).toHaveLength(1)
    })

    it('keeps informational responses out of failure triage', () => {
      const informationalEntry: Entry = {
        ...mockEntry,
        response: { ...mockEntry.response, status: 101, statusText: 'Switching Protocols' },
      }

      expect(getStatusClass(informationalEntry)).toBe('1xx')
      expect(isFailedRequest(informationalEntry)).toBe(false)
      expect(
        computeFilteredEntries([informationalEntry], {
          resourceType: 'all',
          searchText: '',
          showErrorsOnly: true,
          statusClass: 'all',
        })
      ).toEqual([])
    })

    it('should filter by resource type', () => {
      const filters: ViewFilterState = {
        resourceType: 'js',
        searchText: '',
        showErrorsOnly: false,
      }
      const result = computeFilteredEntries(entries, filters)
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(mockJsEntry)
    })

    it('should filter by search text', () => {
      const filters: ViewFilterState = {
        resourceType: 'all',
        searchText: 'app.js',
        showErrorsOnly: false,
      }
      const result = computeFilteredEntries(entries, filters)
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(mockJsEntry)
    })

    it('should filter by search text case-insensitively', () => {
      const filters: ViewFilterState = {
        resourceType: 'all',
        searchText: 'APP.JS',
        showErrorsOnly: false,
      }
      const result = computeFilteredEntries(entries, filters)
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(mockJsEntry)
    })

    it('should filter errors only', () => {
      const filters: ViewFilterState = {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: true,
      }
      const result = computeFilteredEntries(entries, filters)
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(mockErrorEntry)
    })

    it('should combine multiple filters', () => {
      const filters: ViewFilterState = {
        resourceType: 'xhr',
        searchText: 'error',
        showErrorsOnly: true,
      }
      const result = computeFilteredEntries(entries, filters)
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(mockErrorEntry)
    })

    it('should return empty array when no entries match', () => {
      const filters: ViewFilterState = {
        resourceType: 'all',
        searchText: 'nonexistent',
        showErrorsOnly: false,
      }
      expect(computeFilteredEntries(entries, filters)).toHaveLength(0)
    })
  })
})
