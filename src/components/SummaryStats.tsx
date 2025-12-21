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
    <div className="bg-gradient-to-r from-muted/40 via-card to-muted/50 border-b px-6 py-5 shadow-inner">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={index}
              className="flex items-center gap-3 rounded-xl border bg-card/70 px-4 py-3 shadow-sm backdrop-blur"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon size={18} weight="fill" />
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {stat.label}
                </p>
                <p className="text-base font-semibold text-foreground">{stat.value}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
