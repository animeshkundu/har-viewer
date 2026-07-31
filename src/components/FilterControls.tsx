import { useEffect, useRef, useState } from 'react'
import { Broom, MagnifyingGlass, X } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { useHarStore } from '../store/useHarStore'
import type { ResourceType, ViewFilterState } from '../types/app'

const RESOURCE_TYPES: { label: string; value: ResourceType }[] = [
  { label: 'All', value: 'all' },
  { label: 'XHR', value: 'xhr' },
  { label: 'JS', value: 'js' },
  { label: 'CSS', value: 'css' },
  { label: 'Img', value: 'img' },
  { label: 'Font', value: 'font' },
]

const DEFAULT_FILTERS: ViewFilterState = {
  resourceType: 'all',
  searchText: '',
  showErrorsOnly: false,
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
    setSearchText(value)
    if (searchTimer.current) clearTimeout(searchTimer.current)

    if ((data?.log.entries.length ?? 0) < 1000) {
      setFilter({ searchText: value })
      return
    }

    searchTimer.current = setTimeout(() => {
      setFilter({ searchText: value })
      searchTimer.current = null
    }, 150)
  }

  const hasActiveFilters =
    viewFilters.resourceType !== 'all' ||
    searchText !== '' ||
    viewFilters.showErrorsOnly

  const clearFilters = () => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = null
    setSearchText('')
    setFilter(DEFAULT_FILTERS)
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
