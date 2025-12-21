import { ArrowClockwise, ShieldCheck } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { useHarStore } from '../store/useHarStore'

export function HeaderBar() {
  const filename = useHarStore((state) => state.filename)
  const clearHarData = useHarStore((state) => state.clearHarData)

  return (
    <div className="bg-gradient-to-r from-[#0f182b] via-[#15243a] to-[#1f3852] text-primary-foreground px-6 py-5 shadow-lg border-b border-primary/20">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.2em] text-primary-foreground/80">
            HAR Session
          </p>
          <h1 className="text-xl font-semibold">Analyzing: {filename}</h1>
          <p className="text-sm text-primary-foreground/70">
            Real-time filtering, timelines, and details — all kept local to your browser.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-semibold">
            <ShieldCheck size={14} weight="fill" />
            Secure & Local
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={clearHarData}
            className="gap-2 shadow-md"
          >
            <ArrowClockwise className="w-4 h-4" />
            Load New File
          </Button>
        </div>
      </div>
    </div>
  )
}
