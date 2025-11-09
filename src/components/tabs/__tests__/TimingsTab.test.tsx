import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TimingsTab } from '../../tabs/TimingsTab'
import { mockEntry } from '../../../test/mocks/har-data'

describe('TimingsTab', () => {
  it('should render all timing fields', () => {
    render(<TimingsTab entry={mockEntry} />)
    expect(screen.getByText('Blocked')).toBeInTheDocument()
    expect(screen.getByText('DNS')).toBeInTheDocument()
    expect(screen.getByText('Connect')).toBeInTheDocument()
    expect(screen.getByText('SSL/TLS')).toBeInTheDocument()
    expect(screen.getByText('Send')).toBeInTheDocument()
    expect(screen.getByText('Wait')).toBeInTheDocument()
    expect(screen.getByText('Receive')).toBeInTheDocument()
    expect(screen.getByText('Total')).toBeInTheDocument()
  })

  it('should format timing values correctly', () => {
    render(<TimingsTab entry={mockEntry} />)
  expect(screen.getAllByText('10.00 ms').length).toBeGreaterThanOrEqual(1)
  expect(screen.getAllByText('5.00 ms').length).toBeGreaterThanOrEqual(1)
  expect(screen.getAllByText('100.00 ms').length).toBeGreaterThanOrEqual(1)
  })

  it('should show N/A for undefined timings', () => {
    const entryWithUndefined = {
      ...mockEntry,
      timings: {
        blocked: undefined,
        dns: -1,
        connect: 10,
        ssl: undefined,
        send: 5,
        wait: 20,
        receive: 10,
      },
    }
    render(<TimingsTab entry={entryWithUndefined} />)
    const naElements = screen.getAllByText('N/A')
    expect(naElements.length).toBeGreaterThan(0)
  })

  it('should show N/A for negative timings', () => {
    const entryWithNegative = {
      ...mockEntry,
      timings: {
        ...mockEntry.timings,
        dns: -1,
        ssl: -1,
      },
    }
    render(<TimingsTab entry={entryWithNegative} />)
    expect(screen.getAllByText('N/A').length).toBeGreaterThan(0)
  })

  it('should display total time from entry', () => {
    const entryCustomTime = {
      ...mockEntry,
      time: 250.5,
    }
    render(<TimingsTab entry={entryCustomTime} />)
    expect(screen.getByText('250.50 ms')).toBeInTheDocument()
  })
})
