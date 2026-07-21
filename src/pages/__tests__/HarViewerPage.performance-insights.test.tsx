import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HarViewerPage } from '../HarViewerPage'

vi.mock('../../components/HeaderBar', () => ({
  HeaderBar: () => <div data-testid="header-bar">Header</div>,
}))
vi.mock('../../components/SummaryStats', () => ({
  SummaryStats: () => <div data-testid="summary-stats">Stats</div>,
}))
vi.mock('../../components/PerformanceInsights', () => ({
  PerformanceInsights: () => <div data-testid="performance-insights">Insights</div>,
}))
vi.mock('../../components/RequestListView', () => ({
  RequestListView: () => <div data-testid="request-list">Requests</div>,
}))
vi.mock('../../components/DetailPane', () => ({
  DetailPane: () => <div data-testid="detail-pane">Details</div>,
}))

describe('HarViewerPage performance insights', () => {
  it('renders performance insights with the existing viewer sections', () => {
    render(<HarViewerPage />)

    expect(screen.getByTestId('header-bar')).toBeInTheDocument()
    expect(screen.getByTestId('summary-stats')).toBeInTheDocument()
    expect(screen.getByTestId('performance-insights')).toBeInTheDocument()
    expect(screen.getByTestId('request-list')).toBeInTheDocument()
    expect(screen.getByTestId('detail-pane')).toBeInTheDocument()
  })
})
