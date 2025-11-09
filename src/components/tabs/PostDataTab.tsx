import type { Entry } from '../../types/har'
import { KeyValuePairTable } from '../KeyValuePairTable'

interface PostDataTabProps {
  entry: Entry
}

export function PostDataTab({ entry }: PostDataTabProps) {
  const postData = entry.request.postData

  if (!postData) {
    return <p className="text-sm text-muted-foreground">No POST data</p>
  }

  return (
    <div className="space-y-4">
      {postData.params && postData.params.length > 0 && (
        <KeyValuePairTable
          title="Parameters"
          data={postData.params.map((p) => ({
            name: p.name,
            value: p.value || '',
          }))}
        />
      )}
      {postData.text && (
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Raw Data</h4>
          <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto max-h-[400px] whitespace-pre-wrap break-all">
            {postData.text}
          </pre>
        </div>
      )}
    </div>
  )
}
