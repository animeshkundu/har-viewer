import type { Entry } from '../../types/har'
import { KeyValuePairTable } from '../KeyValuePairTable'

interface QueryStringTabProps {
  entry: Entry
}

export function QueryStringTab({ entry }: QueryStringTabProps) {
  const queryString = entry.request.queryString.map((q) => ({
    name: q.name,
    value: q.value,
  }))

  return <KeyValuePairTable data={queryString} />
}
