import { describe, it, expect } from 'vitest'
import { useIsMobile } from '../use-mobile'
import { renderHook } from '@testing-library/react'

describe('useIsMobile', () => {
  it('exports a hook that returns a boolean', () => {
    const { result } = renderHook(() => useIsMobile())
    // result.current should be boolean (initially may be false)
    expect(typeof result.current === 'boolean').toBe(true)
  })
})
