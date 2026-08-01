import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { CaretDown, CaretUp } from '@phosphor-icons/react'
import { useHarStore } from '../store/useHarStore'
import {
  getGlobalStartTime,
  getPageTimingMarkers,
  getTotalLogDuration,
  getWaterfallEntryTiming,
} from '../utils/timingUtils'
import { computeDisplayNames } from '../utils/requestDisplay'
import { DEFAULT_SORT, sortEntries, toggleSort, type SortColumn, type SortState } from '../utils/sortUtils'
import { useFixedHeightVirtualizer } from '../hooks/useFixedHeightVirtualizer'
import { RequestRow } from './RequestRow'
import { WaterfallBar } from './WaterfallBar'
import type { Entry } from '../types/har'

const ROW_HEIGHT = 40
const OVERSCAN = 8
const GRID_COLUMNS =
  'grid-cols-[minmax(0,2fr)_100px_80px_minmax(0,2fr)_120px_100px_160px]'

interface ColumnDef {
  key: SortColumn
  label: string
  align?: 'right'
  className?: string
}

const COLUMNS: ColumnDef[] = [
  { key: 'name', label: 'Name' },
  { key: 'status', label: 'Status' },
  { key: 'method', label: 'Method' },
  { key: 'domain', label: 'Domain', className: 'request-col-domain' },
  { key: 'size', label: 'Size', align: 'right', className: 'request-col-size' },
  { key: 'time', label: 'Time', align: 'right' },
]

function SortIndicator({ direction }: { direction: 'asc' | 'desc' }) {
  const Icon = direction === 'asc' ? CaretUp : CaretDown
  return <Icon size={11} weight="bold" aria-hidden="true" />
}

function ColumnHeader({
  column,
  sort,
  onSort,
}: {
  column: ColumnDef
  sort: SortState
  onSort: (column: SortColumn) => void
}) {
  const isActive = sort.column === column.key
  const ariaSort = isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      event.stopPropagation()
      onSort(column.key)
    }
  }

  return (
    <div
      role="columnheader"
      aria-sort={ariaSort}
      tabIndex={0}
      onClick={() => onSort(column.key)}
      onKeyDown={handleKeyDown}
      className={`flex cursor-pointer select-none items-center gap-1 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring ${
        column.align === 'right' ? 'justify-end text-right' : ''
      } ${column.className || ''}`}
    >
      <span>{column.label}</span>
      {isActive && <SortIndicator direction={sort.direction} />}
    </div>
  )
}

export function RequestListTable() {
  const filteredEntries = useHarStore((state) => state.filteredEntries)
  const data = useHarStore((state) => state.data)
  const selectedEntry = useHarStore((state) => state.selectedEntry)
  const setSelectedEntry = useHarStore((state) => state.setSelectedEntry)

  const [sort, setSort] = useState<SortState>(DEFAULT_SORT)
  const [focusedIndex, setFocusedIndex] = useState(0)
  const lastSelectedId = useRef<string | null>(null)

  const sortedEntries = useMemo(() => sortEntries(filteredEntries, sort), [filteredEntries, sort])
  const displayNames = useMemo(() => computeDisplayNames(sortedEntries), [sortedEntries])
  const globalStartTime = useMemo(() => getGlobalStartTime(sortedEntries), [sortedEntries])
  const markers = useMemo(
    () => (data ? getPageTimingMarkers(data.log, globalStartTime) : []),
    [data, globalStartTime]
  )
  const totalDuration = useMemo(
    () => getTotalLogDuration(sortedEntries, markers),
    [sortedEntries, markers]
  )

  const total = sortedEntries.length

  const { containerRef, start, end, totalHeight, offsetY, onScroll, scrollIndexIntoView } =
    useFixedHeightVirtualizer({ rowHeight: ROW_HEIGHT, overscan: OVERSCAN, total })

  // Keep the roving focus index in range, and let it follow the selected
  // entry (e.g. after a mouse click) so keyboard nav resumes from there.
  useEffect(() => {
    if (total === 0) {
      setFocusedIndex(0)
      return
    }
    if (selectedEntry) {
      const idx = sortedEntries.indexOf(selectedEntry)
      if (idx >= 0) {
        setFocusedIndex(idx)
        return
      }
    }
    setFocusedIndex((prev) => Math.min(prev, total - 1))
  }, [sortedEntries, selectedEntry, total])

  useEffect(() => {
    if (selectedEntry) {
      lastSelectedId.current = selectedEntry._id ?? selectedEntry.request.url
      return
    }

    const entryId = lastSelectedId.current
    if (!entryId) return

    requestAnimationFrame(() => {
      const row = Array.from(
        document.querySelectorAll<HTMLElement>('[data-entry-id]')
      ).find((element) => element.dataset.entryId === entryId)
      row?.focus()
    })
  }, [selectedEntry])

  if (filteredEntries.length === 0) {
    const hasNoDataAtAll = !data || data.log.entries.length === 0
    return (
      <div
        role="status"
        className="flex flex-1 flex-col items-center justify-center gap-1 py-12 text-muted-foreground"
      >
        <p>No requests found</p>
        <p className="text-xs">
          {hasNoDataAtAll
            ? 'This HAR file has no captured network requests.'
            : 'No requests match the current filters.'}
        </p>
      </div>
    )
  }

  const handleSort = (column: SortColumn) => {
    setSort((prev) => toggleSort(prev, column))
  }

  const selectRow = (entry: Entry, index: number) => {
    setSelectedEntry(entry)
    setFocusedIndex(index)
  }

  const moveFocus = (delta: number) => {
    setFocusedIndex((prev) => {
      const next = Math.min(total - 1, Math.max(0, prev + delta))
      const entry = sortedEntries[next]
      if (entry) setSelectedEntry(entry)
      scrollIndexIntoView(next)
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>(`[data-row-index="${next}"]`)?.focus()
      })
      return next
    })
  }

  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'j':
        event.preventDefault()
        moveFocus(1)
        break
      case 'ArrowUp':
      case 'k':
        event.preventDefault()
        moveFocus(-1)
        break
      case 'Enter': {
        event.preventDefault()
        const entry = sortedEntries[focusedIndex]
        if (entry) {
          setSelectedEntry(entry)
          document.getElementById('har-detail-pane')?.focus()
        }
        break
      }
      default:
        break
    }
  }

  const visibleEntries = sortedEntries.slice(start, end)

  return (
    <div
      ref={containerRef}
      onScroll={onScroll}
      onKeyDown={handleGridKeyDown}
      role="grid"
      aria-label="Requests"
      aria-rowcount={total + 1}
      aria-colcount={COLUMNS.length + 1}
      className="request-scroll-container flex-1 overflow-auto outline-none"
    >
      <div
        role="row"
        aria-rowindex={1}
        className={`request-row-header sticky top-0 z-10 grid ${GRID_COLUMNS} gap-4 border-b border-border bg-card px-6 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground`}
      >
        {COLUMNS.map((column) => (
          <ColumnHeader key={column.key} column={column} sort={sort} onSort={handleSort} />
        ))}
        <div role="columnheader" className="request-col-waterfall px-2">
          <span>Waterfall</span>
          {markers.map((marker) => (
            <span
              key={marker.label}
              className="ml-2 rounded bg-amber-300/10 px-1 py-0.5 text-[9px] normal-case tracking-normal text-amber-200"
            >
              {marker.label}
            </span>
          ))}
        </div>
      </div>

      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ position: 'absolute', top: offsetY, left: 0, right: 0 }}>
          {visibleEntries.map((entry, i) => {
            const index = start + i
            const timing = getWaterfallEntryTiming(entry, globalStartTime)
            return (
              <RequestRow
                key={entry._id ?? `${index}-${entry.request.url}`}
                entry={entry}
                isSelected={selectedEntry === entry}
                isFocused={index === focusedIndex}
                rowIndex={index + 2}
                displayName={displayNames.get(entry)}
                onClick={() => selectRow(entry, index)}
                onFocus={() => setFocusedIndex(index)}
                waterfallBar={
                  <WaterfallBar timing={timing} totalDuration={totalDuration} markers={markers} />
                }
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
