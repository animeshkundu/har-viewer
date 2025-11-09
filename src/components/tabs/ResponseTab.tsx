import type { Entry } from '../../types/har'
import JsonView from '@uiw/react-json-view'

interface ResponseTabProps {
  entry: Entry
}

export function ResponseTab({ entry }: ResponseTabProps) {
  const content = entry.response.content

  if (!content.text) {
    return <p className="text-sm text-muted-foreground">No response content</p>
  }

  const isJson = content.mimeType.toLowerCase().includes('json')

  if (isJson) {
    try {
      const jsonData = JSON.parse(content.text)
      return (
        <div className="border rounded-md p-4 bg-muted/20 overflow-auto max-h-[500px]">
          <JsonView value={jsonData} collapsed={1} />
        </div>
      )
    } catch {
      return (
        <div className="space-y-2">
          <p className="text-sm text-destructive">Failed to parse JSON</p>
          <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto max-h-[500px]">
            {content.text}
          </pre>
        </div>
      )
    }
  }

  return (
    <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto max-h-[500px] whitespace-pre-wrap break-all">
      {content.text}
    </pre>
  )
}
