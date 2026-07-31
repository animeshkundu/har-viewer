/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { SummaryStats } from '../SummaryStats'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')

it('formats terabyte-scale totals with a real unit', () => {
  vi.mocked(useHarStore).mockImplementation((selector: any) =>
    selector({
      statistics: {
        totalRequests: 1,
        totalTransferred: 1024 ** 4,
        totalResourceSize: 2 * 1024 ** 4,
        pageLoadTime: 0,
        domContentLoadedTime: 0,
      },
    })
  )

  render(<SummaryStats />)

  expect(screen.getByText('1.0 TB')).toBeInTheDocument()
  expect(screen.getByText('2.0 TB')).toBeInTheDocument()
  expect(screen.queryByText(/undefined/)).not.toBeInTheDocument()
})
