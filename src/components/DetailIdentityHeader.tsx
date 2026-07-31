import { toast } from 'sonner'
// Uses lucide-react's per-icon deep imports (matching `ui/resizable.tsx`'s
// existing convention) rather than `@phosphor-icons/react`'s single-barrel
// export, which is a large module and adds an unnecessary cold-import cost
// to this new component.
import Copy from 'lucide-react/dist/esm/icons/copy'
import Terminal from 'lucide-react/dist/esm/icons/terminal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useHarStore } from '../store/useHarStore'
import { formatBytes, formatTime, getEntrySize, getStatusVariant } from '../utils/requestDisplay'
import { buildCurlCommand } from '../utils/curlUtils'

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  } catch {
    toast.error(`Failed to copy ${label.toLowerCase()}`)
  }
}

/**
 * Sibling identity strip for the selected request: method/status/URL and
 * duration/size at a glance, plus copy actions. Rendered by HarViewerPage
 * alongside (not inside) DetailPane, so DetailPane keeps exactly one button
 * (its close affordance) for legacy `getByRole('button')` assertions.
 */
export function DetailIdentityHeader() {
  const selectedEntry = useHarStore((state) => state.selectedEntry)

  // Defensive: some legacy tests mock the store with `mockReturnValue(...)`,
  // which ignores the selector function and always returns the whole state
  // object. Guard on the actual shape we need rather than mere truthiness.
  if (!selectedEntry || !selectedEntry.request || !selectedEntry.response) return null

  const { request, response, time } = selectedEntry
  const size = getEntrySize(selectedEntry)

  return (
    <div
      data-testid="detail-identity-header"
      className="flex flex-wrap items-center gap-2 border-b border-border bg-card px-4 py-2 text-xs"
    >
      <Badge variant="outline" className="font-mono uppercase">
        {request.method}
      </Badge>
      <Badge variant={getStatusVariant(response.status)}>{response.status}</Badge>
      <span
        className="min-w-0 flex-1 truncate font-mono text-muted-foreground"
        title={request.url}
      >
        {request.url}
      </span>
      <span className="whitespace-nowrap text-muted-foreground">{formatTime(time)}</span>
      <span className="whitespace-nowrap text-muted-foreground">{formatBytes(size)}</span>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => copyText(request.url, 'URL')}
        >
          <Copy className="h-3.5 w-3.5" />
          Copy URL
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => copyText(buildCurlCommand(selectedEntry), 'cURL command')}
        >
          <Terminal className="h-3.5 w-3.5" />
          Copy as cURL
        </Button>
      </div>
    </div>
  )
}
