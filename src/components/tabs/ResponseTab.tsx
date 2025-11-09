import type { Entry } from '../../types/har'
import JsonView from '@uiw/react-json-view'

interface ResponseTabProps {
  entry: Entry
}

export function ResponseTab({ entry }: ResponseTabProps) {
  const content = entry.response.content

  if (!content.text) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">No response content available</p>
        <div className="text-xs text-muted-foreground space-y-1">
          <p>Content Size: {content.size} bytes</p>
          <p>MIME Type: {content.mimeType}</p>
          {content.encoding && <p>Encoding: {content.encoding}</p>}
        </div>
      </div>
    )
  }

  let decodedText = content.text

  if (content.encoding === 'base64') {
    try {
      decodedText = atob(content.text)
    } catch {
      return (
        <div className="space-y-2">
          <p className="text-sm text-destructive">Failed to decode base64 content</p>
          <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto whitespace-pre-wrap break-all">
            {content.text.substring(0, 1000)}...
          </pre>
        </div>
      )
    }
  }

  const isJson = content.mimeType.toLowerCase().includes('json')

  if (isJson) {
    try {
      const jsonData = JSON.parse(decodedText)
      return (
        <div className="border rounded-md p-4 bg-muted/20 overflow-auto">
          <JsonView value={jsonData} collapsed={1} />
        </div>
      )
    } catch {
      return (
        <div className="space-y-2">
          <p className="text-sm text-destructive">Failed to parse JSON</p>
          <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto whitespace-pre-wrap break-all">
            {decodedText}
          </pre>
        </div>
      )
    }
  }

  return (
    <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto whitespace-pre-wrap break-all">
      {decodedText}
    </pre>
  )
}
