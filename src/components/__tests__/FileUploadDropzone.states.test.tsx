/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { FileUploadDropzone } from '../FileUploadDropzone'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')

const openMock = vi.fn()
vi.mock('react-dropzone', () => ({
  useDropzone: (_opts: any) => ({
    getRootProps: () => ({ onClick: () => {} }),
    getInputProps: () => ({ type: 'file' }),
    isDragActive: false,
    open: openMock,
  }),
}))

function mockState(overrides: Record<string, unknown> = {}) {
  return {
    data: null,
    filename: '',
    isLoaded: false,
    parseStatus: 'idle',
    error: null,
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

describe('FileUploadDropzone explicit loading/error surfaces', () => {
  beforeEach(() => {
    openMock.mockClear()
  })

  it('shows a persistent loading surface while parsing', () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ parseStatus: 'loading', filename: 'big.har' }))
    )

    render(<FileUploadDropzone />)

    expect(screen.getByRole('status')).toHaveTextContent(/parsing big\.har/i)
    // The idle dropzone copy must not also be showing.
    expect(screen.queryByText(/drag & drop your \.har file/i)).not.toBeInTheDocument()
  })

  it('shows a persistent error surface naming the file, with a retry/choose-another-file affordance', () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(
        mockState({
          parseStatus: 'error',
          filename: 'broken.har',
          error: 'Unexpected token in JSON',
        })
      )
    )

    render(<FileUploadDropzone />)

    expect(screen.getByText(/broken\.har/i)).toBeInTheDocument()
    expect(screen.getByText(/Unexpected token in JSON/i)).toBeInTheDocument()

    const retryButton = screen.getByRole('button', { name: /choose another file/i })
    expect(retryButton).toBeInTheDocument()
    fireEvent.click(retryButton)
    expect(openMock).toHaveBeenCalled()
  })

  it('falls back to the idle dropzone for the default/undefined parse status (legacy behavior)', () => {
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ parseStatus: undefined }))
    )

    render(<FileUploadDropzone />)

    expect(screen.getByText(/drag & drop your \.har file/i)).toBeInTheDocument()
  })

  it('loads the bundled sample through the deployed base-relative URL', async () => {
    const loadHarFile = vi.fn()
    vi.mocked(useHarStore).mockImplementation((selector: any) =>
      selector(mockState({ loadHarFile }))
    )
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(['{"log":{"entries":[]}}'], { status: 200 }))

    render(<FileUploadDropzone />)
    fireEvent.click(screen.getByRole('button', { name: /load it now/i }))

    await waitFor(() => expect(loadHarFile).toHaveBeenCalledTimes(1))
    expect(fetchMock).toHaveBeenCalledWith('/sample.har')
    expect(loadHarFile.mock.calls[0][0]).toBeInstanceOf(File)
    expect(loadHarFile.mock.calls[0][0].name).toBe('sample.har')

    fetchMock.mockRestore()
  })
})
