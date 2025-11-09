import { describe, it, expect } from 'vitest'

describe('Smoke Tests', () => {
  describe('Environment', () => {
    it('should have vitest globals available', () => {
      expect(describe).toBeDefined()
      expect(it).toBeDefined()
      expect(expect).toBeDefined()
    })

    it('should have window object in jsdom', () => {
      expect(window).toBeDefined()
      expect(document).toBeDefined()
    })

    it('should have matchMedia mock', () => {
      expect(window.matchMedia).toBeDefined()
      const mql = window.matchMedia('(max-width: 768px)')
      expect(mql.matches).toBeDefined()
    })
  })

  describe('Imports', () => {
    it('should import test utilities', async () => {
      const { render, screen } = await import('@testing-library/react')
      expect(render).toBeDefined()
      expect(screen).toBeDefined()
    })

    it('should import React', async () => {
      const React = await import('react')
      expect(React).toBeDefined()
      expect(React.useState).toBeDefined()
      expect(React.useEffect).toBeDefined()
    })

    it('should import type definitions', async () => {
      const types = await import('../types/har')
      expect(types).toBeDefined()
    })
  })

  describe('Test Utilities', () => {
    it('should import mock data', async () => {
      const { mockHarData, mockEntry } = await import('../test/mocks/har-data')
      expect(mockHarData).toBeDefined()
      expect(mockEntry).toBeDefined()
      expect(mockHarData.log.entries).toHaveLength(4)
    })
  })

  describe('Core Modules', () => {
    it('should import utils modules', async () => {
      const filterUtils = await import('../utils/filterUtils')
      const statsUtils = await import('../utils/statisticsUtils')
      const timingUtils = await import('../utils/timingUtils')

      expect(filterUtils.getResourceType).toBeDefined()
      expect(filterUtils.computeFilteredEntries).toBeDefined()
      expect(statsUtils.computeStatistics).toBeDefined()
      expect(timingUtils.getGlobalStartTime).toBeDefined()
    })

    it('should import store', async () => {
      const { useHarStore } = await import('../store/useHarStore')
      expect(useHarStore).toBeDefined()
    })

    it('should import lib utilities', async () => {
      const { cn } = await import('../lib/utils')
      expect(cn).toBeDefined()
    })
  })
})
