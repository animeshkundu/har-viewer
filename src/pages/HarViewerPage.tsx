import { lazy, Suspense, useEffect, useState, type KeyboardEvent } from 'react'
import { HeaderBar } from '../components/HeaderBar'
import { SummaryStats } from '../components/SummaryStats'
import { RequestListView } from '../components/RequestListView'
import { DetailPane } from '../components/DetailPane'
import { DetailIdentityHeader } from '../components/DetailIdentityHeader'
import { DomainInsights } from '../components/DomainInsights'
import { useHarStore } from '../store/useHarStore'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'

const HarComparePanel = lazy(() =>
  import('../components/HarComparePanel').then(({ HarComparePanel: ComparePanel }) => ({
    default: ComparePanel,
  }))
)

/**
 * Desktop (>=1024px): persistent, resizable split view (list left, detail
 * right via `react-resizable-panels`). Below that breakpoint the same panels
 * are stacked via CSS (see `.har-inspector-panels` in index.css) and the
 * detail panel becomes a full-screen overlay that slides in once a request
 * is selected.
 */
export function HarViewerPage() {
  const selectedEntry = useHarStore((state) => state.selectedEntry)
  const data = useHarStore((state) => state.data)
  const filename = useHarStore((state) => state.filename)
  // See DetailIdentityHeader for why this can't rely on truthiness alone in
  // legacy tests that mock the store with `mockReturnValue`.
  const hasSelection = !!selectedEntry && !!selectedEntry.request
  const [isOverlayLayout, setIsOverlayLayout] = useState(false)
  const [isComparing, setIsComparing] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023.98px)')
    const updateLayout = () => setIsOverlayLayout(media.matches)
    media.addEventListener('change', updateLayout)
    updateLayout()
    return () => media.removeEventListener('change', updateLayout)
  }, [])

  useEffect(() => {
    if (!isOverlayLayout || !hasSelection) return
    requestAnimationFrame(() => document.getElementById('har-detail-pane')?.focus())
  }, [hasSelection, isOverlayLayout])

  const trapOverlayFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isOverlayLayout || !hasSelection || event.key !== 'Tab') return

    const focusable = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    )
    if (focusable.length === 0) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <HeaderBar onCompare={() => setIsComparing(true)} />
      <SummaryStats />
      <DomainInsights />
      {isComparing && data && (
        <Suspense fallback={null}>
          <HarComparePanel
            currentHar={data}
            currentFilename={filename}
            onClose={() => setIsComparing(false)}
          />
        </Suspense>
      )}
      <ResizablePanelGroup direction="horizontal" className="har-inspector-panels flex-1 overflow-hidden">
        <ResizablePanel
          defaultSize={60}
          minSize={30}
          aria-hidden={isOverlayLayout && hasSelection}
          inert={isOverlayLayout && hasSelection}
          className="flex min-w-0 flex-col overflow-hidden"
        >
          <RequestListView />
        </ResizablePanel>
        <ResizableHandle withHandle className="har-resize-handle" />
        <ResizablePanel
          defaultSize={40}
          minSize={20}
          role={isOverlayLayout && hasSelection ? 'dialog' : undefined}
          aria-modal={isOverlayLayout && hasSelection ? true : undefined}
          aria-label={isOverlayLayout && hasSelection ? 'Request details' : undefined}
          onKeyDown={trapOverlayFocus}
          className={`har-detail-panel flex flex-col overflow-hidden${
            hasSelection ? ' har-detail-open' : ''
          }`}
        >
          <DetailIdentityHeader />
          <DetailPane />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
