import { ArrowClockwise, GitDiff, ShieldCheck } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { useHarStore } from '../store/useHarStore'

/**
 * Compact single-line header: identity + a couple of actions, no large
 * hero chrome eating vertical space from the inspector below.
 */
export function HeaderBar({ onCompare }: { onCompare?: () => void }) {
  const filename = useHarStore((state) => state.filename)
  const clearHarData = useHarStore((state) => state.clearHarData)

  return (
    <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4">
      <div className="flex min-w-0 items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          HAR
        </span>
        <h1 className="truncate text-sm font-medium text-foreground">
          Analyzing: {filename}
        </h1>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary sm:inline-flex">
          <ShieldCheck size={12} weight="fill" />
          Local only
        </span>
        {onCompare && (
          <Button variant="secondary" size="sm" onClick={onCompare} className="h-7 gap-1.5 px-2 text-xs">
            <GitDiff className="h-3.5 w-3.5" />
            Compare
          </Button>
        )}
        <Button variant="secondary" size="sm" onClick={clearHarData} className="h-7 gap-1.5 px-2 text-xs">
          <ArrowClockwise className="h-3.5 w-3.5" />
          Load New File
        </Button>
      </div>
    </div>
  )
}
