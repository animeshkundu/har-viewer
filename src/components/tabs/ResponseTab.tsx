import type { Entry } from '../../types/har'
import JsonView from '@uiw/react-json-view'
import { useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { FileCode, FileText, Image as ImageIcon, BracketsCurly } from '@phosphor-icons/react'

interface ResponseTabProps {
  entry: Entry
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

export function ResponseTab({ entry }: ResponseTabProps) {
  const content = entry.response.content
  const mimeType = content.mimeType.toLowerCase()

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
  let decodedBinary: ArrayBuffer | null = null

  if (content.encoding === 'base64') {
    try {
      if (contentInfo.isImage && !contentInfo.isSvg) {
        const binaryString = atob(content.text)
        const bytes = new Uint8Array(binaryString.length)
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i)
        }
        decodedBinary = bytes.buffer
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
    let imageSrc: string
    
    if (decodedBinary) {
      const blob = new Blob([decodedBinary], { type: content.mimeType })
      imageSrc = URL.createObjectURL(blob)
    } else {
      imageSrc = `data:${content.mimeType};base64,${content.text}`
    }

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
            <JsonView value={jsonData} collapsed={2} />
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
            <span>Preview</span>
          </div>
          <iframe
            srcDoc={decodedText}
            className="w-full h-96 bg-white"
            sandbox="allow-same-origin"
            title="HTML Preview"
          />
        </div>
        <details className="border rounded-md">
          <summary className="cursor-pointer bg-muted/50 px-4 py-2 text-sm font-medium hover:bg-muted/70 transition-colors">
            View Source
          </summary>
          <pre className="text-xs font-mono bg-muted/20 p-4 overflow-auto whitespace-pre-wrap break-all max-h-96">
            {decodedText}
          </pre>
        </details>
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
        <div className="border rounded-md p-4 bg-muted/20 flex items-center justify-center">
          <div dangerouslySetInnerHTML={{ __html: decodedText }} className="max-w-full" />
        </div>
        <details className="border rounded-md">
          <summary className="cursor-pointer bg-muted/50 px-4 py-2 text-sm font-medium hover:bg-muted/70 transition-colors">
            View Source
          </summary>
          <pre className="text-xs font-mono bg-muted/20 p-4 overflow-auto whitespace-pre-wrap break-all max-h-96">
            {decodedText}
          </pre>
        </details>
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
        <Badge variant="outline">
          {content.mimeType}
        </Badge>
      </div>
      <pre className="text-xs font-mono bg-muted/20 p-4 rounded-md overflow-auto whitespace-pre-wrap break-all max-h-96">
        {decodedText}
      </pre>
    </div>
  )
}
