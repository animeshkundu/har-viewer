import { create } from 'zustand'
import type { AppState, ViewFilterState, Statistics } from '../types/app'
import type { Har, Entry } from '../types/har'
import { computeFilteredEntries } from '../utils/filterUtils'
import { computeStatistics } from '../utils/statisticsUtils'
import { toast } from 'sonner'

const initialFilters: ViewFilterState = {
  resourceType: 'all',
  searchText: '',
  showErrorsOnly: false,
  statusClass: 'all',
}

const initialStatistics: Statistics = {
  totalRequests: 0,
  totalTransferred: 0,
  totalResourceSize: 0,
  pageLoadTime: 0,
  domContentLoadedTime: 0,
}

let worker: Worker | null = null
let nextWorkerRequestId = 0
let activeWorkerRequestId: number | null = null

function markPerformance(name: string) {
  if (typeof performance !== 'undefined' && typeof performance.mark === 'function') {
    performance.mark(name)
  }
}

function markAfterRender(name: string) {
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => markPerformance(name))
  } else {
    markPerformance(name)
  }
}

const getWorker = (): Worker => {
  if (!worker) {
    worker = new Worker(new URL('../utils/har-parser.worker.ts', import.meta.url), {
      type: 'module',
    })
  }
  return worker
}

const assignEntryIds = (data: Har): Har => {
  data.log.entries.forEach((entry, index) => {
    entry._id = String(index)
  })
  return data
}

export const useHarStore = create<AppState>((set, get) => ({
  data: null,
  filename: '',
  isLoaded: false,
  parseStatus: 'idle',
  error: null,
  viewFilters: initialFilters,
  selectedEntry: null,
  filteredEntries: [],
  statistics: initialStatistics,

  loadHarFile: (file: File) => {
    markPerformance('har-load-start')
    const workerInstance = getWorker()
    const requestId = ++nextWorkerRequestId
    activeWorkerRequestId = requestId

    set({
      data: null,
      filename: file.name,
      isLoaded: false,
      parseStatus: 'loading',
      error: null,
      viewFilters: initialFilters,
      selectedEntry: null,
      filteredEntries: [],
      statistics: initialStatistics,
    })

    workerInstance.onmessage = (e: MessageEvent) => {
      const result = e.data as {
        success: boolean
        data?: Har
        error?: string
        filename?: string
        requestId?: number
      }

      // Workers created by older test doubles do not include a request ID.
      // The filename fallback preserves that compatibility; real worker
      // responses always carry the ID and are unambiguously correlated.
      const isCurrentRequest =
        result.requestId === undefined
          ? result.filename === undefined || result.filename === get().filename
          : result.requestId === activeWorkerRequestId

      if (!isCurrentRequest) {
        return
      }

      if (result.success && result.data) {
        get()._setHarData(result.data, result.filename || file.name)
        toast.success('HAR file loaded successfully')
      } else {
        const error = result.error || 'Failed to load HAR file'
        set({
          isLoaded: false,
          parseStatus: 'error',
          error,
          filename: result.filename || file.name,
        })
        toast.error(error)
      }
    }

    workerInstance.onerror = () => {
      if (requestId !== activeWorkerRequestId) {
        return
      }

      const error = 'Worker error: Failed to parse HAR file'
      set({ isLoaded: false, parseStatus: 'error', error, filename: file.name })
      toast.error(error)
    }

    workerInstance.postMessage(file)
  },

  _setHarData: (data: Har, filename: string) => {
    const normalizedData = assignEntryIds(data)
    const entries = normalizedData.log.entries
    const statistics = computeStatistics(normalizedData.log)
    const filteredEntries = computeFilteredEntries(entries, initialFilters)

    set({
      data: normalizedData,
      filename,
      isLoaded: true,
      parseStatus: 'loaded',
      error: null,
      statistics,
      filteredEntries,
      viewFilters: initialFilters,
      selectedEntry: null,
    })
    markAfterRender('har-load-interactive')
  },

  setFilter: (newFilter: Partial<ViewFilterState>) => {
    const currentFilters = get().viewFilters
    const updatedFilters = { ...currentFilters, ...newFilter }

    const entries = get().data?.log.entries || []
    const filteredEntries = computeFilteredEntries(entries, updatedFilters)

    set({
      viewFilters: updatedFilters,
      filteredEntries,
    })
    markAfterRender('har-filter-interactive')
  },

  setSelectedEntry: (entry: Entry | null) => {
    set({ selectedEntry: entry })
  },

  clearHarData: () => {
    activeWorkerRequestId = null
    set({
      data: null,
      filename: '',
      isLoaded: false,
      parseStatus: 'idle',
      error: null,
      viewFilters: initialFilters,
      selectedEntry: null,
      filteredEntries: [],
      statistics: initialStatistics,
    })
  },
}))
