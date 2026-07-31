/**
 * Pure windowing math for fixed-height row virtualization. Kept dependency
 * free (no DOM/React) so it can be unit tested deterministically and reused
 * by the virtualization hook.
 */

export interface VirtualRangeInput {
  /** Current scroll offset, in pixels, of the scrollable container. */
  scrollTop: number
  /** Measured height of the scrollable viewport. May be 0 (e.g. in a test
   * environment without real layout) in which case a sensible fallback
   * viewport is assumed. */
  viewportHeight: number
  /** Fixed height of a single row, in pixels. */
  rowHeight: number
  /** Extra rows to render above/below the visible window. */
  overscan: number
  /** Total number of rows available. */
  total: number
}

export interface VirtualRange {
  /** Inclusive start index of the rows to render. */
  start: number
  /** Exclusive end index of the rows to render. */
  end: number
}

/** Rows assumed visible when the container hasn't been measured yet (e.g.
 * happy-dom/jsdom without a layout engine, or before the first paint). */
const FALLBACK_VISIBLE_ROWS = 15

export function computeVirtualRange({
  scrollTop,
  viewportHeight,
  rowHeight,
  overscan,
  total,
}: VirtualRangeInput): VirtualRange {
  if (total <= 0 || rowHeight <= 0) {
    return { start: 0, end: 0 }
  }

  const effectiveViewportHeight =
    viewportHeight > 0 ? viewportHeight : rowHeight * FALLBACK_VISIBLE_ROWS

  const visibleCount = Math.max(1, Math.ceil(effectiveViewportHeight / rowHeight))
  const firstVisibleIndex = Math.max(0, Math.floor(scrollTop / rowHeight))

  const start = Math.max(0, firstVisibleIndex - overscan)
  const end = Math.min(total, firstVisibleIndex + visibleCount + overscan)

  return { start, end: Math.max(start, end) }
}
