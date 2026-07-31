import type { Entry } from '../../types/har'
import JsonView from '@uiw/react-json-view'
import { nordTheme } from '@uiw/react-json-view/nord'
import { useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { FileCode, FileText, Image as ImageIcon, BracketsCurly } from '@phosphor-icons/react'

interface ResponseTabProps {
  entry: Entry
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Unknown'
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

export function ResponseTab({ entry }: ResponseTabProps) {
  const content = entry.response.content
  const mimeType = (content.mimeType ?? '').toLowerCase()

  const contentInfo = useMemo(() => {
    const isJson = mimeType.includes('json')
    const isHtml = mimeType.includes('html')
    const isXml = mimeType.includes('xml')
    const isImage = mimeType.startsWith('image/')
    const isText = mimeType.includes('text') || mimeType.includes('javascript') || mimeType.includes('css')
    const isSvg = mimeType.includes('svg')

    let icon = <FileText />
    let label = 'Text'
    
    if (isJson) {
      icon = <BracketsCurly />
      label = 'JSON'
    } else if (isHtml || isXml) {
      icon = <FileCode />
      label = isHtml ? 'HTML' : 'XML'
    } else if (isImage) {
      icon = <ImageIcon />
      label = 'Image'
    }

    return { isJson, isHtml, isXml, isImage, isText, isSvg, icon, label }
  }, [mimeType])

  if (!content.text) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          {contentInfo.icon}
          <div>
            <p className="text-sm font-medium text-muted-foreground">No response content available</p>
            <p className="text-xs text-muted-foreground">The response body was not captured in the HAR file</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline">
            Size: {formatBytes(content.size)}
          </Badge>
          <Badge variant="outline">
            {contentInfo.label}
          </Badge>
          {content.encoding && (
            <Badge variant="outline">
              Encoding: {content.encoding}
            </Badge>
          )}
        </div>
      </div>
    )
  }

  let decodedText = content.text
  if (content.encoding === 'base64') {
    try {
      if (contentInfo.isImage && !contentInfo.isSvg) {
        atob(content.text)
      } else {
        decodedText = atob(content.text)
      }
    } catch {
      return (
        <div className="space-y-2">
          <p className="text-sm text-destructive">Failed to decode base64 content</p>
          <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto whitespace-pre-wrap break-all max-h-96">
            {content.text.substring(0, 1000)}...
          </pre>
        </div>
      )
    }
  }

  if (contentInfo.isImage && !contentInfo.isSvg) {
    if (content.encoding !== 'base64') {
      return (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="outline">
              <ImageIcon className="mr-1" />
              {contentInfo.label}
            </Badge>
            <Badge variant="outline">{formatBytes(content.size)}</Badge>
          </div>
          <div className="border rounded-md overflow-hidden">
            <div className="bg-muted/50 px-4 py-2 border-b text-xs text-muted-foreground">
              Preview unavailable: the image body is not base64-encoded.
            </div>
            <pre className="text-xs font-mono bg-muted/20 p-4 overflow-auto whitespace-pre-wrap break-all max-h-96">
              {decodedText}
            </pre>
          </div>
        </div>
      )
    }

    const imageSrc = `data:${content.mimeType};base64,${content.text}`

    return (
      <div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline">
            <ImageIcon className="mr-1" />
            {contentInfo.label}
          </Badge>
          <Badge variant="outline">
            {formatBytes(content.size)}
          </Badge>
        </div>
        <div className="border rounded-md p-4 bg-muted/20 flex items-center justify-center">
          <img 
            src={imageSrc} 
            alt="Response content" 
            className="max-w-full max-h-[600px] object-contain"
          />
        </div>
      </div>
    )
  }

  if (contentInfo.isJson) {
    try {
      const jsonData = JSON.parse(decodedText)
      return (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="outline">
              <BracketsCurly className="mr-1" />
              JSON
            </Badge>
            <Badge variant="outline">
              {formatBytes(content.size)}
            </Badge>
          </div>
          <div className="border rounded-md p-4 bg-muted/20 overflow-auto max-h-[600px]">
            <JsonView
              value={jsonData}
              collapsed={2}
              style={{ ...nordTheme, '--w-rjv-background-color': 'transparent' }}
            />
          </div>
        </div>
      )
    } catch {
      return (
        <div className="space-y-2">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="destructive">Invalid JSON</Badge>
            <Badge variant="outline">{formatBytes(content.size)}</Badge>
          </div>
          <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto whitespace-pre-wrap break-all max-h-96">
            {decodedText}
          </pre>
        </div>
      )
    }
  }

  if (contentInfo.isHtml) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline">
            <FileCode className="mr-1" />
            HTML
          </Badge>
          <Badge variant="outline">
            {formatBytes(content.size)}
          </Badge>
        </div>
        <div className="border rounded-md overflow-hidden">
          <div className="bg-muted/50 px-4 py-2 border-b flex items-center gap-2 text-xs text-muted-foreground">
            <span>Safety: HTML is shown as inert source; previews are disabled.</span>
          </div>
          <pre className="text-xs font-mono bg-muted/20 p-4 overflow-auto whitespace-pre-wrap break-all max-h-96">
            {decodedText}
          </pre>
        </div>
      </div>
    )
  }

  if (contentInfo.isSvg) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline">
            <ImageIcon className="mr-1" />
            SVG
          </Badge>
          <Badge variant="outline">
            {formatBytes(content.size)}
          </Badge>
        </div>
        <div className="border rounded-md overflow-hidden">
          <div className="bg-muted/50 px-4 py-2 border-b flex items-center gap-2 text-xs text-muted-foreground">
            <span>Safety: SVG is shown as inert source; previews are disabled.</span>
          </div>
          <pre className="text-xs font-mono bg-muted/20 p-4 overflow-auto whitespace-pre-wrap break-all max-h-96">
            {decodedText}
          </pre>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Badge variant="outline">
          {contentInfo.icon}
          <span className="ml-1">{contentInfo.label}</span>
        </Badge>
        <Badge variant="outline">
          {formatBytes(content.size)}
        </Badge>
        {content.mimeType && <Badge variant="outline">{content.mimeType}</Badge>}
      </div>
      <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto whitespace-pre-wrap break-all max-h-96">
        {decodedText}
      </pre>
    </div>
  )
}
