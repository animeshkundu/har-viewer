import type { Har, Entry } from './har'

export type ResourceType = 'all' | 'xhr' | 'js' | 'css' | 'img' | 'font' | 'document' | 'other'
export type StatusClass = 'all' | '1xx' | '2xx' | '3xx' | '4xx' | '5xx' | 'failed'

export interface ViewFilterState {
  resourceType: ResourceType
  searchText: string
  showErrorsOnly: boolean
  statusClass?: StatusClass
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

export interface DomainBreakdown {
  domain: string
  requestCount: number
  transferred: number
  isFirstParty: boolean
}

export interface DomainAnalysis {
  primaryDomain: string | null
  totalTransferred: number
  firstPartyTransferred: number
  thirdPartyTransferred: number
  domains: DomainBreakdown[]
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

export interface WaterfallMarker {
  label: 'DOMContentLoaded' | 'Load'
  offset: number
}

export type CompareCategory = 'added' | 'removed' | 'slower' | 'faster' | 'unchanged' | 'unmatched'

export interface HarComparisonItem {
  key: string
  category: CompareCategory
  before?: Entry
  after?: Entry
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
