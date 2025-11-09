import { ArrowClockwise } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { useHarStore } from '../store/useHarStore'

export function HeaderBar() {
  const filename = useHarStore((state) => state.filename)
  const clearHarData = useHarStore((state) => state.clearHarData)

  return (
    <div className="bg-primary text-primary-foreground px-6 py-4 flex items-center justify-between">
      <h1 className="text-lg font-semibold">Analyzing: {filename}</h1>
      <Button
        variant="secondary"
        size="sm"
        onClick={clearHarData}
        className="gap-2"
      >
        <ArrowClockwise className="w-4 h-4" />
        Load New File
      </Button>
    </div>
  )
}
