/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DetailPane } from '../DetailPane'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry } from '../../test/mocks/har-data'

vi.mock('../../store/useHarStore')
vi.mock('../tabs/HeadersTab', () => ({
  HeadersTab: () => <div>Headers content</div>,
}))
vi.mock('../tabs/ResponseTab', () => ({
  ResponseTab: () => <div>Response content</div>,
}))
vi.mock('../tabs/TimingsTab', () => ({
  TimingsTab: () => <div>Timings content</div>,
}))
vi.mock('../tabs/QueryStringTab', () => ({
  QueryStringTab: () => <div>Query string content</div>,
}))
vi.mock('../tabs/PostDataTab', () => ({
  PostDataTab: () => <div>Post data content</div>,
}))
vi.mock('../tabs/RawJsonTab', () => ({
  RawJsonTab: () => <div>Raw JSON content</div>,
}))

describe('DetailPane request changes', () => {
  it('returns to Headers when the next request does not support the active tab', async () => {
    const user = userEvent.setup()
    const queryEntry = {
      ...mockEntry,
      _id: 'query',
      request: {
        ...mockEntry.request,
        queryString: [{ name: 'page', value: '1' }],
      },
    }
    const plainEntry = {
      ...mockEntry,
      _id: 'plain',
      request: {
        ...mockEntry.request,
        url: 'https://example.com/plain',
        queryString: [],
      },
    }
    let selectedEntry = queryEntry

    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector({
        selectedEntry,
        setSelectedEntry: vi.fn(),
      })
    )

    const { rerender } = render(<DetailPane />)
    await user.click(screen.getByRole('tab', { name: 'Query String' }))
    expect(screen.getByText('Query string content')).toBeVisible()

    selectedEntry = plainEntry
    rerender(<DetailPane />)

    expect(screen.queryByRole('tab', { name: 'Query String' })).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Headers' })).toHaveAttribute(
      'data-state',
      'active'
    )
    expect(screen.getByText('Headers content')).toBeVisible()
  })
})
