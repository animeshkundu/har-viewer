/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { RawJsonTab } from '../../tabs/RawJsonTab'
import { useHarStore } from '../../../store/useHarStore'
import { mockEntry, mockHarData } from '../../../test/mocks/har-data'

vi.mock('../../../store/useHarStore')
vi.mock('@uiw/react-json-view', () => ({
  default: ({ value }: any) => <div data-testid="json-view">{JSON.stringify(value)}</div>,
}))

it('renders only the selected request when an entry is provided', () => {
  vi.mocked(useHarStore).mockImplementation((selector: any) =>
    selector({ data: mockHarData })
  )

  render(<RawJsonTab entry={mockEntry} />)

  const json = screen.getByTestId('json-view').textContent
  expect(json).toContain(mockEntry.request.url)
  expect(json).not.toContain('"log"')
})
