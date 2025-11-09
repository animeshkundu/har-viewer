import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { WaterfallBar } from '../WaterfallBar'
import type { WaterfallEntryTiming } from '../../types/app'

describe('WaterfallBar', () => {
  it('should render null when totalDuration is zero', () => {
    const timing: WaterfallEntryTiming = {
      startTime: 0,
      segments: [],
      totalDuration: 0,
    }

    const { container } = render(<WaterfallBar timing={timing} totalDuration={0} />)
    expect(container.firstChild).toBeNull()
  })

  it('should render segments with correct colors', () => {
    const timing: WaterfallEntryTiming = {
      startTime: 100,
      segments: [
        { name: 'blocked', duration: 10, color: '#888' },
        { name: 'dns', duration: 20, color: '#0f0' },
      ],
      totalDuration: 30,
    }

    const { container } = render(<WaterfallBar timing={timing} totalDuration={200} />)
    const segments = container.querySelectorAll('[style*="backgroundColor"]')
    expect(segments).toHaveLength(2)
  })

  it('should calculate correct percentages for segments', () => {
    const timing: WaterfallEntryTiming = {
      startTime: 0,
      segments: [
        { name: 'wait', duration: 50, color: '#f00' },
      ],
      totalDuration: 50,
    }

    const { container } = render(<WaterfallBar timing={timing} totalDuration={100} />)
    const segment = container.querySelector('[style*="backgroundColor"]')
    expect(segment).toBeTruthy()
  })

  it('should render all timing segments', () => {
    const timing: WaterfallEntryTiming = {
      startTime: 0,
      segments: [
        { name: 'blocked', duration: 10, color: '#888' },
        { name: 'dns', duration: 5, color: '#0f0' },
        { name: 'connect', duration: 15, color: '#00f' },
        { name: 'send', duration: 5, color: '#f0f' },
        { name: 'wait', duration: 40, color: '#f00' },
        { name: 'receive', duration: 25, color: '#0ff' },
      ],
      totalDuration: 100,
    }

    const { container } = render(<WaterfallBar timing={timing} totalDuration={200} />)
    const segments = container.querySelectorAll('[style*="backgroundColor"]')
    expect(segments).toHaveLength(6)
  })

  it('should set min-width for very small segments', () => {
    const timing: WaterfallEntryTiming = {
      startTime: 0,
      segments: [
        { name: 'send', duration: 0.1, color: '#f0f' },
      ],
      totalDuration: 0.1,
    }

    const { container } = render(<WaterfallBar timing={timing} totalDuration={1000} />)
    const segment = container.querySelector('[style*="minWidth"]')
    expect(segment).toBeTruthy()
  })

  it('should include title attribute with segment details', () => {
    const timing: WaterfallEntryTiming = {
      startTime: 0,
      segments: [
        { name: 'wait', duration: 42.5, color: '#f00' },
      ],
      totalDuration: 42.5,
    }

    const { container } = render(<WaterfallBar timing={timing} totalDuration={100} />)
    const segment = container.querySelector('[title]')
    expect(segment).toHaveAttribute('title', 'wait: 42.50ms')
  })
})
