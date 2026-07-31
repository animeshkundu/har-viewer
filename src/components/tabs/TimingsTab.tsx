import type { Entry } from '../../types/har'

interface TimingsTabProps {
  entry: Entry
}

function formatTiming(ms: number | undefined): string {
  if (ms === undefined || ms < 0) return 'N/A'
  return `${ms.toFixed(2)} ms`
}

export function TimingsTab({ entry }: TimingsTabProps) {
  const timings = entry.timings

  const timingData = [
    { name: 'Blocked', value: formatTiming(timings.blocked) },
    { name: 'DNS', value: formatTiming(timings.dns) },
    { name: 'Connect', value: formatTiming(timings.connect) },
    { name: 'SSL/TLS', value: formatTiming(timings.ssl) },
    { name: 'Send', value: formatTiming(timings.send) },
    { name: 'Wait', value: formatTiming(timings.wait) },
    { name: 'Receive', value: formatTiming(timings.receive) },
    { name: 'Total', value: formatTiming(entry.time) },
  ]

  return (
    <div className="border rounded-md overflow-hidden">
      <table className="w-full text-sm">
        <thead className="sr-only">
          <tr>
            <th scope="col">Phase</th>
            <th scope="col">Duration</th>
          </tr>
        </thead>
        <tbody>
          {timingData.map((item, index) => (
            <tr
              key={index}
              className="border-b last:border-b-0 even:bg-muted/30"
            >
              <td className="px-4 py-2 font-medium w-1/3">{item.name}</td>
              <td className="px-4 py-2 font-mono text-xs">{item.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
