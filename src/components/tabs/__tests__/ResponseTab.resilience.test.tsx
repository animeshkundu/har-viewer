import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ResponseTab } from '../../tabs/ResponseTab'
import { mockEntry } from '../../../test/mocks/har-data'

vi.mock('@uiw/react-json-view', () => ({
  default: () => null,
}))

describe('ResponseTab resilience', () => {
  it('labels the HAR unknown-size sentinel without rendering invalid numbers', () => {
    const entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: -1,
          mimeType: 'text/plain',
        },
      },
    }

    render(<ResponseTab entry={entry} />)

    expect(screen.getByText('Size: Unknown')).toBeInTheDocument()
    expect(screen.queryByText(/NaN|undefined/)).not.toBeInTheDocument()
  })

  it('renders base64 images from a stable data URL', () => {
    const imageBody = btoa('image bytes')
    const entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 11,
          mimeType: 'image/png',
          text: imageBody,
          encoding: 'base64',
        },
      },
    }

    render(<ResponseTab entry={entry} />)

    expect(screen.getByRole('img', { name: 'Response content' })).toHaveAttribute(
      'src',
      `data:image/png;base64,${imageBody}`
    )
  })

  it('labels non-base64 image bodies instead of rendering a broken preview', () => {
    const entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 11,
          mimeType: 'image/png',
          text: 'raw image bytes',
        },
      },
    }

    render(<ResponseTab entry={entry} />)

    expect(
      screen.getByText('Preview unavailable: the image body is not base64-encoded.')
    ).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('renders captured text safely when a producer omits the MIME type', () => {
    const entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 12,
          text: 'captured body',
        },
      },
    }

    const { container } = render(<ResponseTab entry={entry} />)
    expect(screen.getByText('captured body')).toBeInTheDocument()
    expect(container.querySelectorAll('[data-slot="badge"]')).toHaveLength(2)
  })
})
