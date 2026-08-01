import { describe, expect, it } from 'vitest'
import { analyzeDomains, getRegistrableDomain } from '../domainAnalysis'
import { mockEntry } from '../../test/mocks/har-data'

describe('domain analysis', () => {
  it('uses the first document as primary and separates first- and third-party bytes', () => {
    const documentEntry = {
      ...mockEntry,
      request: { ...mockEntry.request, url: 'https://app.example.co.uk/' },
      response: {
        ...mockEntry.response,
        bodySize: 100,
        content: { ...mockEntry.response.content, size: 100, mimeType: 'text/html' },
      },
    }
    const thirdPartyEntry = {
      ...mockEntry,
      request: { ...mockEntry.request, url: 'https://cdn.analytics.example/track.js' },
      response: {
        ...mockEntry.response,
        bodySize: 300,
        content: { ...mockEntry.response.content, size: 300, mimeType: 'application/javascript' },
      },
    }
    const analysis = analyzeDomains({
      version: '1.2',
      creator: { name: 'test', version: '1' },
      entries: [documentEntry, thirdPartyEntry],
    })

    expect(getRegistrableDomain(documentEntry.request.url)).toBe('example.co.uk')
    expect(analysis.primaryDomain).toBe('example.co.uk')
    expect(analysis.firstPartyTransferred).toBe(100)
    expect(analysis.thirdPartyTransferred).toBe(300)
    expect(analysis.domains).toHaveLength(2)
  })

  it('uses the highest byte-weight domain if no document was captured', () => {
    const analysis = analyzeDomains({
      version: '1.2',
      creator: { name: 'test', version: '1' },
      entries: [
        {
          ...mockEntry,
          request: { ...mockEntry.request, url: 'https://small.example/a.json' },
          response: { ...mockEntry.response, bodySize: 10, content: { ...mockEntry.response.content, size: 10 } },
        },
        {
          ...mockEntry,
          request: { ...mockEntry.request, url: 'https://static.example/b.json' },
          response: { ...mockEntry.response, bodySize: 20, content: { ...mockEntry.response.content, size: 20 } },
        },
      ],
    })

    expect(analysis.primaryDomain).toBe('static.example')
  })

  it('keeps IP addresses intact and handles common country-code second-level suffixes', () => {
    expect(getRegistrableDomain('https://192.168.0.1/api')).toBe('192.168.0.1')
    expect(getRegistrableDomain('https://cdn.example.co.in/app.js')).toBe('example.co.in')
  })
})
