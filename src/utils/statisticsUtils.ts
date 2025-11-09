import type { Log } from '../types/har'
import type { Statistics } from '../types/app'

export function computeStatistics(log: Log): Statistics {
  const entries = log.entries || []

  const totalRequests = entries.length

  let totalTransferred = 0
  let totalResourceSize = 0

  entries.forEach((entry) => {
    totalTransferred += entry.response.bodySize > 0 ? entry.response.bodySize : 0
    totalResourceSize += entry.response.content.size > 0 ? entry.response.content.size : 0
  })

  let pageLoadTime = 0
  let domContentLoadedTime = 0

  if (log.pages && log.pages.length > 0) {
    const firstPage = log.pages[0]
    pageLoadTime = firstPage.pageTimings.onLoad || 0
    domContentLoadedTime = firstPage.pageTimings.onContentLoad || 0
  } else if (entries.length > 0) {
    const startTimes = entries.map((e) => new Date(e.startedDateTime).getTime())
    const minStartTime = Math.min(...startTimes)
    const maxEndTime = Math.max(
      ...entries.map((e) => new Date(e.startedDateTime).getTime() + e.time)
    )
    pageLoadTime = maxEndTime - minStartTime
  }

  return {
    totalRequests,
    totalTransferred,
    totalResourceSize,
    pageLoadTime,
    domContentLoadedTime,
  }
}
