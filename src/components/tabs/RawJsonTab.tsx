import { useHarStore } from '../../store/useHarStore'
import JsonView from '@uiw/react-json-view'
import { nordTheme } from '@uiw/react-json-view/nord'
import type { Entry } from '../../types/har'

interface RawJsonTabProps {
  entry?: Entry
}

export function RawJsonTab({ entry }: RawJsonTabProps = {}) {
  const harData = useHarStore((state) => state.data)
  const rawData = entry ?? harData

  if (!rawData) {
    return <p className="text-sm text-muted-foreground">No data available</p>
  }

  return (
    <div className="border rounded-md p-4 bg-muted/20 overflow-auto">
      <JsonView
        value={rawData}
        collapsed={2}
        style={{ ...nordTheme, '--w-rjv-background-color': 'transparent' }}
      />
    </div>
  )
}
