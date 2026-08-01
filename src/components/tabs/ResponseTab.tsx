import type { Entry } from '../../types/har'
import JsonView from '@uiw/react-json-view'
import { nordTheme } from '@uiw/react-json-view/nord'
import { useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { FileCode, FileText, Image as ImageIcon, BracketsCurly } from '@phosphor-icons/react'

export const RESPONSE_PREVIEW_LIMIT = 1024 * 1024

interface ResponseTabProps {
  entry: Entry
}

function decodeBase64Text(encodedText: string): string {
  const binaryText = atob(encodedText)
  const bytes = Uint8Array.from(binaryText, (character) => character.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Unknown'
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

function PreviewNotice({
  originalText,
  encoding,
  isTruncated,
}: {
  originalText: string
  encoding?: string
  isTruncated: boolean
}) {
  if (!isTruncated) return null

  const downloadFullBody = () => {
    const body =
      encoding === 'base64'
        ? Uint8Array.from(atob(originalText), (character) => character.charCodeAt(0))
        : originalText
    const url = URL.createObjectURL(new Blob([body], { type: 'application/octet-stream' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'response-body.txt'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-xs text-amber-100">
      <span>Truncated — showing first 1 MB to keep the viewer responsive.</span>
      <button type="button" onClick={downloadFullBody} className="font-semibold underline underline-offset-2">
        Download full body
      </button>
    </div>
  )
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
        decodedText = decodeBase64Text(content.text)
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

  const isTruncated = decodedText.length > RESPONSE_PREVIEW_LIMIT
  const previewText = isTruncated ? decodedText.slice(0, RESPONSE_PREVIEW_LIMIT) : decodedText
  const isImagePreviewTruncated =
    contentInfo.isImage && !contentInfo.isSvg && content.text.length > RESPONSE_PREVIEW_LIMIT

  if (contentInfo.isImage && !contentInfo.isSvg) {
    if (isImagePreviewTruncated) {
      return (
        <div className="space-y-4">
          <PreviewNotice originalText={content.text} encoding={content.encoding} isTruncated />
          <p className="text-xs text-muted-foreground">
            Image preview is disabled because the captured body exceeds the responsive preview limit.
          </p>
        </div>
      )
    }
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
    if (isTruncated) {
      return (
        <div className="space-y-4">
          <PreviewNotice originalText={content.text} encoding={content.encoding} isTruncated />
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md bg-muted/20 p-4 font-mono text-xs">
            {previewText}
          </pre>
        </div>
      )
    }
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
            {previewText}
          </pre>
        </div>
      )
    }
  }

  if (contentInfo.isHtml) {
    return (
      <div className="space-y-4">
        <PreviewNotice originalText={content.text} encoding={content.encoding} isTruncated={isTruncated} />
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
            {previewText}
          </pre>
        </div>
      </div>
    )
  }

  if (contentInfo.isSvg) {
    return (
      <div className="space-y-4">
        <PreviewNotice originalText={content.text} encoding={content.encoding} isTruncated={isTruncated} />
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
            {previewText}
          </pre>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PreviewNotice originalText={content.text} encoding={content.encoding} isTruncated={isTruncated} />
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
        {previewText}
      </pre>
    </div>
  )
}
