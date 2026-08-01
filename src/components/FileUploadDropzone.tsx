import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import {
  ClockCountdown,
  GitDiff,
  CircleNotch,
  GlobeHemisphereWest,
  ShieldCheck,
  Sparkle,
  UploadSimple,
  Warning,
  WarningCircle,
} from '@phosphor-icons/react'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useHarStore } from '../store/useHarStore'

export function FileUploadDropzone() {
  const loadHarFile = useHarStore((state) => state.loadHarFile)
  const parseStatus = useHarStore((state) => state.parseStatus)
  const error = useHarStore((state) => state.error)
  const filename = useHarStore((state) => state.filename)
  const sampleHarUrl = `${import.meta.env.BASE_URL}sample.har`
  const [isLoadingSample, setIsLoadingSample] = useState(false)
  const [sampleError, setSampleError] = useState<string | null>(null)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        loadHarFile(acceptedFiles[0])
      }
    },
    [loadHarFile]
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      'application/json': ['.har'],
    },
    multiple: false,
  })

  const loadSampleHar = async () => {
    setIsLoadingSample(true)
    setSampleError(null)

    try {
      const response = await fetch(sampleHarUrl)
      if (!response.ok) {
        throw new Error(`Sample HAR request failed with status ${response.status}`)
      }

      const blob = await response.blob()
      loadHarFile(new File([blob], 'sample.har', { type: 'application/json' }))
    } catch (loadError) {
      setSampleError(
        loadError instanceof Error ? loadError.message : 'The sample HAR could not be loaded.'
      )
    } finally {
      setIsLoadingSample(false)
    }
  }

  // Explicit loading surface: parsing runs off the main thread in a worker,
  // so we show progress rather than a blank/stale dropzone.
  if (parseStatus === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
        <CircleNotch className="h-9 w-9 animate-spin text-primary" aria-hidden="true" />
        <p role="status" className="text-sm text-muted-foreground">
          Parsing {filename || 'HAR file'}…
        </p>
      </div>
    )
  }

  // Explicit, persistent error surface (not a transient toast) naming the
  // file that failed, with a clear path back to trying again.
  if (parseStatus === 'error') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
        <WarningCircle className="h-9 w-9 text-destructive" aria-hidden="true" />
        <div className="max-w-md space-y-1">
          <p className="text-sm font-semibold">
            Couldn&apos;t parse {filename || 'that file'}
          </p>
          {error && <p className="text-sm text-muted-foreground">{error}</p>}
        </div>
        <div {...getRootProps()}>
          <input {...getInputProps()} />
          <Button
            variant="secondary"
            size="sm"
            onClick={(event) => {
              event.stopPropagation()
              open()
            }}
            className="gap-2"
          >
            <UploadSimple className="h-3.5 w-3.5" />
            Choose another file
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.10),transparent_32%),radial-gradient(circle_at_82%_8%,rgba(167,139,250,0.10),transparent_26%)]"
      />
      <div className="relative z-10 mx-auto w-full max-w-5xl px-6 py-12 lg:py-16">
        <div className="space-y-8">
          <div className="space-y-4 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground ring-1 ring-white/10">
              <ShieldCheck size={14} weight="fill" />
              Secure &amp; Local Parsing
            </div>
            <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
              Debug HAR files instantly. <span className="text-primary">100% locally. Nothing uploaded.</span>
            </h1>
            <p className="mx-auto max-w-2xl text-base leading-7 text-muted-foreground">
              Find slow requests, failed calls, and third-party weight without uploading your
              network data. Built for the moment a regression needs proof.
            </p>
          </div>

          <Card
            {...getRootProps()}
            className={`relative cursor-pointer overflow-hidden border-2 border-dashed bg-white/5 p-8 text-center backdrop-blur transition-colors duration-200 ${
              isDragActive
                ? 'border-primary/70 ring-2 ring-primary/40'
                : 'border-white/10 hover:border-primary/50'
            }`}
          >
            <input {...getInputProps()} />
            <div className="relative flex flex-col items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary ring-1 ring-primary/30">
                <Sparkle weight="fill" size={14} />
                Drop a .har file
              </div>
              <UploadSimple className="h-12 w-12 text-primary" />
              <div className="space-y-1">
                <p className="text-lg font-semibold">
                  {isDragActive
                    ? 'Release to start analyzing'
                    : 'Drag & drop your .har file'}
                </p>
                <p className="text-sm text-muted-foreground">or click anywhere to choose a file</p>
              </div>
            </div>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <ClockCountdown size={18} weight="fill" className="mb-2 text-sky-300" />
              <div className="text-xs">
                <p className="font-semibold">Timing waterfall</p>
                <p className="mt-1 leading-5 text-muted-foreground">See where every millisecond went.</p>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <WarningCircle size={18} weight="fill" className="mb-2 text-rose-300" />
              <div className="text-xs">
                <p className="font-semibold">Failure triage</p>
                <p className="mt-1 leading-5 text-muted-foreground">Filter status classes and blocked requests.</p>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <GlobeHemisphereWest size={18} weight="fill" className="mb-2 text-emerald-300" />
              <div className="text-xs">
                <p className="font-semibold">Third-party weight</p>
                <p className="mt-1 leading-5 text-muted-foreground">Separate your bytes from everyone else&apos;s.</p>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <GitDiff size={18} weight="fill" className="mb-2 text-amber-300" />
              <div className="text-xs">
                <p className="font-semibold">Before / after diff</p>
                <p className="mt-1 leading-5 text-muted-foreground">Experimental: prove regressions without guesswork.</p>
              </div>
            </div>
          </div>

          <Alert variant="destructive" className="border-white/10 bg-white/5 text-foreground">
            <Warning className="h-4 w-4" />
            <AlertDescription className="space-y-1 text-sm text-foreground">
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
              Don&apos;t have a HAR file?{' '}
              <a
                href={sampleHarUrl}
                download
                className="font-semibold text-primary hover:underline"
              >
                Download sample HAR file
              </a>{' '}
              or{' '}
              <button
                type="button"
                onClick={loadSampleHar}
                disabled={isLoadingSample}
                className="font-semibold text-primary hover:underline disabled:cursor-wait disabled:opacity-60"
              >
                {isLoadingSample ? 'Loading sample…' : 'load it now'}
              </button>
              .
            </p>
            {sampleError && (
              <p role="alert" className="mt-2 text-destructive">
                {sampleError}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
