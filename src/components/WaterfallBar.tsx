import type { WaterfallEntryTiming, WaterfallMarker } from '../types/app'

interface WaterfallBarProps {
  timing: WaterfallEntryTiming
  totalDuration: number
  markers?: WaterfallMarker[]
}

export function WaterfallBar({ timing, totalDuration, markers = [] }: WaterfallBarProps) {
  if (totalDuration === 0) return null

  const startPercent = (timing.startTime / totalDuration) * 100
  let offsetPercent = startPercent

  return (
    <div
      className="relative h-6 w-full min-w-0"
      aria-label={`Request timing: ${timing.totalDuration.toFixed(0)}ms`}
    >
      {markers.map((marker) => {
        const left = Math.min(100, Math.max(0, (marker.offset / totalDuration) * 100))
        return (
          <div
            key={marker.label}
            data-testid="waterfall-marker"
            className="absolute inset-y-0 z-10 border-l border-dashed border-amber-300/80"
            style={{ left: `${left}%` }}
            title={`${marker.label}: ${marker.offset.toFixed(0)}ms`}
            aria-label={`${marker.label} at ${marker.offset.toFixed(0)}ms`}
          />
        )
      })}
      {timing.segments.map((segment, index) => {
        const segmentPercent = (segment.duration / totalDuration) * 100
        const left = offsetPercent
        offsetPercent += segmentPercent
        return (
          <div
            key={`${segment.name}-${index}`}
            data-testid={`waterfall-segment-${segment.name}`}
            className="absolute inset-y-0 rounded-[1px]"
            style={{
              left: `${left}%`,
              width: `${segmentPercent}%`,
              backgroundColor: segment.color,
              minWidth: segmentPercent > 0.5 ? undefined : '2px',
            }}
            title={`${segment.name}: ${segment.duration.toFixed(2)}ms`}
          />
        )
      })}
    </div>
  )
}
