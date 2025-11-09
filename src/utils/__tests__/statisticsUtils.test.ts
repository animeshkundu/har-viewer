import { describe, it, expect } from 'vitest'
import { computeStatistics } from '../statisticsUtils'
import { mockHarData, mockHarDataNoPages } from '../../test/mocks/har-data'

describe('statisticsUtils', () => {
  describe('computeStatistics', () => {
    it('should compute statistics with page timings', () => {
      const stats = computeStatistics(mockHarData.log)

      expect(stats.totalRequests).toBe(4)
      expect(stats.totalTransferred).toBeGreaterThan(0)
      expect(stats.totalResourceSize).toBeGreaterThan(0)
      expect(stats.pageLoadTime).toBe(1000)
      expect(stats.domContentLoadedTime).toBe(500)
    })

    it('should compute statistics without page timings', () => {
      const stats = computeStatistics(mockHarDataNoPages.log)

      expect(stats.totalRequests).toBe(2)
      expect(stats.totalTransferred).toBeGreaterThan(0)
      expect(stats.totalResourceSize).toBeGreaterThan(0)
      expect(stats.pageLoadTime).toBeGreaterThan(0)
      expect(stats.domContentLoadedTime).toBe(0)
    })

    it('should handle empty entries', () => {
      const emptyLog = {
        version: '1.2',
        creator: { name: 'Test', version: '1.0' },
        entries: [],
      }

      const stats = computeStatistics(emptyLog)

      expect(stats.totalRequests).toBe(0)
      expect(stats.totalTransferred).toBe(0)
      expect(stats.totalResourceSize).toBe(0)
      expect(stats.pageLoadTime).toBe(0)
      expect(stats.domContentLoadedTime).toBe(0)
    })

    it('should handle negative bodySize values', () => {
      const logWithNegative = {
        version: '1.2',
        creator: { name: 'Test', version: '1.0' },
        entries: [
          {
            ...mockHarDataNoPages.log.entries[0],
            response: {
              ...mockHarDataNoPages.log.entries[0].response,
              bodySize: -1,
            },
          },
        ],
      }

      const stats = computeStatistics(logWithNegative)

      expect(stats.totalTransferred).toBe(0)
    })
  })
})
