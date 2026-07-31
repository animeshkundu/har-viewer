import { useHarStore } from '../../store/useHarStore'
import JsonView from '@uiw/react-json-view'
import { nordTheme } from '@uiw/react-json-view/nord'

export function RawJsonTab() {
  const harData = useHarStore((state) => state.data)

  if (!harData) {
    return <p className="text-sm text-muted-foreground">No data available</p>
  }

  return (
    <div className="border rounded-md p-4 bg-muted/20 overflow-auto">
      <JsonView
        value={harData}
        collapsed={2}
        style={{ ...nordTheme, '--w-rjv-background-color': 'transparent' }}
      />
    </div>
  )
}
