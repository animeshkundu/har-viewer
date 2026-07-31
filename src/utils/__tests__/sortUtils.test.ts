import { describe, it, expect } from 'vitest'
import { DEFAULT_SORT, sortEntries, toggleSort } from '../sortUtils'
import { mockEntry, mockJsEntry, mockCssEntry, mockErrorEntry } from '../../test/mocks/har-data'

describe('sortUtils', () => {
  describe('toggleSort', () => {
    it('starts a new column ascending', () => {
      const next = toggleSort(DEFAULT_SORT, 'name')
      expect(next).toEqual({ column: 'name', direction: 'asc' })
    })

    it('flips direction when toggling the same column again', () => {
      const asc = toggleSort(DEFAULT_SORT, 'status')
      const desc = toggleSort(asc, 'status')
      expect(desc).toEqual({ column: 'status', direction: 'desc' })
      const backToAsc = toggleSort(desc, 'status')
      expect(backToAsc).toEqual({ column: 'status', direction: 'asc' })
    })

    it('resets to ascending when switching to a different column', () => {
      const nameDesc: { column: 'name'; direction: 'desc' } = { column: 'name', direction: 'desc' }
      const switched = toggleSort(nameDesc, 'time')
      expect(switched).toEqual({ column: 'time', direction: 'asc' })
    })
  })

  describe('sortEntries', () => {
    const entries = [mockEntry, mockJsEntry, mockCssEntry, mockErrorEntry]

    it('returns entries unchanged (same order) when no column is set', () => {
      const result = sortEntries(entries, DEFAULT_SORT)
      expect(result).toEqual(entries)
    })

    it('does not mutate the input array', () => {
      const copy = [...entries]
      sortEntries(entries, { column: 'name', direction: 'asc' })
      expect(entries).toEqual(copy)
    })

    it('sorts by name ascending using the filename', () => {
      const result = sortEntries(entries, { column: 'name', direction: 'asc' })
      const names = result.map((e) => new URL(e.request.url).pathname.split('/').pop())
      const sortedNames = [...names].sort((a, b) => (a! < b! ? -1 : a! > b! ? 1 : 0))
      expect(names).toEqual(sortedNames)
    })

    it('sorts by name descending', () => {
      const asc = sortEntries(entries, { column: 'name', direction: 'asc' })
      const desc = sortEntries(entries, { column: 'name', direction: 'desc' })
      expect(desc).toEqual([...asc].reverse())
    })

    it('sorts by status numerically', () => {
      const result = sortEntries(entries, { column: 'status', direction: 'asc' })
      const statuses = result.map((e) => e.response.status)
      for (let i = 1; i < statuses.length; i++) {
        expect(statuses[i]).toBeGreaterThanOrEqual(statuses[i - 1])
      }
    })

    it('sorts by time numerically descending', () => {
      const withTimes = entries.map((e, i) => ({ ...e, time: (i + 1) * 100 }))
      const result = sortEntries(withTimes, { column: 'time', direction: 'desc' })
      const times = result.map((e) => e.time)
      for (let i = 1; i < times.length; i++) {
        expect(times[i]).toBeLessThanOrEqual(times[i - 1])
      }
    })

    it('sorts by size numerically', () => {
      const result = sortEntries(entries, { column: 'size', direction: 'asc' })
      const sizes = result.map((e) =>
        e.response.bodySize > 0 ? e.response.bodySize : e.response.content.size
      )
      for (let i = 1; i < sizes.length; i++) {
        expect(sizes[i]).toBeGreaterThanOrEqual(sizes[i - 1])
      }
    })

    it('sorts by domain and method without throwing', () => {
      expect(() => sortEntries(entries, { column: 'domain', direction: 'asc' })).not.toThrow()
      expect(() => sortEntries(entries, { column: 'method', direction: 'desc' })).not.toThrow()
    })

    it('preserves object identity of entries when sorting (selection safe)', () => {
      const result = sortEntries(entries, { column: 'name', direction: 'asc' })
      for (const entry of result) {
        expect(entries).toContain(entry)
      }
    })
  })
})
