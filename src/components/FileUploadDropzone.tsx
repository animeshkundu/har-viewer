import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { ChartLineUp, ShieldCheck, Sparkle, UploadSimple, Warning } from '@phosphor-icons/react'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useHarStore } from '../store/useHarStore'

export function FileUploadDropzone() {
  const loadHarFile = useHarStore((state) => state.loadHarFile)
  const sampleHarUrl = `${import.meta.env.BASE_URL}sample.har`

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
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#0e1626] via-[#0b1321] to-[#0f1b2c] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(124,197,211,0.18),transparent_32%),radial-gradient(circle_at_82%_8%,rgba(203,160,236,0.18),transparent_26%)]"
      />
      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 py-12 lg:py-16">
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-200 ring-1 ring-white/10">
              <ShieldCheck size={16} weight="fill" />
              Secure & Local Parsing
            </div>
            <h1 className="text-4xl font-black tracking-tight drop-shadow-lg sm:text-5xl">
              HAR Viewer
            </h1>
            <p className="text-base text-slate-300 max-w-2xl mx-auto">
              Upload and explore your HTTP Archive files with a refreshed interface, modern visuals,
              and the same privacy-first workflow.
            </p>
          </div>

          <Card
            {...getRootProps()}
            className={`relative overflow-hidden border-2 border-dashed bg-white/5 p-10 text-center shadow-2xl backdrop-blur-lg transition-all duration-300 ${
              isDragActive
                ? 'border-primary/70 ring-2 ring-primary/40'
                : 'border-white/10 hover:border-primary/60 hover:shadow-primary/20'
            }`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent"
            />
            <input {...getInputProps()} />
            <div className="relative flex flex-col items-center gap-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground shadow-inner ring-1 ring-primary/30">
                <Sparkle weight="fill" size={16} />
                Drop a .har file
              </div>
              <UploadSimple className="w-16 h-16 text-primary drop-shadow" />
              <div className="space-y-2">
                <p className="text-xl font-semibold text-white">
                  {isDragActive
                    ? 'Release to start analyzing'
                    : "Drag & drop your .har file into the canvas"}
                </p>
                <p className="text-sm text-slate-300">or click anywhere to choose a file</p>
              </div>
            </div>
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 shadow-inner backdrop-blur">
              <ShieldCheck size={18} weight="fill" className="text-emerald-300" />
              <div className="text-sm text-slate-200">
                <p className="font-semibold">Privacy-first</p>
                <p className="text-slate-400">100% in your browser</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 shadow-inner backdrop-blur">
              <ChartLineUp size={18} weight="fill" className="text-sky-300" />
              <div className="text-sm text-slate-200">
                <p className="font-semibold">Waterfall insights</p>
                <p className="text-slate-400">Timing & payload clarity</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 shadow-inner backdrop-blur">
              <Sparkle size={18} weight="fill" className="text-amber-300" />
              <div className="text-sm text-slate-200">
                <p className="font-semibold">Modern surface</p>
                <p className="text-slate-400">Refined controls & layout</p>
              </div>
            </div>
          </div>

          <Alert variant="destructive" className="border-white/10 bg-white/5 text-slate-100">
            <Warning className="h-5 w-5" />
            <AlertDescription className="text-sm space-y-1 text-slate-100">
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

          <div className="text-center text-sm text-slate-300">
            <p>
              Don&apos;t have a HAR file?{' '}
              <a
                href={sampleHarUrl}
                download
                className="text-cyan-400 hover:text-cyan-300 hover:underline font-semibold"
              >
                Download sample HAR file
              </a>{' '}
              to test the viewer.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
