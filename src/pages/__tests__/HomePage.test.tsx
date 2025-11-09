import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HomePage } from '../HomePage'

vi.mock('../../components/FileUploadDropzone', () => ({
  FileUploadDropzone: () => <div data-testid="file-upload-dropzone">Upload Dropzone</div>,
}))

describe('HomePage', () => {
  it('should render FileUploadDropzone component', () => {
    render(<HomePage />)
    expect(screen.getByTestId('file-upload-dropzone')).toBeInTheDocument()
  })
})
