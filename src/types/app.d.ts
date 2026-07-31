import type { Har, Entry } from './har'

export type ResourceType = 'all' | 'xhr' | 'js' | 'css' | 'img' | 'font' | 'document' | 'other'

export interface ViewFilterState {
  resourceType: ResourceType
  searchText: string
  showErrorsOnly: boolean
}

export interface HarDataState {
  data: Har | null
  filename: string
  isLoaded: boolean
  parseStatus: 'idle' | 'loading' | 'loaded' | 'error'
  error: string | null
}

export interface Statistics {
  totalRequests: number
  totalTransferred: number
  totalResourceSize: number
  pageLoadTime: number
  domContentLoadedTime: number
}

export interface WaterfallEntryTiming {
  startTime: number
  segments: TimingSegment[]
  totalDuration: number
}

export interface TimingSegment {
  name: 'blocked' | 'dns' | 'connect' | 'ssl' | 'send' | 'wait' | 'receive'
  duration: number
  color: string
}

export interface AppState extends HarDataState {
  viewFilters: ViewFilterState
  selectedEntry: Entry | null
  filteredEntries: Entry[]
  statistics: Statistics
  loadHarFile: (file: File) => void
  _setHarData: (data: Har, filename: string) => void
  setFilter: (newFilter: Partial<ViewFilterState>) => void
  setSelectedEntry: (entry: Entry | null) => void
  clearHarData: () => void
}
