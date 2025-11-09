import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HomePage } from '../HomePage'
import { useHarStore } from '../../store/useHarStore'

vi.mock('../../store/useHarStore')
vi.mock('../../components/FileUploadDropzone', () => ({
  FileUploadDropzone: () => <div data-testid="file-upload-dropzone">Upload Dropzone</div>,
}))

describe('HomePage', () => {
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
      loadHarFile: vi.fn(),
      _setHarData: vi.fn(),
      setFilter: vi.fn(),
      setSelectedEntry: vi.fn(),
      clearHarData: vi.fn(),
    })
  })

  it('should render FileUploadDropzone component', () => {
    render(<HomePage />)
    expect(screen.getByTestId('file-upload-dropzone')).toBeInTheDocument()
  })
})
