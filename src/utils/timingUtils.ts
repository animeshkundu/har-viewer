import type { Entry } from '../types/har'
import type { WaterfallEntryTiming, TimingSegment } from '../types/app'

const TIMING_COLORS: Record<string, string> = {
  blocked: '#A8A8A8',
  dns: '#4CAF50',
  ssl: '#00BCD4',
  connect: '#2196F3',
  send: '#9C27B0',
  wait: '#1565C0',
  receive: '#F44336',
}

export function getGlobalStartTime(entries: Entry[]): number {
  if (entries.length === 0) return 0

  return entries.reduce(
    (earliest, entry) =>
      Math.min(earliest, new Date(entry.startedDateTime).getTime()),
    Infinity
  )
}

export function getTotalLogDuration(entries: Entry[]): number {
  if (entries.length === 0) return 0

  const globalStartTime = getGlobalStartTime(entries)
  const maxEndTime = entries.reduce(
    (latest, entry) =>
      Math.max(latest, new Date(entry.startedDateTime).getTime() + entry.time),
    -Infinity
  )

  return maxEndTime - globalStartTime
}

export function getWaterfallEntryTiming(
  entry: Entry,
  globalStartTime: number
): WaterfallEntryTiming {
  const startTime = new Date(entry.startedDateTime).getTime() - globalStartTime
  const timings = entry.timings

  const safeValue = (value: number | undefined): number => {
    return value && value > 0 ? value : 0
  }

  const segments: TimingSegment[] = []

  const blocked = safeValue(timings.blocked)
  const dns = safeValue(timings.dns)
  const ssl = safeValue(timings.ssl)
  const connect = safeValue(timings.connect)
  const send = safeValue(timings.send)
  const wait = safeValue(timings.wait)
  const receive = safeValue(timings.receive)

  if (blocked > 0) {
    segments.push({ name: 'blocked', duration: blocked, color: TIMING_COLORS.blocked })
  }

  if (dns > 0) {
    segments.push({ name: 'dns', duration: dns, color: TIMING_COLORS.dns })
  }

  if (ssl > 0) {
    segments.push({ name: 'ssl', duration: ssl, color: TIMING_COLORS.ssl })
  }

  if (connect > 0) {
    const connectDuration = connect - ssl
    if (connectDuration > 0) {
      segments.push({
        name: 'connect',
        duration: connectDuration,
        color: TIMING_COLORS.connect,
      })
    }
  }

  if (send > 0) {
    segments.push({ name: 'send', duration: send, color: TIMING_COLORS.send })
  }

  if (wait > 0) {
    segments.push({ name: 'wait', duration: wait, color: TIMING_COLORS.wait })
  }

  if (receive > 0) {
    segments.push({ name: 'receive', duration: receive, color: TIMING_COLORS.receive })
  }

  const totalDuration = segments.reduce((sum, seg) => sum + seg.duration, 0)

  return {
    startTime,
    segments,
    totalDuration,
  }
}
