import { useMemo, useState } from 'react'
import { CaretDown, CaretUp, GlobeHemisphereWest } from '@phosphor-icons/react'
import { useHarStore } from '../store/useHarStore'
import { analyzeDomains } from '../utils/domainAnalysis'
import { formatBytes } from '../utils/requestDisplay'

function percent(value: number, total: number): string {
  if (total === 0) return '0%'
  return `${((value / total) * 100).toFixed(0)}%`
}

export function DomainInsights() {
  const data = useHarStore((state) => state.data)
  const [isOpen, setIsOpen] = useState(false)
  const analysis = useMemo(
    () => (data?.log?.entries ? analyzeDomains(data.log) : null),
    [data]
  )

  if (!analysis || !analysis.primaryDomain) return null

  return (
    <section className="shrink-0 border-b border-border bg-card" aria-label="Domain weight analysis">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        className="flex w-full items-center gap-2 px-4 py-1.5 text-left text-xs hover:bg-muted/40"
        aria-expanded={isOpen}
      >
        <GlobeHemisphereWest size={14} className="text-primary" />
        <span className="font-medium">Third-party weight</span>
        <span className="text-muted-foreground">
          {formatBytes(analysis.thirdPartyTransferred)} ({percent(analysis.thirdPartyTransferred, analysis.totalTransferred)})
        </span>
        <span
          className="text-muted-foreground"
          title="First party is the registrable domain of the first document request. When no document is captured, it is the largest domain by transferred bytes."
        >
          Primary: {analysis.primaryDomain}
        </span>
        {isOpen ? <CaretUp className="ml-auto" size={13} /> : <CaretDown className="ml-auto" size={13} />}
      </button>
      {isOpen && (
        <div className="max-h-48 overflow-auto border-t border-border">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-card text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-1.5 font-medium">Domain</th>
                <th className="px-3 py-1.5 text-right font-medium">Requests</th>
                <th className="px-3 py-1.5 text-right font-medium">Transferred</th>
                <th className="px-4 py-1.5 text-right font-medium">Share</th>
              </tr>
            </thead>
            <tbody>
              {analysis.domains.map((domain) => (
                <tr key={domain.domain} className="border-t border-border/60">
                  <td className="px-4 py-1.5 font-mono">
                    {domain.domain}{' '}
                    <span className={domain.isFirstParty ? 'text-emerald-400' : 'text-amber-300'}>
                      {domain.isFirstParty ? '1P' : '3P'}
                    </span>
                  </td>
                  <td className="px-3 py-1.5 text-right">{domain.requestCount}</td>
                  <td className="px-3 py-1.5 text-right font-mono">{formatBytes(domain.transferred)}</td>
                  <td className="px-4 py-1.5 text-right">{percent(domain.transferred, analysis.totalTransferred)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
