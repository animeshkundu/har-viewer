import type { DomainAnalysis, DomainBreakdown } from '../types/app'
import type { Entry, Log } from '../types/har'
import { getResourceType } from './filterUtils'
import { getEntrySize } from './requestDisplay'

const MULTI_PART_SUFFIXES = new Set([
  'ac.uk',
  'co.uk',
  'com.au',
  'com.br',
  'com.mx',
  'co.jp',
  'co.nz',
  'co.za',
  'org.uk',
])
const COMMON_SECOND_LEVEL_SUFFIXES = new Set(['ac', 'co', 'com', 'edu', 'gov', 'net', 'org'])

export function getRegistrableDomain(url: string): string | null {
  try {
    const hostname = new URL(url).hostname.toLowerCase()
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':')) return hostname
    const labels = hostname.split('.').filter(Boolean)
    if (labels.length < 2) return hostname
    const hasCountrySecondLevelSuffix =
      labels.length >= 3 &&
      labels.at(-1)?.length === 2 &&
      COMMON_SECOND_LEVEL_SUFFIXES.has(labels.at(-2) ?? '')
    const suffixLength =
      MULTI_PART_SUFFIXES.has(labels.slice(-2).join('.')) || hasCountrySecondLevelSuffix ? 3 : 2
    return labels.slice(-suffixLength).join('.')
  } catch {
    return null
  }
}

function bytesFor(entry: Entry): number {
  return Math.max(0, getEntrySize(entry))
}

function getPrimaryDomain(entries: Entry[]): string | null {
  const documentEntry = entries.find((entry) => getResourceType(entry) === 'document')
  if (documentEntry) return getRegistrableDomain(documentEntry.request.url)

  const weights = new Map<string, number>()
  for (const entry of entries) {
    const domain = getRegistrableDomain(entry.request.url)
    if (domain) weights.set(domain, (weights.get(domain) ?? 0) + bytesFor(entry))
  }

  return [...weights.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
    ?.[0] ?? null
}

export function analyzeDomains(log: Log): DomainAnalysis {
  const primaryDomain = getPrimaryDomain(log.entries)
  const grouped = new Map<string, DomainBreakdown>()

  for (const entry of log.entries) {
    const domain = getRegistrableDomain(entry.request.url) ?? 'Unknown host'
    const current = grouped.get(domain) ?? {
      domain,
      requestCount: 0,
      transferred: 0,
      isFirstParty: domain === primaryDomain,
    }
    current.requestCount += 1
    current.transferred += bytesFor(entry)
    grouped.set(domain, current)
  }

  const domains = [...grouped.values()].sort(
    (a, b) => b.transferred - a.transferred || a.domain.localeCompare(b.domain)
  )
  const totalTransferred = domains.reduce((total, domain) => total + domain.transferred, 0)
  const firstPartyTransferred = domains
    .filter((domain) => domain.isFirstParty)
    .reduce((total, domain) => total + domain.transferred, 0)

  return {
    primaryDomain,
    totalTransferred,
    firstPartyTransferred,
    thirdPartyTransferred: totalTransferred - firstPartyTransferred,
    domains,
  }
}
