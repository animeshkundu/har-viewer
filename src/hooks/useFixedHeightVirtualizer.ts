import { useCallback, useEffect, useRef, useState } from 'react'
import { computeVirtualRange } from '../utils/virtualization'

export interface UseFixedHeightVirtualizerOptions {
  rowHeight: number
  overscan: number
  total: number
}

export interface UseFixedHeightVirtualizerResult {
  containerRef: React.RefObject<HTMLDivElement | null>
  start: number
  end: number
  totalHeight: number
  offsetY: number
  scrollTop: number
  onScroll: () => void
  scrollIndexIntoView: (index: number) => void
}

/**
 * Fixed-height virtualization for large flat lists. Renders only the rows
 * inside (and slightly around, via `overscan`) the visible viewport, backed
 * by a full-height spacer so native scrollbars stay proportional.
 *
 * Falls back to a sensible assumed viewport when the container hasn't been
 * measured yet (height 0), which happens in test environments without a
 * real layout engine — this keeps small lists (1-2 rows) fully rendered.
 */
export function useFixedHeightVirtualizer({
  rowHeight,
  overscan,
  total,
}: UseFixedHeightVirtualizerOptions): UseFixedHeightVirtualizerResult {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(0)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const measure = () => setViewportHeight(el.clientHeight)
    measure()

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure)
      observer.observe(el)
      return () => observer.disconnect()
    }

    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const onScroll = useCallback(() => {
    const el = containerRef.current
    if (el) setScrollTop(el.scrollTop)
  }, [])

  const scrollIndexIntoView = useCallback(
    (index: number) => {
      const el = containerRef.current
      if (!el) return

      const viewport = el.clientHeight || viewportHeight
      const rowTop = index * rowHeight
      const rowBottom = rowTop + rowHeight
      const currentScrollTop = el.scrollTop

      let next: number | null = null
      if (rowTop < currentScrollTop) {
        next = rowTop
      } else if (viewport > 0 && rowBottom > currentScrollTop + viewport) {
        next = rowBottom - viewport
      }

      if (next !== null && next !== currentScrollTop) {
        el.scrollTop = next
        setScrollTop(next)
      }
    },
    [rowHeight, viewportHeight]
  )

  const { start, end } = computeVirtualRange({
    scrollTop,
    viewportHeight,
    rowHeight,
    overscan,
    total,
  })

  return {
    containerRef,
    start,
    end,
    totalHeight: total * rowHeight,
    offsetY: start * rowHeight,
    scrollTop,
    onScroll,
    scrollIndexIntoView,
  }
}
