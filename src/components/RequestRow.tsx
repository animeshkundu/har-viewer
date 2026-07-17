import type { Entry } from '../types/har'
import { Badge } from '@/components/ui/badge'

interface RequestRowProps {
  entry: Entry
  isSelected: boolean
  onClick: () => void
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1)
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

function formatTime(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

function getFilename(url: string): string {
  try {
    const urlObj = new URL(url)
    const pathname = urlObj.pathname
    const parts = pathname.split('/')
    return parts[parts.length - 1] || urlObj.hostname
  } catch {
    return url
  }
}

function getDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname
  } catch {
    return url
  }
}

function getStatusVariant(status: number): 'default' | 'secondary' | 'destructive' {
  if (status >= 200 && status < 300) return 'default'
  if (status >= 400) return 'destructive'
  return 'secondary'
}

export function RequestRow({ entry, isSelected, onClick }: RequestRowProps) {
  const filename = getFilename(entry.request.url)
  const domain = getDomain(entry.request.url)
  const size = entry.response.bodySize > 0 ? entry.response.bodySize : entry.response.content.size
  const time = entry.time

  return (
    <div
      onClick={onClick}
      className={`grid grid-cols-[2fr_100px_80px_2fr_120px_100px] gap-4 px-6 py-2 text-sm cursor-pointer border-b hover:bg-muted/30 transition-colors ${
        isSelected ? 'bg-accent/20 border-l-4 border-l-accent' : ''
      }`}
    >
      <div className="truncate font-mono text-xs" title={entry.request.url}>
        {filename}
      </div>
      <div>
        <Badge variant={getStatusVariant(entry.response.status)} className="text-xs">
          {entry.response.status}
        </Badge>
      </div>
      <div className="text-xs font-medium">{entry.request.method}</div>
      <div className="truncate text-xs text-muted-foreground" title={domain}>
        {domain}
      </div>
      <div className="text-xs text-right font-mono">{formatBytes(size)}</div>
      <div className="text-xs text-right font-mono">{formatTime(time)}</div>
    </div>
  )
}
