import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { KeyValuePairTable } from '../KeyValuePairTable'

describe('KeyValuePairTable', () => {
  it('should show empty state when no data', () => {
    render(<KeyValuePairTable data={[]} />)
    expect(screen.getByText('No data available')).toBeInTheDocument()
  })

  it('should render title when provided', () => {
    const data = [{ name: 'key', value: 'value' }]
    render(<KeyValuePairTable data={data} title="Test Title" />)
    expect(screen.getByText('Test Title')).toBeInTheDocument()
  })

  it('should not render title when not provided', () => {
    const data = [{ name: 'key', value: 'value' }]
    const { container } = render(<KeyValuePairTable data={data} />)
    const title = container.querySelector('h4')
    expect(title).toBeNull()
  })

  it('should render key-value pairs', () => {
    const data = [
      { name: 'Content-Type', value: 'application/json' },
      { name: 'Authorization', value: 'Bearer token123' },
    ]
    render(<KeyValuePairTable data={data} />)

    expect(screen.getByText('Content-Type')).toBeInTheDocument()
    expect(screen.getByText('application/json')).toBeInTheDocument()
    expect(screen.getByText('Authorization')).toBeInTheDocument()
    expect(screen.getByText('Bearer token123')).toBeInTheDocument()
  })

  it('should render all provided data items', () => {
    const data = [
      { name: 'key1', value: 'value1' },
      { name: 'key2', value: 'value2' },
      { name: 'key3', value: 'value3' },
    ]
    const { container } = render(<KeyValuePairTable data={data} />)
    const rows = container.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(3)
  })

  it('should handle single item', () => {
    const data = [{ name: 'single', value: 'value' }]
    render(<KeyValuePairTable data={data} />)
    expect(screen.getByText('single')).toBeInTheDocument()
    expect(screen.getByText('value')).toBeInTheDocument()
  })

  it('should handle long values', () => {
    const longValue = 'a'.repeat(500)
    const data = [{ name: 'longKey', value: longValue }]
    render(<KeyValuePairTable data={data} />)
    expect(screen.getByText('longKey')).toBeInTheDocument()
    expect(screen.getByText(longValue)).toBeInTheDocument()
  })
})
