import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HeadersTab } from '../../tabs/HeadersTab'
import { mockEntry } from '../../../test/mocks/har-data'

vi.mock('../../KeyValuePairTable', () => ({
  KeyValuePairTable: ({ title, data }: any) => (
    <div data-testid={`kv-table-${title?.toLowerCase().replace(' ', '-')}`}>
      {title && <div>{title}</div>}
      {data.map((item: any, i: number) => (
        <div key={i}>
          {item.name}: {item.value}
        </div>
      ))}
    </div>
  ),
}))

describe('HeadersTab', () => {
  it('should render response headers table', () => {
    render(<HeadersTab entry={mockEntry} />)
    expect(screen.getByText('Response Headers')).toBeInTheDocument()
  })

  it('should render request headers table', () => {
    render(<HeadersTab entry={mockEntry} />)
    expect(screen.getByText('Request Headers')).toBeInTheDocument()
  })

  it('should display header data', () => {
    render(<HeadersTab entry={mockEntry} />)
    expect(screen.getAllByText(/Content-Type/)).toHaveLength(2)
  })

  it('should handle empty headers', () => {
    const entryNoHeaders = {
      ...mockEntry,
      request: { ...mockEntry.request, headers: [] },
      response: { ...mockEntry.response, headers: [] },
    }
    render(<HeadersTab entry={entryNoHeaders} />)
    expect(screen.getByText('Response Headers')).toBeInTheDocument()
    expect(screen.getByText('Request Headers')).toBeInTheDocument()
  })
})
