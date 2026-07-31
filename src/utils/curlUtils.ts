import type { Entry } from '../types/har'

/**
 * Builds a copy/paste-able `curl` command reproducing a HAR entry's request.
 * Shell-quotes the URL, method, headers, and body so the result is safe to
 * paste directly into a POSIX shell.
 */
export function buildCurlCommand(entry: Entry): string {
  const { method, url, headers, postData } = entry.request

  const parts = ['curl', '-X', shellQuote(method), shellQuote(url)]

  for (const header of headers) {
    if (isDisallowedHeader(header.name)) continue
    parts.push('-H', shellQuote(`${header.name}: ${header.value}`))
  }

  if (postData?.text) {
    parts.push('--data-raw', shellQuote(postData.text))
  }

  return parts.join(' ')
}

function isDisallowedHeader(name: string): boolean {
  // Pseudo-headers (HTTP/2 ':authority', ':path', etc.) and computed
  // headers that curl sets itself and would otherwise be duplicated.
  const lower = name.toLowerCase()
  return lower.startsWith(':') || lower === 'content-length'
}

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}
