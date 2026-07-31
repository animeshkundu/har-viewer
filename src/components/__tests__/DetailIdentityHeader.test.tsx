/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { DetailIdentityHeader } from '../DetailIdentityHeader'
import { useHarStore } from '../../store/useHarStore'
import { mockEntry } from '../../test/mocks/har-data'

const { successToast, errorToast } = vi.hoisted(() => ({
  successToast: vi.fn(),
  errorToast: vi.fn(),
}))
vi.mock('sonner', () => ({ toast: { success: successToast, error: errorToast } }))
vi.mock('../../store/useHarStore')

function mockState(overrides: Record<string, unknown> = {}) {
  return {
    data: null,
    filename: '',
    isLoaded: false,
    viewFilters: { resourceType: 'all', searchText: '', showErrorsOnly: false },
    selectedEntry: null,
    filteredEntries: [],
    statistics: {
      totalRequests: 0,
      totalTransferred: 0,
      totalResourceSize: 0,
      pageLoadTime: 0,
      domContentLoadedTime: 0,
    },
    loadHarFile: vi.fn(),
    _setHarData: vi.fn(),
    setFilter: vi.fn(),
    setSelectedEntry: vi.fn(),
    clearHarData: vi.fn(),
    ...overrides,
  }
}

describe('DetailIdentityHeader', () => {
  beforeEach(() => {
    successToast.mockClear()
    errorToast.mockClear()
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })
  })

  it('renders nothing when no entry is selected', () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) => selector(mockState()))
    const { container } = render(<DetailIdentityHeader />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows method, status, full URL, duration and size for the selected entry', () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ selectedEntry: mockEntry }))
    )
    render(<DetailIdentityHeader />)

    expect(screen.getByText('GET')).toBeInTheDocument()
    expect(screen.getByText('200')).toBeInTheDocument()
    expect(screen.getByText('https://example.com/api/test')).toBeInTheDocument()
    expect(screen.getByText('100ms')).toBeInTheDocument()
    expect(screen.getByText('1.0 KB')).toBeInTheDocument()
  })

  it('copies the URL to the clipboard', async () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ selectedEntry: mockEntry }))
    )
    render(<DetailIdentityHeader />)

    fireEvent.click(screen.getByRole('button', { name: /copy url/i }))

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://example.com/api/test')
    })
    await waitFor(() => expect(successToast).toHaveBeenCalled())
  })

  it('copies a curl command reproducing the request', async () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ selectedEntry: mockEntry }))
    )
    render(<DetailIdentityHeader />)

    fireEvent.click(screen.getByRole('button', { name: /copy as curl/i }))

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalled()
    })
    const copied = (navigator.clipboard.writeText as ReturnType<typeof vi.fn>).mock.calls[0][0]
    expect(copied).toContain('curl')
    expect(copied).toContain('https://example.com/api/test')
    expect(copied).toContain('-X')
    expect(copied).toContain('GET')
  })

  it('shows an error toast when clipboard write fails', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
      configurable: true,
    })
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ selectedEntry: mockEntry }))
    )
    render(<DetailIdentityHeader />)

    fireEvent.click(screen.getByRole('button', { name: /copy url/i }))

    await waitFor(() => expect(errorToast).toHaveBeenCalled())
  })
})
