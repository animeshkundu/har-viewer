import type { WaterfallEntryTiming } from '../types/app'

interface WaterfallBarProps {
  timing: WaterfallEntryTiming
  totalDuration: number
}

export function WaterfallBar({ timing, totalDuration }: WaterfallBarProps) {
  if (totalDuration === 0) return null

  const startPercent = (timing.startTime / totalDuration) * 100
  const segments = timing.segments

  return (
    <div className="flex items-center h-6 w-full">
      <div
        className="h-full"
        style={{ width: `${startPercent}%` }}
      />
      <div className="flex h-full">
        {segments.map((segment, index) => {
          const segmentPercent = (segment.duration / totalDuration) * 100
          return (
            <div
              key={index}
              className="h-full"
              style={{
                width: `${segmentPercent}%`,
                backgroundColor: segment.color,
                minWidth: segmentPercent > 0.5 ? undefined : '1px',
              }}
              title={`${segment.name}: ${segment.duration.toFixed(2)}ms`}
            />
          )
        })}
      </div>
    </div>
  )
}
