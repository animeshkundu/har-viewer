import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RESPONSE_PREVIEW_LIMIT, ResponseTab } from '../../tabs/ResponseTab'
import { mockEntry } from '../../../test/mocks/har-data'

vi.mock('@uiw/react-json-view', () => ({
  default: ({ value }: any) => <div data-testid="json-view">{JSON.stringify(value)}</div>,
}))

describe('ResponseTab', () => {
  it('should show no content message when text is missing', () => {
    const entryNoText = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          ...mockEntry.response.content,
          text: undefined,
        },
      },
    }
    render(<ResponseTab entry={entryNoText} />)
    expect(screen.getByText(/No response content available/i)).toBeInTheDocument()
  })

  it('should display size badge when no content', () => {
    const entryNoText = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 2048,
          mimeType: 'application/json',
          text: undefined,
        },
      },
    }
    render(<ResponseTab entry={entryNoText} />)
    expect(screen.getByText(/Size:/i)).toBeInTheDocument()
  })

  it('should render JSON content', () => {
    const jsonEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'application/json',
          text: '{"key":"value"}',
        },
      },
    }
    render(<ResponseTab entry={jsonEntry} />)
    expect(screen.getByText(/JSON/i)).toBeInTheDocument()
    expect(screen.getByTestId('json-view')).toBeInTheDocument()
  })

  it('should handle invalid JSON', () => {
    const invalidJsonEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'application/json',
          text: 'not valid json',
        },
      },
    }
    render(<ResponseTab entry={invalidJsonEntry} />)
    expect(screen.getByText(/Invalid JSON/i)).toBeInTheDocument()
  })

  it('should render HTML content with iframe', () => {
    const htmlEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'text/html',
          text: '<html><body>Hello</body></html>',
        },
      },
    }
    const { container } = render(<ResponseTab entry={htmlEntry} />)
    expect(screen.getByText(/HTML is shown as inert source/i)).toBeInTheDocument()
    expect(screen.getByText('<html><body>Hello</body></html>')).toBeInTheDocument()
    expect(container.querySelector('iframe')).not.toBeInTheDocument()
  })

  it('should render text content', () => {
    const textEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'text/plain',
          text: 'Plain text content',
        },
      },
    }
    render(<ResponseTab entry={textEntry} />)
    expect(screen.getByText('Plain text content')).toBeInTheDocument()
  })

  it('should decode base64 text content', () => {
    const base64Entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'text/plain',
          text: btoa('Decoded text'),
          encoding: 'base64',
        },
      },
    }
    render(<ResponseTab entry={base64Entry} />)
    expect(screen.getByText('Decoded text')).toBeInTheDocument()
  })

  it('preserves UTF-8 characters in base64 response text', () => {
    const encoded = btoa(String.fromCharCode(...new TextEncoder().encode('Résumé 🚀')))
    const base64Entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'text/plain',
          text: encoded,
          encoding: 'base64',
        },
      },
    }

    render(<ResponseTab entry={base64Entry} />)

    expect(screen.getByText('Résumé 🚀')).toBeInTheDocument()
  })

  it('should handle base64 decode errors', () => {
    const invalidBase64Entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'text/plain',
          text: 'invalid base64!@#$',
          encoding: 'base64',
        },
      },
    }
    render(<ResponseTab entry={invalidBase64Entry} />)
    expect(screen.getByText(/Failed to decode base64 content/i)).toBeInTheDocument()
  })

  it('should render image with data URL', () => {
    const imageEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 1000,
          mimeType: 'image/png',
          text: btoa('fake-image-data'),
          encoding: 'base64',
        },
      },
    }
    const { container } = render(<ResponseTab entry={imageEntry} />)
    const img = container.querySelector('img[alt="Response content"]')
    expect(img).toBeInTheDocument()
  })

  it('should render SVG content', () => {
    const svgEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'image/svg+xml',
          text: '<svg><circle cx="50" cy="50" r="40"/></svg>',
        },
      },
    }
    const { container: svgContainer } = render(<ResponseTab entry={svgEntry} />)
    expect(screen.getByText(/SVG is shown as inert source/i)).toBeInTheDocument()
    expect(screen.getByText('<svg><circle cx="50" cy="50" r="40"/></svg>')).toBeInTheDocument()
    expect(svgContainer.querySelector('script, circle')).not.toBeInTheDocument()
  })

  it('should format bytes correctly', () => {
    const largeEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 0,
          mimeType: 'text/plain',
          text: undefined,
        },
      },
    }
    render(<ResponseTab entry={largeEntry} />)
    expect(screen.getByText(/0 Bytes/i)).toBeInTheDocument()
  })

  it('should show encoding badge when present', () => {
    const encodedEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          size: 100,
          mimeType: 'text/plain',
          text: undefined,
          encoding: 'gzip',
        },
      },
    }
    render(<ResponseTab entry={encodedEntry} />)
    expect(screen.getByText(/Encoding: gzip/i)).toBeInTheDocument()
  })

  it('bounds and labels a response body larger than 1 MB', () => {
    const entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          ...mockEntry.response.content,
          mimeType: 'text/plain',
          text: 'x'.repeat(RESPONSE_PREVIEW_LIMIT + 128),
        },
      },
    }

    render(<ResponseTab entry={entry} />)

    expect(screen.getByText(/truncated — showing first 1 mb/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /download full body/i })).toBeInTheDocument()
  })

  it('does not construct an unbounded data URL for a large image body', () => {
    const entry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        content: {
          ...mockEntry.response.content,
          mimeType: 'image/png',
          encoding: 'base64',
          text: 'AAAA'.repeat(Math.ceil(RESPONSE_PREVIEW_LIMIT / 3) + 1),
        },
      },
    }

    const { container } = render(<ResponseTab entry={entry} />)

    expect(screen.getByText(/image preview is disabled/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /download full body/i })).toBeInTheDocument()
    expect(container.querySelector('img')).not.toBeInTheDocument()
  })
})
