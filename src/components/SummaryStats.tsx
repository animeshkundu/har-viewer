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

export function SummaryStats() {
  const statistics = useHarStore((state) => state.statistics)

  const stats = [
    { label: 'Requests', value: statistics.totalRequests.toString() },
    { label: 'Transferred', value: formatBytes(statistics.totalTransferred) },
    { label: 'Resources', value: formatBytes(statistics.totalResourceSize) },
    { label: 'Load Time', value: formatTime(statistics.pageLoadTime) },
  ]

  if (statistics.domContentLoadedTime > 0) {
    stats.push({
      label: 'DOMContentLoaded',
      value: formatTime(statistics.domContentLoadedTime),
    })
  }

  return (
    <div className="bg-card border-b px-6 py-4">
      <div className="flex flex-wrap gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">{stat.label}:</span>
            <span className="text-sm font-semibold">{stat.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
