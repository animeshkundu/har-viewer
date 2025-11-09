import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadSimple, Warning } from '@phosphor-icons/react'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useHarStore } from '../store/useHarStore'

export function FileUploadDropzone() {
  const loadHarFile = useHarStore((state) => state.loadHarFile)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        loadHarFile(acceptedFiles[0])
      }
    },
    [loadHarFile]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/json': ['.har'],
    },
    multiple: false,
  })

  return (
    <div className="flex items-center justify-center min-h-screen p-6 bg-background">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">HAR Viewer</h1>
          <p className="text-muted-foreground">
            Client-side network analysis tool for debugging HTTP traffic
          </p>
        </div>

        <Card
          {...getRootProps()}
          className={`border-2 border-dashed p-12 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-4">
            <UploadSimple className="w-16 h-16 text-muted-foreground" />
            <div className="space-y-2">
              <p className="text-lg font-medium">
                {isDragActive
                  ? 'Drop the HAR file here'
                  : "Drag 'n' drop a .har file here"}
              </p>
              <p className="text-sm text-muted-foreground">or click to select file</p>
            </div>
          </div>
        </Card>

        <Alert variant="destructive">
          <Warning className="h-5 w-5" />
          <AlertDescription className="text-sm space-y-1">
            <div>
              <strong>WARNING:</strong>
            </div>
            <div>
              HAR files contain sensitive data including cookies, passwords, and personal
              information. This tool is <strong>100% client-side</strong>. No data leaves your
              browser.
            </div>
          </AlertDescription>
        </Alert>

        <div className="text-center text-sm text-muted-foreground">
          <p>
            Don't have a HAR file?{' '}
            <a
              href="/sample.har"
              download
              className="text-primary hover:underline font-medium"
            >
              Download sample HAR file
            </a>{' '}
            to test the viewer.
          </p>
        </div>
      </div>
    </div>
  )
}
