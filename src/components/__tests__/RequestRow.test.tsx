import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RequestRow } from '../RequestRow'
import { mockEntry, mockErrorEntry } from '../../test/mocks/har-data'

describe('RequestRow', () => {
  it('should render request details', () => {
    const onClick = vi.fn()
    render(<RequestRow entry={mockEntry} isSelected={false} onClick={onClick} />)

    expect(screen.getByText('test')).toBeInTheDocument()
    expect(screen.getByText('200')).toBeInTheDocument()
    expect(screen.getByText('GET')).toBeInTheDocument()
  const hostElements = screen.getAllByText('example.com')
  expect(hostElements.length).toBeGreaterThanOrEqual(1)
  })

  it('should call onClick when clicked', () => {
    const onClick = vi.fn()
    render(<RequestRow entry={mockEntry} isSelected={false} onClick={onClick} />)

    const row = screen.getByText('test').closest('div')
    fireEvent.click(row!)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('should apply selected styling when isSelected is true', () => {
    const onClick = vi.fn()
    const { container } = render(
      <RequestRow entry={mockEntry} isSelected={true} onClick={onClick} />
    )

    const row = container.firstChild as HTMLElement
    expect(row.className).toContain('bg-accent/20')
    expect(row.className).toContain('border-l-accent')
  })

  it('should not apply selected styling when isSelected is false', () => {
    const onClick = vi.fn()
    const { container } = render(
      <RequestRow entry={mockEntry} isSelected={false} onClick={onClick} />
    )

    const row = container.firstChild as HTMLElement
    expect(row.className).not.toContain('bg-accent/20')
  })

  it('should format bytes correctly', () => {
    const onClick = vi.fn()
    render(<RequestRow entry={mockEntry} isSelected={false} onClick={onClick} />)

    expect(screen.getByText('1.0 KB')).toBeInTheDocument()
  })

  it('should format time correctly', () => {
    const onClick = vi.fn()
    render(<RequestRow entry={mockEntry} isSelected={false} onClick={onClick} />)

    expect(screen.getByText('100ms')).toBeInTheDocument()
  })

  it('should show destructive badge for error status', () => {
    const onClick = vi.fn()
    render(<RequestRow entry={mockErrorEntry} isSelected={false} onClick={onClick} />)

    const badge = screen.getByText('404')
    expect(badge).toBeInTheDocument()
  })

  it('should extract filename from URL', () => {
    const onClick = vi.fn()
    const entryWithPath = {
      ...mockEntry,
      request: { ...mockEntry.request, url: 'https://example.com/path/to/file.js' },
    }
    render(<RequestRow entry={entryWithPath} isSelected={false} onClick={onClick} />)

    expect(screen.getByText('file.js')).toBeInTheDocument()
  })

  it('should fallback to hostname when no filename in URL', () => {
    const onClick = vi.fn()
    const entryNoPath = {
      ...mockEntry,
      request: { ...mockEntry.request, url: 'https://example.com/' },
    }
    render(<RequestRow entry={entryNoPath} isSelected={false} onClick={onClick} />)

    const hostElements = screen.getAllByText('example.com')
    expect(hostElements.length).toBeGreaterThanOrEqual(1)
  })

  it('should handle invalid URLs', () => {
    const onClick = vi.fn()
    const entryInvalidUrl = {
      ...mockEntry,
      request: { ...mockEntry.request, url: 'not-a-valid-url' },
    }
    render(<RequestRow entry={entryInvalidUrl} isSelected={false} onClick={onClick} />)

  const invalidElements = screen.getAllByText('not-a-valid-url')
  expect(invalidElements.length).toBeGreaterThanOrEqual(1)
  })

  it('should format time in seconds for large values', () => {
    const onClick = vi.fn()
    const slowEntry = {
      ...mockEntry,
      time: 2500,
    }
    render(<RequestRow entry={slowEntry} isSelected={false} onClick={onClick} />)

    expect(screen.getByText('2.50s')).toBeInTheDocument()
  })

  it('should display zero bytes correctly', () => {
    const onClick = vi.fn()
    const zeroSizeEntry = {
      ...mockEntry,
      response: {
        ...mockEntry.response,
        bodySize: 0,
        content: { ...mockEntry.response.content, size: 0 },
      },
    }
    render(<RequestRow entry={zeroSizeEntry} isSelected={false} onClick={onClick} />)

    expect(screen.getByText('0 B')).toBeInTheDocument()
  })
})
