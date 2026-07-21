import { Gauge, HardDrive, HourglassHigh } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Entry } from '../types/har'
import type {
  PerformanceInsight,
  PerformanceInsights,
} from '../utils/performanceUtils'

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / Math.pow(1024, unitIndex)).toFixed(1)} ${units[unitIndex]}`
}

function formatTime(milliseconds: number): string {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) return '0ms'
  if (milliseconds < 1000) return `${milliseconds.toFixed(0)}ms`
  return `${(milliseconds / 1000).toFixed(2)}s`
}

function getRequestName(url: string): string {
  try {
    const parsedUrl = new URL(url)
    const pathParts = parsedUrl.pathname.split('/')
    return pathParts[pathParts.length - 1] || parsedUrl.hostname
  } catch {
    return url
  }
}

interface InsightGroupProps {
  title: string
  insights: PerformanceInsight[]
  selectedEntry: Entry | null
  onSelect: (entry: Entry) => void
  formatValue: (value: number) => string
  icon: typeof Gauge
}

function InsightGroup({
  title,
  insights,
  selectedEntry,
  onSelect,
  formatValue,
  icon: Icon,
}: InsightGroupProps) {
  return (
    <Card className="min-w-0 gap-3 py-4">
      <CardHeader className="px-4">
        <CardTitle className="flex items-center gap-2 text-sm">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon size={17} weight="fill" />
          </span>
          <h3>{title}</h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 px-4">
        {insights.map(({ entry, value }, index) => {
          const isSelected = selectedEntry === entry
          const metric = formatValue(value)
          const name = getRequestName(entry.request.url)

          return (
            <button
              key={`${entry.startedDateTime}-${entry.request.url}-${index}`}
              type="button"
              aria-label={`${title}: ${name}, ${metric}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(entry)}
              className={`flex min-w-0 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected ? 'border-primary bg-primary/5' : 'bg-card'
              }`}
            >
              <span className="min-w-0">
                <span className="block truncate font-mono text-xs font-medium">{name}</span>
                <span
                  className="block truncate text-[11px] text-muted-foreground"
                  title={entry.request.url}
                >
                  {entry.request.url}
                </span>
              </span>
              <span className="shrink-0 rounded-md bg-muted px-2 py-1 font-mono text-xs font-semibold">
                {metric}
              </span>
            </button>
          )
        })}
      </CardContent>
    </Card>
  )
}

interface PerformanceInsightGroupsProps {
  insights: PerformanceInsights
  selectedEntry: Entry | null
  onSelect: (entry: Entry) => void
}

export function PerformanceInsightGroups({
  insights,
  selectedEntry,
  onSelect,
}: PerformanceInsightGroupsProps) {
  const groups = [
    {
      title: 'Slowest Requests',
      insights: insights.slowestRequests,
      icon: Gauge,
      formatValue: formatTime,
    },
    {
      title: 'Largest Responses',
      insights: insights.largestResponses,
      icon: HardDrive,
      formatValue: formatBytes,
    },
    {
      title: 'Slow TTFB',
      insights: insights.slowestTtfb,
      icon: HourglassHigh,
      formatValue: formatTime,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {groups.map((group) => (
        <InsightGroup
          key={group.title}
          {...group}
          selectedEntry={selectedEntry}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
