import type { Entry } from '../../types/har'

interface CookiesTabProps {
  entry: Entry
}

function CookieTable({
  title,
  cookies,
}: {
  title: string
  cookies: Entry['request']['cookies']
}) {
  if (cookies.length === 0) {
    return (
      <section>
        <h3 className="mb-2 text-sm font-semibold">{title}</h3>
        <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
          No cookies captured.
        </p>
      </section>
    )
  }

  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <div className="overflow-auto rounded-md border">
        <table className="w-full text-xs">
          <thead className="bg-muted/40 text-left text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Name</th>
              <th className="px-3 py-2 font-medium">Value</th>
              <th className="px-3 py-2 font-medium">Domain</th>
              <th className="px-3 py-2 font-medium">Path</th>
              <th className="px-3 py-2 font-medium">Flags</th>
            </tr>
          </thead>
          <tbody>
            {cookies.map((cookie, index) => (
              <tr key={`${cookie.name}-${index}`} className="border-t">
                <td className="px-3 py-2 font-mono">{cookie.name}</td>
                <td className="max-w-52 truncate px-3 py-2 font-mono" title={cookie.value}>{cookie.value}</td>
                <td className="px-3 py-2">{cookie.domain ?? '—'}</td>
                <td className="px-3 py-2">{cookie.path ?? '—'}</td>
                <td className="px-3 py-2">{[cookie.secure && 'Secure', cookie.httpOnly && 'HttpOnly'].filter(Boolean).join(', ') || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function CookiesTab({ entry }: CookiesTabProps) {
  return (
    <div className="space-y-6">
      <CookieTable title="Response cookies" cookies={entry.response.cookies} />
      <CookieTable title="Request cookies" cookies={entry.request.cookies} />
    </div>
  )
}
