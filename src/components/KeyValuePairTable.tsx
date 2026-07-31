interface KeyValuePairTableProps {
  data: { name: string; value: string }[]
  title?: string
}

export function KeyValuePairTable({ data, title }: KeyValuePairTableProps) {
  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">No data available</p>
  }

  return (
    <div className="space-y-2">
      {title && <h4 className="font-medium text-sm">{title}</h4>}
      <div className="border rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="sr-only">
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr
                key={index}
                className="border-b last:border-b-0 even:bg-muted/30"
              >
                <td className="px-4 py-2 font-mono text-xs font-medium w-1/3 align-top break-all">
                  {item.name}
                </td>
                <td className="px-4 py-2 font-mono text-xs align-top break-all">
                  {item.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
