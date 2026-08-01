import type { ReactNode, KeyboardEvent, CSSProperties } from 'react'
import type { Entry } from '../types/har'
import { Badge } from '@/components/ui/badge'
import {
  formatBytes,
  formatTime,
  getDomain,
  getEntrySize,
  getFilename,
  getStatusVariant,
} from '../utils/requestDisplay'
import { getStatusClass } from '../utils/filterUtils'

interface RequestRowProps {
  entry: Entry
  isSelected: boolean
  onClick: () => void
  /** Precomputed name (e.g. disambiguated with extra path segments) that
   * overrides the default single-segment filename. Optional and
   * backward-compatible: omitting it preserves the original behavior. */
  displayName?: string
  /** Waterfall visualization for this row, composed by the caller so a
   * single RequestRow + WaterfallBar pair represents one visible entry. */
  waterfallBar?: ReactNode
  /** Whether this row currently owns the roving tabindex. */
  isFocused?: boolean
  /** 1-based position within the full (sorted/filtered) list, for aria-rowindex. */
  rowIndex?: number
  onFocus?: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
  style?: CSSProperties
}

export function RequestRow({
  entry,
  isSelected,
  onClick,
  displayName,
  waterfallBar,
  isFocused = false,
  rowIndex,
  onFocus,
  onKeyDown,
  style,
}: RequestRowProps) {
  const filename = displayName ?? getFilename(entry.request.url)
  const domain = getDomain(entry.request.url)
  const size = getEntrySize(entry)
  const time = entry.time
  const statusClass = getStatusClass(entry)
  const isFailed = statusClass === 'failed'

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onClick()
    }
    onKeyDown?.(event)
  }

  return (
    <div
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onFocus={onFocus}
      data-entry-id={entry._id ?? entry.request.url}
      data-row-index={rowIndex ? rowIndex - 2 : undefined}
      role="row"
      aria-selected={isSelected}
      aria-rowindex={rowIndex}
      tabIndex={isFocused ? 0 : -1}
      style={style}
      className={`request-row grid grid-cols-[minmax(0,2fr)_100px_80px_minmax(0,2fr)_120px_100px_160px] gap-4 px-6 py-2 text-sm cursor-pointer border-b border-border/60 box-border h-10 items-center hover:bg-muted/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2 transition-colors ${
        isSelected ? 'bg-accent/20 border-l-4 border-l-accent' : ''
      }`}
    >
      <div role="gridcell" className="truncate font-mono text-xs" title={entry.request.url}>
        {filename}
      </div>
      <div role="gridcell">
        <Badge
          variant={isFailed ? 'destructive' : getStatusVariant(entry.response.status)}
          className="text-xs"
          aria-label={isFailed ? 'Failed request' : `HTTP ${entry.response.status}`}
        >
          {isFailed ? 'Failed' : entry.response.status}
        </Badge>
      </div>
      <div role="gridcell" className="text-xs font-medium">
        {entry.request.method}
      </div>
      <div role="gridcell" className="truncate text-xs text-muted-foreground request-col-domain" title={domain}>
        {domain}
      </div>
      <div role="gridcell" className="text-xs text-right font-mono request-col-size">
        {formatBytes(size)}
      </div>
      <div role="gridcell" className="text-xs text-right font-mono">
        {formatTime(time)}
      </div>
      <div role="gridcell" className="request-col-waterfall px-2">
        {waterfallBar ?? null}
      </div>
    </div>
  )
}
