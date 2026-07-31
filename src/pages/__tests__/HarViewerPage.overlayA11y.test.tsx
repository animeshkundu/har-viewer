/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { HarViewerPage } from '../HarViewerPage'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry } from '../../test/mocks/har-data'

vi.mock('../../store/useHarStore')
vi.mock('../../components/HeaderBar', () => ({ HeaderBar: () => <div>Header</div> }))
vi.mock('../../components/SummaryStats', () => ({ SummaryStats: () => <div>Stats</div> }))
vi.mock('../../components/RequestListView', () => ({
  RequestListView: () => <button>Request row</button>,
}))
vi.mock('../../components/DetailIdentityHeader', () => ({
  DetailIdentityHeader: () => <div>Identity</div>,
}))
vi.mock('../../components/DetailPane', () => ({
  DetailPane: () => (
    <div id="har-detail-pane" tabIndex={-1}>
      <button>Back to requests</button>
    </div>
  ),
}))

describe('HarViewerPage responsive detail overlay', () => {
  it('isolates and labels request details on overlay layouts', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })
    )
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector({ selectedEntry: mockEntry })
    )

    const { container } = render(<HarViewerPage />)

    const dialog = await screen.findByRole('dialog', { name: 'Request details' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')

    await waitFor(() => expect(document.activeElement).toHaveAttribute('id', 'har-detail-pane'))
    const requestPanel = container.querySelector('[inert]')
    expect(requestPanel).toHaveAttribute('aria-hidden', 'true')
  })
})
