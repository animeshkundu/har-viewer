import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('../../components/FileUploadDropzone', () => ({ FileUploadDropzone: () => <div data-testid="file-upload-dropzone">Drop</div> }))
vi.mock('../../components/HeaderBar', () => ({ HeaderBar: () => <div data-testid="header">Header</div> }))
vi.mock('../../components/SummaryStats', () => ({ SummaryStats: () => <div data-testid="stats">Stats</div> }))
vi.mock('../../components/DomainInsights', () => ({ DomainInsights: () => <div data-testid="domain-insights">Domains</div> }))
vi.mock('../../components/DetailPane', () => ({ DetailPane: () => <div data-testid="detail">Detail</div> }))
// Ensure RequestListView children are predictable when the real RequestListView is rendered
vi.mock('../../components/FilterControls', () => ({ FilterControls: () => <div data-testid="filters">Filters</div> }))
vi.mock('../../components/RequestListTable', () => ({ RequestListTable: () => <div data-testid="table">Table</div> }))

describe('pages import coverage', () => {
  it('imports HomePage and renders', async () => {
    const mod = await import('../HomePage')
    const { HomePage } = mod
    render(<HomePage />)
    expect(screen.getByTestId('file-upload-dropzone')).toBeInTheDocument()
  })

  it('imports HarViewerPage and renders', async () => {
    const mod = await import('../HarViewerPage')
    const { HarViewerPage } = mod
    render(<HarViewerPage />)
  expect(screen.getByTestId('header')).toBeInTheDocument()
  expect(screen.getByTestId('stats')).toBeInTheDocument()
  expect(screen.getByTestId('domain-insights')).toBeInTheDocument()
  // RequestListView composes FilterControls and RequestListTable; ensure they appear
  expect(screen.getByTestId('filters')).toBeInTheDocument()
  expect(screen.getByTestId('table')).toBeInTheDocument()
  expect(screen.getByTestId('detail')).toBeInTheDocument()
  })
})
