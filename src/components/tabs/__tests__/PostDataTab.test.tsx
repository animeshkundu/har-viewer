import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PostDataTab } from '../../tabs/PostDataTab'
import { mockEntry } from '../../../test/mocks/har-data'

vi.mock('../../KeyValuePairTable', () => ({
  KeyValuePairTable: ({ title, data }: any) => (
    <div data-testid="kv-table">
      {title && <div>{title}</div>}
      {data.map((item: any, i: number) => (
        <div key={i}>
          {item.name}: {item.value}
        </div>
      ))}
    </div>
  ),
}))

describe('PostDataTab', () => {
  it('should show no POST data message when missing', () => {
    render(<PostDataTab entry={mockEntry} />)
    expect(screen.getByText(/No POST data/i)).toBeInTheDocument()
  })

  it('should render POST data parameters', () => {
    const entryWithParams = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        postData: {
          mimeType: 'application/x-www-form-urlencoded',
          text: '',
          params: [
            { name: 'username', value: 'john' },
            { name: 'password', value: 'secret' },
          ],
        },
      },
    }
    render(<PostDataTab entry={entryWithParams} />)
    expect(screen.getByText('Parameters')).toBeInTheDocument()
    expect(screen.getByText('username: john')).toBeInTheDocument()
    expect(screen.getByText('password: secret')).toBeInTheDocument()
  })

  it('should render raw POST data text', () => {
    const entryWithText = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        postData: {
          mimeType: 'application/json',
          text: '{"key":"value"}',
          params: [],
        },
      },
    }
    render(<PostDataTab entry={entryWithText} />)
    expect(screen.getByText('Raw Data')).toBeInTheDocument()
    expect(screen.getByText('{"key":"value"}')).toBeInTheDocument()
  })

  it('should render both params and text when available', () => {
    const entryWithBoth = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        postData: {
          mimeType: 'multipart/form-data',
          text: 'raw data content',
          params: [{ name: 'field1', value: 'value1' }],
        },
      },
    }
    render(<PostDataTab entry={entryWithBoth} />)
    expect(screen.getByText('Parameters')).toBeInTheDocument()
    expect(screen.getByText('Raw Data')).toBeInTheDocument()
    expect(screen.getByText('field1: value1')).toBeInTheDocument()
    expect(screen.getByText('raw data content')).toBeInTheDocument()
  })

  it('should handle params without values', () => {
    const entryNoValue = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        postData: {
          mimeType: 'application/x-www-form-urlencoded',
          text: '',
          params: [{ name: 'emptyParam' }],
        },
      },
    }
    render(<PostDataTab entry={entryNoValue} />)
    expect(screen.getByText(/emptyParam/)).toBeInTheDocument()
  })

  it('should not render params section when empty array', () => {
    const entryEmptyParams = {
      ...mockEntry,
      request: {
        ...mockEntry.request,
        postData: {
          mimeType: 'text/plain',
          text: 'only text here',
          params: [],
        },
      },
    }
    render(<PostDataTab entry={entryEmptyParams} />)
    expect(screen.queryByText('Parameters')).not.toBeInTheDocument()
    expect(screen.getByText('Raw Data')).toBeInTheDocument()
  })
})
