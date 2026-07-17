import { MagnifyingGlass, X } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { useHarStore } from '../store/useHarStore'
import type { ResourceType } from '../types/app'
import { getPresentMethods } from '../utils/filterUtils'

const RESOURCE_TYPES: { label: string; value: ResourceType }[] = [
  { label: 'All', value: 'all' },
  { label: 'XHR', value: 'xhr' },
  { label: 'JS', value: 'js' },
  { label: 'CSS', value: 'css' },
  { label: 'Img', value: 'img' },
  { label: 'Font', value: 'font' },
]

const METHOD_CHIPS = ['GET', 'POST', 'PUT', 'DELETE']

export function FilterControls() {
  const viewFilters = useHarStore((state) => state.viewFilters)
  const setFilter = useHarStore((state) => state.setFilter)
  const entries = useHarStore((state) => state.data?.log.entries)
  const selectedMethods = viewFilters.methods ?? []
  const methods = [
    ...new Set([...METHOD_CHIPS, ...getPresentMethods(entries ?? [])]),
  ]

  const toggleMethod = (method: string) => {
    const nextMethods = selectedMethods.includes(method)
      ? selectedMethods.filter((selectedMethod) => selectedMethod !== method)
      : [...selectedMethods, method]

    setFilter({ methods: nextMethods })
  }

  return (
    <div className="flex flex-wrap items-center gap-4 px-6 py-4 bg-card border-b">
      <div className="flex gap-2">
        {RESOURCE_TYPES.map((type) => (
          <Button
            key={type.value}
            variant={viewFilters.resourceType === type.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter({ resourceType: type.value })}
          >
            {type.label}
          </Button>
        ))}
      </div>

      <div className="flex gap-2">
        <Button
          variant={selectedMethods.length === 0 ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter({ methods: [] })}
        >
          All Methods
        </Button>
        {methods.map((method) => (
          <Button
            key={method}
            variant={selectedMethods.includes(method) ? 'default' : 'outline'}
            size="sm"
            onClick={() => toggleMethod(method)}
          >
            {method}
          </Button>
        ))}
      </div>

      <div className="flex-1 min-w-[200px] max-w-md relative">
        <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Filter by URL..."
          value={viewFilters.searchText}
          onChange={(e) => setFilter({ searchText: e.target.value })}
          className="pl-10 pr-10"
        />
        {viewFilters.searchText && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
            onClick={() => setFilter({ searchText: '' })}
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="errors-only"
          checked={viewFilters.showErrorsOnly}
          onCheckedChange={(checked) =>
            setFilter({ showErrorsOnly: checked === true })
          }
        />
        <label
          htmlFor="errors-only"
          className="text-sm font-medium cursor-pointer select-none"
        >
          Errors Only
        </label>
      </div>
    </div>
  )
}
