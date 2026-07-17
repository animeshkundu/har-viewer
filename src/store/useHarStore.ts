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
  methods: [],
}

const initialStatistics: Statistics = {
  totalRequests: 0,
  totalTransferred: 0,
  totalResourceSize: 0,
  pageLoadTime: 0,
  domContentLoadedTime: 0,
}

let worker: Worker | null = null

const getWorker = (): Worker => {
  if (!worker) {
    worker = new Worker(new URL('../utils/har-parser.worker.ts', import.meta.url), {
      type: 'module',
    })
  }
  return worker
}

export const useHarStore = create<AppState>((set, get) => ({
  data: null,
  filename: '',
  isLoaded: false,
  viewFilters: initialFilters,
  selectedEntry: null,
  filteredEntries: [],
  statistics: initialStatistics,

  loadHarFile: (file: File) => {
    const workerInstance = getWorker()

    workerInstance.onmessage = (e: MessageEvent) => {
      const result = e.data

      if (result.success) {
        get()._setHarData(result.data, result.filename)
        toast.success('HAR file loaded successfully')
      } else {
        toast.error(result.error || 'Failed to load HAR file')
      }
    }

    workerInstance.onerror = () => {
      toast.error('Worker error: Failed to parse HAR file')
    }

    workerInstance.postMessage(file)
  },

  _setHarData: (data: Har, filename: string) => {
    const entries = data.log.entries || []
    const statistics = computeStatistics(data.log)
    const filteredEntries = computeFilteredEntries(entries, initialFilters)

    set({
      data,
      filename,
      isLoaded: true,
      statistics,
      filteredEntries,
      viewFilters: initialFilters,
      selectedEntry: null,
    })
  },

  setFilter: (newFilter: Partial<ViewFilterState>) => {
    const currentFilters = get().viewFilters
    const updatedFilters = { ...currentFilters, ...newFilter }

    const entries = get().data?.log.entries || []
    const filteredEntries = computeFilteredEntries(entries, updatedFilters)

    set({
      viewFilters: updatedFilters,
      filteredEntries,
      selectedEntry: null,
    })
  },

  setSelectedEntry: (entry: Entry | null) => {
    set({ selectedEntry: entry })
  },

  clearHarData: () => {
    set({
      data: null,
      filename: '',
      isLoaded: false,
      viewFilters: initialFilters,
      selectedEntry: null,
      filteredEntries: [],
      statistics: initialStatistics,
    })
  },
}))
