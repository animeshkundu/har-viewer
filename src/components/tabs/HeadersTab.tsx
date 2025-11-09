import type { Entry } from '../../types/har'
import { KeyValuePairTable } from '../KeyValuePairTable'

interface HeadersTabProps {
  entry: Entry
}

export function HeadersTab({ entry }: HeadersTabProps) {
  const requestHeaders = entry.request.headers.map((h) => ({
    name: h.name,
    value: h.value,
  }))

  const responseHeaders = entry.response.headers.map((h) => ({
    name: h.name,
    value: h.value,
  }))

  return (
    <div className="space-y-6">
      <KeyValuePairTable title="Response Headers" data={responseHeaders} />
      <KeyValuePairTable title="Request Headers" data={requestHeaders} />
    </div>
  )
}
