import { useMemo, useRef, useState } from 'react'
import { FileArrowUp, X } from '@phosphor-icons/react'
import type { Har } from '../types/har'
import type { CompareCategory } from '../types/app'
import { DEFAULT_IGNORED_QUERY_PARAMS, compareHarEntries } from '../utils/harComparison'
import { Button } from '@/components/ui/button'

const categories: Array<{ key: CompareCategory; label: string; tone: string }> = [
  { key: 'added', label: 'Added', tone: 'text-emerald-300' },
  { key: 'removed', label: 'Removed', tone: 'text-rose-300' },
  { key: 'slower', label: 'Slower', tone: 'text-amber-300' },
  { key: 'faster', label: 'Faster', tone: 'text-sky-300' },
  { key: 'unchanged', label: 'Unchanged', tone: 'text-muted-foreground' },
  { key: 'unmatched', label: 'Unmatched', tone: 'text-violet-300' },
]

function isHar(value: unknown): value is Har {
  return (
    typeof value === 'object' &&
    value !== null &&
    'log' in value &&
    typeof value.log === 'object' &&
    value.log !== null &&
    'entries' in value.log &&
    Array.isArray(value.log.entries)
  )
}

export function HarComparePanel({
  currentHar,
  currentFilename,
  onClose,
}: {
  currentHar: Har
  currentFilename: string
  onClose: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [baseline, setBaseline] = useState<Har | null>(null)
  const [baselineFilename, setBaselineFilename] = useState('')
  const [error, setError] = useState<string | null>(null)
  const comparisons = useMemo(
    () => (baseline ? compareHarEntries(baseline.log.entries, currentHar.log.entries) : []),
    [baseline, currentHar]
  )

  const loadBaseline = async (file: File | undefined) => {
    if (!file) return
    try {
      const parsed: unknown = JSON.parse(await file.text())
      if (!isHar(parsed)) throw new Error('missing log.entries')
      setBaseline(parsed)
      setBaselineFilename(file.name)
      setError(null)
    } catch (loadError) {
      setBaseline(null)
      setError(
        `Could not compare ${file.name}: ${
          loadError instanceof Error ? loadError.message : 'invalid HAR file'
        }`
      )
    }
  }

  return (
    <section
      aria-label="Experimental HAR comparison"
      className="border-b border-border bg-card/70 px-4 py-3 sm:px-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Before / after comparison</h2>
            <span className="rounded bg-amber-300/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-200">
              Experimental
            </span>
          </div>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-muted-foreground">
            Matches one request per side by method + normalized path, ignoring cache-busting query
            parameters ({DEFAULT_IGNORED_QUERY_PARAMS.join(', ')}). Duplicate or invalid keys stay
            unmatched instead of being guessed.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close comparison">
          <X className="h-4 w-4" />
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".har,application/json"
        className="sr-only"
        onChange={(event) => void loadBaseline(event.target.files?.[0])}
      />
      {!baseline ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button size="sm" onClick={() => inputRef.current?.click()} className="gap-2">
            <FileArrowUp className="h-4 w-4" />
            Choose before HAR
          </Button>
          <p className="text-xs text-muted-foreground">Comparing against current: {currentFilename}</p>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
      ) : (
        <div className="mt-3">
          <p className="text-xs text-muted-foreground">
            Before: {baselineFilename} <span className="mx-1">→</span> After: {currentFilename}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
            {categories.map(({ key, label, tone }) => {
              const items = comparisons.filter((item) => item.category === key)
              return (
                <div key={key} className="rounded border border-border bg-background/40 px-3 py-2">
                  <p className={`text-lg font-semibold ${tone}`}>{items.length}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              )
            })}
          </div>
          <div className="mt-3 max-h-36 overflow-auto rounded border border-border">
            {comparisons.map((item) => (
              <div key={`${item.category}-${item.key}-${item.before?._id ?? ''}-${item.after?._id ?? ''}`} className="flex gap-3 border-b border-border/60 px-3 py-1.5 text-xs last:border-b-0">
                <span className="w-20 shrink-0 font-medium capitalize">{item.category}</span>
                <code className="truncate text-muted-foreground">{item.key}</code>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
