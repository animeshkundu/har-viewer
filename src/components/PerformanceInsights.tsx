import { lazy, Suspense, useMemo, useState } from 'react'
import { useHarStore } from '../store/useHarStore'
import type { Entry } from '../types/har'
import { computePerformanceInsights } from '../utils/performanceUtils'

const PerformanceInsightGroups = lazy(async () => {
  const module = await import('./PerformanceInsightGroups')
  return { default: module.PerformanceInsightGroups }
})

export function PerformanceInsights() {
  const [isOpen, setIsOpen] = useState(false)
  const state = useHarStore((storeState) => storeState)
  const data = state?.data
  const insights = useMemo(
    () => computePerformanceInsights(data?.log.entries ?? []),
    [data]
  )

  if (!data || data.log.entries.length === 0) {
    return null
  }

  const { selectedEntry, setSelectedEntry } = state
  const selectEntry = (entry: Entry) => {
    setSelectedEntry(entry)
    setIsOpen(false)
  }

  return (
    <section
      aria-labelledby="performance-insights-title"
      className="relative z-20 shrink-0 border-b bg-muted/20 px-6 py-3"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="performance-insights-title" className="text-sm font-semibold">
            Performance Insights
          </h2>
          <p className="text-xs text-muted-foreground">
            Review requests with the greatest performance impact.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="performance-insights-content"
          onClick={() => setIsOpen((open) => !open)}
          className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-xs font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isOpen ? 'Hide insights' : 'View insights'}
          <span aria-hidden="true">{isOpen ? '-' : '+'}</span>
        </button>
      </div>
      {isOpen && (
        <div
          id="performance-insights-content"
          className="fixed inset-x-0 bottom-0 z-30 max-h-[calc(100dvh-1rem)] overflow-auto border-t bg-background shadow-lg lg:absolute lg:bottom-auto lg:top-full lg:z-auto lg:max-h-[calc(100dvh-18rem)] lg:border-t-0 lg:border-b"
        >
          <div className="sticky top-0 z-10 flex justify-end border-b bg-background px-6 py-2 lg:hidden">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-md px-3 py-2 text-xs font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Close insights
            </button>
          </div>
          <div className="px-6 py-4">
            <Suspense
              fallback={
                <p role="status" className="py-8 text-center text-sm text-muted-foreground">
                  Loading performance insights...
                </p>
              }
            >
              <PerformanceInsightGroups
                insights={insights}
                selectedEntry={selectedEntry}
                onSelect={selectEntry}
              />
            </Suspense>
          </div>
        </div>
      )}
    </section>
  )
}
