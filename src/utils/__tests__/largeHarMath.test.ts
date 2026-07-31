import { describe, expect, it } from 'vitest'
import { mockEntry } from '../../test/mocks/har-data'
import { computeStatistics } from '../statisticsUtils'
import { getGlobalStartTime, getTotalLogDuration } from '../timingUtils'

const ENTRY_COUNT = 70_000
const START_TIME = Date.parse('2024-01-01T00:00:00.000Z')

function makeLargeEntrySet() {
  return Array.from({ length: ENTRY_COUNT }, (_, index) => ({
    ...mockEntry,
    startedDateTime: new Date(START_TIME + index).toISOString(),
    time: 10,
  }))
}

describe('large HAR calculations', () => {
  it('computes waterfall bounds beyond JavaScript argument limits', () => {
    const entries = makeLargeEntrySet()

    expect(getGlobalStartTime(entries)).toBe(START_TIME)
    expect(getTotalLogDuration(entries)).toBe(ENTRY_COUNT - 1 + 10)
  })

  it('computes summary statistics beyond JavaScript argument limits', () => {
    const entries = makeLargeEntrySet()
    const statistics = computeStatistics({
      version: '1.2',
      creator: { name: 'fixture', version: '1.0' },
      entries,
    })

    expect(statistics.totalRequests).toBe(ENTRY_COUNT)
    expect(statistics.pageLoadTime).toBe(ENTRY_COUNT - 1 + 10)
  })
})
