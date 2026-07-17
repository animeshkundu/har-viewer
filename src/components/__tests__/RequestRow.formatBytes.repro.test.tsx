import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RequestRow } from '../RequestRow'
import { mockEntry } from '../../test/mocks/har-data'

describe('RequestRow formatBytes regression', () => {
  it('renders a valid unit (GB) for sizes >= 1 GiB instead of "2.0 undefined"', () => {
    const onClick = vi.fn()
    const twoGiB = 2 * 1024 ** 3
    const largeEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        bodySize: twoGiB,
        content: { ...mockEntry.response.content, size: twoGiB },
      },
    }

    const { container } = render(
      <RequestRow entry={largeEntry} isSelected={false} onClick={onClick} />
    )

    expect(container.textContent).not.toMatch(/undefined|NaN/)
    expect(screen.getByText('2.0 GB')).toBeInTheDocument()
  })

  it('renders "0 B" for unknown/negative HAR sizes (-1) instead of "NaN undefined"', () => {
    const onClick = vi.fn()
    const unknownSizeEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        bodySize: -1,
        content: { ...mockEntry.response.content, size: -1 },
      },
    }

    const { container } = render(
      <RequestRow entry={unknownSizeEntry} isSelected={false} onClick={onClick} />
    )

    expect(container.textContent).not.toMatch(/undefined|NaN/)
    expect(screen.getByText('0 B')).toBeInTheDocument()
  })
})
