import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FileUploadDropzone } from '../FileUploadDropzone'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')
vi.mock('react-dropzone', () => ({
  useDropzone: ({ onDrop }: any) => ({
    getRootProps: () => ({
      onClick: () => {},
      onDrop: (e: any) => {
        const files = e.dataTransfer?.files || []
        onDrop(Array.from(files))
      },
    }),
    getInputProps: () => ({ type: 'file' }),
    isDragActive: false,
  }),
}))

describe('FileUploadDropzone', () => {
  const mockLoadHarFile = vi.fn()

  beforeEach(() => {
    vi.mocked(useHarStore).mockReturnValue({
      data: null,
      filename: '',
      isLoaded: false,
      viewFilters: {
        resourceType: 'all',
        searchText: '',
        showErrorsOnly: false,
      },
      selectedEntry: null,
      filteredEntries: [],
      statistics: {
        totalRequests: 0,
        totalTransferred: 0,
        totalResourceSize: 0,
        pageLoadTime: 0,
        domContentLoadedTime: 0,
      },
      loadHarFile: mockLoadHarFile,
      _setHarData: vi.fn(),
      setFilter: vi.fn(),
      setSelectedEntry: vi.fn(),
      clearHarData: vi.fn(),
    })
  })

  it('should render upload zone', () => {
    render(<FileUploadDropzone />)
    expect(screen.getByText(/drag/i)).toBeInTheDocument()
  })

  it('should display security warning', () => {
    render(<FileUploadDropzone />)
    expect(screen.getByText(/WARNING/i)).toBeInTheDocument()
    expect(screen.getByText(/100% client-side/i)).toBeInTheDocument()
  })

  it('should display sample download link', () => {
    render(<FileUploadDropzone />)
    const link = screen.getByText(/Download sample HAR file/i)
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/sample.har')
  })
})
