import { useEffect, useRef, useState } from 'react'
import { Broom, MagnifyingGlass, X } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { useHarStore } from '../store/useHarStore'
import type { ResourceType, StatusClass, ViewFilterState } from '../types/app'

const RESOURCE_TYPES: { label: string; value: ResourceType }[] = [
  { label: 'All', value: 'all' },
  { label: 'XHR', value: 'xhr' },
  { label: 'JS', value: 'js' },
  { label: 'CSS', value: 'css' },
  { label: 'Img', value: 'img' },
  { label: 'Font', value: 'font' },
  { label: 'Doc', value: 'document' },
  { label: 'Other', value: 'other' },
]

const STATUS_CLASSES: { label: string; value: StatusClass }[] = [
  { label: 'Any status', value: 'all' },
  { label: '1xx', value: '1xx' },
  { label: '2xx', value: '2xx' },
  { label: '3xx', value: '3xx' },
  { label: '4xx', value: '4xx' },
  { label: '5xx', value: '5xx' },
  { label: 'Failed', value: 'failed' },
]

const DEFAULT_FILTERS: ViewFilterState = {
  resourceType: 'all',
  searchText: '',
  showErrorsOnly: false,
  statusClass: 'all',
}

/** Input id used both here and by the global "/" keyboard shortcut. */
export const FILTER_INPUT_ID = 'request-filter-input'

export function FilterControls() {
  const viewFilters = useHarStore((state) => state.viewFilters)
  const setFilter = useHarStore((state) => state.setFilter)
  const data = useHarStore((state) => state.data)
  const selectedEntry = useHarStore((state) => state.selectedEntry)
  const filteredEntries = useHarStore((state) => state.filteredEntries)
  const [searchText, setSearchText] = useState(viewFilters.searchText)
  const statusClass = viewFilters.statusClass ?? 'all'
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setSearchText(viewFilters.searchText)
  }, [viewFilters.searchText])

  useEffect(
    () => () => {
      if (searchTimer.current) clearTimeout(searchTimer.current)
    },
    []
  )

  const updateSearch = (value: string) => {
    performance.mark('har-filter-keystroke')
    setSearchText(value)
    if (searchTimer.current) clearTimeout(searchTimer.current)

    if ((data?.log.entries.length ?? 0) < 5000) {
      setFilter({ searchText: value })
      return
    }

    searchTimer.current = setTimeout(() => {
      setFilter({ searchText: value })
      searchTimer.current = null
    }, 50)
  }

  const hasActiveFilters =
    viewFilters.resourceType !== 'all' ||
    searchText !== '' ||
    viewFilters.showErrorsOnly ||
    statusClass !== 'all'

  const clearFilters = () => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = null
    setSearchText('')
    setFilter({
      resourceType: DEFAULT_FILTERS.resourceType,
      searchText: DEFAULT_FILTERS.searchText,
      showErrorsOnly: DEFAULT_FILTERS.showErrorsOnly,
    })
    setFilter({ statusClass: DEFAULT_FILTERS.statusClass })
  }

  const isSelectedHiddenByFilter =
    !!selectedEntry && !!data && !filteredEntries.some((entry) => entry === selectedEntry)

  return (
    <div className="border-b border-border bg-card">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2">
        <div className="flex gap-1" role="group" aria-label="Resource type">
          {RESOURCE_TYPES.map((type) => (
            <Button
              key={type.value}
              variant={viewFilters.resourceType === type.value ? 'default' : 'outline'}
              size="sm"
              aria-pressed={viewFilters.resourceType === type.value}
              className="h-7 px-2 text-xs"
              onClick={() => setFilter({ resourceType: type.value })}
            >
              {type.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-1" role="group" aria-label="Status class">
          {STATUS_CLASSES.map((statusOption) => (
            <Button
              key={statusOption.value}
              variant={statusClass === statusOption.value ? 'secondary' : 'ghost'}
              size="sm"
              aria-pressed={statusClass === statusOption.value}
              className="h-7 px-2 text-xs"
              onClick={() => setFilter({ statusClass: statusOption.value })}
            >
              {statusOption.label}
            </Button>
          ))}
        </div>

        <div className="relative min-w-[180px] max-w-md flex-1">
          <MagnifyingGlass className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            id={FILTER_INPUT_ID}
            placeholder="Filter by URL..."
            value={searchText}
            onChange={(e) => updateSearch(e.target.value)}
            className="h-7 pl-8 pr-8 text-xs"
          />
          {searchText && (
            <Button
              variant="ghost"
              size="sm"
              aria-label="Clear search text"
              className="absolute right-0.5 top-1/2 h-6 w-6 -translate-y-1/2 p-0"
              onClick={() => updateSearch('')}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Checkbox
            id="errors-only"
            checked={viewFilters.showErrorsOnly}
            onCheckedChange={(checked) => setFilter({ showErrorsOnly: checked === true })}
          />
          <label htmlFor="errors-only" className="cursor-pointer select-none text-xs font-medium">
            Errors Only
          </label>
        </div>

        <div className="ml-auto flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
          <span aria-live="polite">
            {filteredEntries.length} {filteredEntries.length === 1 ? 'request' : 'requests'}
          </span>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={clearFilters}
            >
              <Broom className="h-3.5 w-3.5" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {isSelectedHiddenByFilter && (
        <div className="flex items-center justify-between gap-3 border-t border-accent/40 bg-accent/10 px-4 py-1.5 text-xs">
          <span>Selected request hidden by filter</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs underline underline-offset-2"
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        </div>
      )}
    </div>
  )
}
