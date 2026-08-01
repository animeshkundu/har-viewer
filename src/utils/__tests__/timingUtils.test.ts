import { describe, it, expect } from 'vitest'
import {
  getGlobalStartTime,
  getPageTimingMarkers,
  getTotalLogDuration,
  getWaterfallEntryTiming,
} from '../timingUtils'
import { mockEntry, mockJsEntry, mockCssEntry } from '../../test/mocks/har-data'

describe('timingUtils', () => {
  describe('getGlobalStartTime', () => {
    it('should return earliest start time', () => {
      const entries = [mockEntry, mockJsEntry, mockCssEntry]
      const startTime = getGlobalStartTime(entries)
      expect(startTime).toBe(new Date('2024-01-01T00:00:00.000Z').getTime())
    })

    it('should return 0 for empty array', () => {
      expect(getGlobalStartTime([])).toBe(0)
    })
  })

  describe('getTotalLogDuration', () => {
    it('should calculate total duration correctly', () => {
      const entries = [mockEntry, mockJsEntry]
      const duration = getTotalLogDuration(entries)
      expect(duration).toBeGreaterThan(0)
    })

    it('should return 0 for empty array', () => {
      expect(getTotalLogDuration([])).toBe(0)
    })
  })

  describe('getPageTimingMarkers', () => {
    it('places page lifecycle events on the capture timeline', () => {
      const markers = getPageTimingMarkers(
        {
          version: '1.2',
          creator: { name: 'test', version: '1' },
          pages: [
            {
              id: 'page',
              title: 'https://example.com',
              startedDateTime: '2024-01-01T00:00:00.000Z',
              pageTimings: { onContentLoad: 500, onLoad: 1000 },
            },
          ],
          entries: [],
        },
        new Date('2024-01-01T00:00:00.000Z').getTime()
      )

      expect(markers).toEqual([
        { label: 'DOMContentLoaded', offset: 500 },
        { label: 'Load', offset: 1000 },
      ])
      expect(getTotalLogDuration([mockEntry], markers)).toBe(1000)
    })
  })

  describe('getWaterfallEntryTiming', () => {
    it('should compute timing segments correctly', () => {
      const globalStartTime = new Date('2024-01-01T00:00:00.000Z').getTime()
      const timing = getWaterfallEntryTiming(mockEntry, globalStartTime)

      expect(timing.startTime).toBe(0)
      expect(timing.segments).toHaveLength(7)
      expect(timing.totalDuration).toBeGreaterThan(0)
    })

    it('should handle missing timing values', () => {
      const entryWithMissingTimings = {
        ...mockEntry,
        timings: {
          send: 5,
          wait: 40,
          receive: 25,
        },
      }

      const globalStartTime = new Date('2024-01-01T00:00:00.000Z').getTime()
      const timing = getWaterfallEntryTiming(entryWithMissingTimings, globalStartTime)

      expect(timing.segments.length).toBe(3)
      expect(timing.totalDuration).toBe(70)
    })

    it('should handle negative timing values', () => {
      const entryWithNegativeTimings = {
        ...mockEntry,
        timings: {
          blocked: -1,
          dns: -1,
          connect: 10,
          ssl: 5,
          send: 5,
          wait: 40,
          receive: 25,
        },
      }

      const globalStartTime = new Date('2024-01-01T00:00:00.000Z').getTime()
      const timing = getWaterfallEntryTiming(entryWithNegativeTimings, globalStartTime)

      expect(timing.segments.every((s) => s.duration >= 0)).toBe(true)
    })

    it('should handle ssl within connect timing', () => {
      const entryWithSsl = {
        ...mockEntry,
        timings: {
          connect: 20,
          ssl: 10,
          send: 5,
          wait: 40,
          receive: 25,
        },
      }

      const globalStartTime = new Date('2024-01-01T00:00:00.000Z').getTime()
      const timing = getWaterfallEntryTiming(entryWithSsl, globalStartTime)

      const sslSegment = timing.segments.find((s) => s.name === 'ssl')
      const connectSegment = timing.segments.find((s) => s.name === 'connect')

      expect(sslSegment?.duration).toBe(10)
      expect(connectSegment?.duration).toBe(10)
      expect(timing.segments.map((segment) => segment.name)).toEqual([
        'connect',
        'ssl',
        'send',
        'wait',
        'receive',
      ])
    })
  })
})
