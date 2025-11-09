import { useHarStore } from '../store/useHarStore'
import { getGlobalStartTime, getTotalLogDuration, getWaterfallEntryTiming } from '../utils/timingUtils'
import { RequestRow } from './RequestRow'
import { WaterfallBar } from './WaterfallBar'

export function RequestListTable() {
  const filteredEntries = useHarStore((state) => state.filteredEntries)
  const selectedEntry = useHarStore((state) => state.selectedEntry)
  const setSelectedEntry = useHarStore((state) => state.setSelectedEntry)

  if (filteredEntries.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        No requests found
      </div>
    )
  }

  const globalStartTime = getGlobalStartTime(filteredEntries)
  const totalDuration = getTotalLogDuration(filteredEntries)

  return (
    <div className="flex-1 overflow-auto">
      <div className="grid grid-cols-[1fr_300px]">
        <div>
          <div className="grid grid-cols-[2fr_100px_80px_2fr_120px_100px] gap-4 px-6 py-3 bg-muted/50 border-b font-medium text-sm sticky top-0">
            <div>Name</div>
            <div>Status</div>
            <div>Method</div>
            <div>Domain</div>
            <div className="text-right">Size</div>
            <div className="text-right">Time</div>
          </div>
          <div>
            {filteredEntries.map((entry, index) => (
              <RequestRow
                key={index}
                entry={entry}
                isSelected={selectedEntry === entry}
                onClick={() => setSelectedEntry(entry)}
              />
            ))}
          </div>
        </div>

        <div className="border-l">
          <div className="px-4 py-3 bg-muted/50 border-b font-medium text-sm sticky top-0">
            Waterfall
          </div>
          <div>
            {filteredEntries.map((entry, index) => {
              const timing = getWaterfallEntryTiming(entry, globalStartTime)
              return (
                <div
                  key={index}
                  className="px-4 py-2 border-b h-[41px] flex items-center"
                >
                  <WaterfallBar timing={timing} totalDuration={totalDuration} />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
