import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryStringTab } from '../../tabs/QueryStringTab'
import { mockEntry } from '../../../test/mocks/har-data'

vi.mock('../../KeyValuePairTable', () => ({
  KeyValuePairTable: ({ data }: any) => (
    <div data-testid="kv-table">
      {data.map((item: any, i: number) => (
        <div key={i}>
          {item.name}: {item.value}
        </div>
      ))}
    </div>
  ),
}))

describe('QueryStringTab', () => {
  it('should render query string parameters', () => {
    const entryWithQuery = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        queryString: [
          { name: 'param1', value: 'value1' },
          { name: 'param2', value: 'value2' },
        ],
      },
    }
    render(<QueryStringTab entry={entryWithQuery} />)
    expect(screen.getByText('param1: value1')).toBeInTheDocument()
    expect(screen.getByText('param2: value2')).toBeInTheDocument()
  })

  it('should handle empty query string', () => {
    render(<QueryStringTab entry={mockEntry} />)
    expect(screen.getByTestId('kv-table')).toBeInTheDocument()
  })

  it('should handle multiple parameters', () => {
    const entryMultiQuery = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        queryString: [
          { name: 'search', value: 'test' },
          { name: 'page', value: '1' },
          { name: 'limit', value: '10' },
        ],
      },
    }
    render(<QueryStringTab entry={entryMultiQuery} />)
    expect(screen.getByText('search: test')).toBeInTheDocument()
    expect(screen.getByText('page: 1')).toBeInTheDocument()
    expect(screen.getByText('limit: 10')).toBeInTheDocument()
  })
})
