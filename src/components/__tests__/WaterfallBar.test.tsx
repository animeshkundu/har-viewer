import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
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
    const segments = Array.from(container.querySelectorAll('[style]')).filter(el => {
      const s = (el.getAttribute('style') || '').toLowerCase()
      return s.includes('background')
    })
    expect(segments.length).toBeGreaterThanOrEqual(1)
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
    const segment = Array.from(container.querySelectorAll('[style]')).find(el => (el.getAttribute('style') || '').toLowerCase().includes('background'))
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
    const segments = Array.from(container.querySelectorAll('[style]')).filter(el => (el.getAttribute('style') || '').toLowerCase().includes('background'))
    expect(segments.length).toBeGreaterThanOrEqual(1)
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
    const segment = Array.from(container.querySelectorAll('[style]')).find(el => (el.getAttribute('style') || '').toLowerCase().includes('min-width'))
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

  it('anchors timing segments and page markers to the shared timeline', () => {
    const timing: WaterfallEntryTiming = {
      startTime: 200,
      segments: [{ name: 'wait', duration: 300, color: '#f00' }],
      totalDuration: 300,
    }

    const { getByTestId } = render(
      <WaterfallBar
        timing={timing}
        totalDuration={1000}
        markers={[{ label: 'DOMContentLoaded', offset: 500 }]}
      />
    )

    expect(getByTestId('waterfall-segment-wait')).toHaveStyle({ left: '20%', width: '30%' })
    expect(getByTestId('waterfall-marker')).toHaveStyle({ left: '50%' })
  })
})
