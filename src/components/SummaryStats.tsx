import { CloudArrowDown, Lightning, Timer, WaveSawtooth } from '@phosphor-icons/react'
import { useHarStore } from '../store/useHarStore'

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

function formatTime(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

/**
 * Compact session metrics strip — a single dense row rather than large
 * cards, so the inspector below keeps as much vertical space as possible.
 */
export function SummaryStats() {
  const statistics = useHarStore((state) => state.statistics)

  const stats = [
    { label: 'Requests', value: statistics.totalRequests.toString(), icon: Lightning },
    { label: 'Transferred', value: formatBytes(statistics.totalTransferred), icon: CloudArrowDown },
    { label: 'Resources', value: formatBytes(statistics.totalResourceSize), icon: WaveSawtooth },
    { label: 'Load Time', value: formatTime(statistics.pageLoadTime), icon: Timer },
  ]

  if (statistics.domContentLoadedTime > 0) {
    stats.push({
      label: 'DOMContentLoaded',
      value: formatTime(statistics.domContentLoadedTime),
      icon: Timer,
    })
  }

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-1 border-b border-border bg-muted/20 px-4 py-1.5">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <div key={index} className="flex items-center gap-1.5 text-xs">
            <Icon size={13} className="text-primary" />
            <span className="text-muted-foreground">{stat.label}</span>
            <span className="font-semibold text-foreground">{stat.value}</span>
          </div>
        )
      })}
    </div>
  )
}
