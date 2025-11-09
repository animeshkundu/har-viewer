import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ErrorFallback } from '../ErrorFallback'

describe('ErrorFallback', () => {
  it('either rethrows in DEV or renders UI in production', () => {
    const reset = vi.fn()
    const err = new Error('boom')

    try {
      render(<ErrorFallback error={err} resetErrorBoundary={reset} />)
    } catch (e: any) {
      // In DEV mode the component rethrows. Assert that behavior.
      expect(e).toBeInstanceOf(Error)
      expect(e.message).toContain('boom')
      return
    }

    // Otherwise we rendered the fallback UI; assert on content and interaction
    expect(screen.getByText(/This spark has encountered a runtime error/i)).toBeInTheDocument()
    expect(screen.getByText(/Error Details:/i)).toBeInTheDocument()
    expect(screen.getByText(/boom/)).toBeInTheDocument()

    const btn = screen.getByRole('button')
    fireEvent.click(btn)
    expect(reset).toHaveBeenCalled()
  })
})
