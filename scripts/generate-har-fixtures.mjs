import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const fixturesDirectory = resolve('public/fixtures')
const startedAt = '2025-01-15T12:00:00.000Z'

function entry({
  url,
  method = 'GET',
  status = 200,
  statusText = 'OK',
  time = 100,
  bodySize = 100,
  mimeType = 'application/json',
  text,
  offset = 0,
  timings,
}) {
  const receive = Math.min(time, 10)
  const phaseTimings = timings ?? {
    blocked: 0,
    dns: 0,
    connect: 0,
    ssl: 0,
    send: 0,
    wait: time - receive,
    receive,
  }
  return {
    startedDateTime: new Date(new Date(startedAt).getTime() + offset).toISOString(),
    time,
    request: {
      method,
      url,
      httpVersion: 'HTTP/2',
      cookies: [],
      headers: [],
      queryString: [],
      headersSize: -1,
      bodySize: 0,
    },
    response: {
      status,
      statusText,
      httpVersion: 'HTTP/2',
      cookies: [],
      headers: [],
      content: { size: bodySize, mimeType, ...(text === undefined ? {} : { text }) },
      redirectURL: '',
      headersSize: -1,
      bodySize,
    },
    cache: {},
    timings: phaseTimings,
  }
}

function har(entries, pageTimings = { onContentLoad: 500, onLoad: 1000 }) {
  return {
    log: {
      version: '1.2',
      creator: { name: 'Fixture generator', version: '1.0' },
      pages: [
        {
          startedDateTime: startedAt,
          id: 'page_1',
          title: 'https://app.example.com/',
          pageTimings,
        },
      ],
      entries,
    },
  }
}

await mkdir(fixturesDirectory, { recursive: true })

const errors = har([
  entry({ url: 'https://app.example.com/', mimeType: 'text/html', bodySize: 1200 }),
  entry({ url: 'https://app.example.com/redirect', status: 302, statusText: 'Found', offset: 50 }),
  entry({ url: 'https://app.example.com/missing', status: 404, statusText: 'Not Found', offset: 100 }),
  entry({ url: 'https://api.example.com/crash', status: 503, statusText: 'Service Unavailable', offset: 150 }),
  entry({ url: 'https://api.example.com/blocked', status: 0, statusText: '', offset: 200, time: 1 }),
  entry({
    url: 'https://app.example.com/slow.css',
    mimeType: 'text/css',
    time: 2400,
    offset: 250,
    timings: { blocked: 20, dns: 30, connect: 50, ssl: 20, send: 10, wait: 2200, receive: 70 },
  }),
])

const thirdParty = har([
  entry({ url: 'https://app.example.com/', mimeType: 'text/html', bodySize: 1000 }),
  entry({ url: 'https://cdn.example.com/app.js', mimeType: 'application/javascript', bodySize: 500, offset: 20 }),
  entry({ url: 'https://analytics.vendor.test/collect', bodySize: 300, offset: 40 }),
  entry({ url: 'https://ads.partner.test/ad.js', mimeType: 'application/javascript', bodySize: 200, offset: 60 }),
  entry({ url: 'https://images.cdn.other.test/hero.webp', mimeType: 'image/webp', bodySize: 100, offset: 80 }),
])

const before = har([
  entry({ url: 'https://app.example.com/api/items?ts=1&page=1', time: 100 }),
  entry({ url: 'https://app.example.com/api/removed', time: 100 }),
  entry({ url: 'https://app.example.com/api/faster', time: 300 }),
  entry({ url: 'https://app.example.com/api/same', time: 100 }),
  entry({ url: 'https://app.example.com/api/duplicate', time: 100 }),
  entry({ url: 'https://app.example.com/api/duplicate', time: 110, offset: 10 }),
])

const after = har([
  entry({ url: 'https://app.example.com/api/items?ts=2&page=1', time: 250 }),
  entry({ url: 'https://app.example.com/api/added', time: 100 }),
  entry({ url: 'https://app.example.com/api/faster', time: 100 }),
  entry({ url: 'https://app.example.com/api/same', time: 100 }),
  entry({ url: 'https://app.example.com/api/duplicate', time: 100 }),
])

const oversizedBody = har([
  entry({
    url: 'https://app.example.com/large.json',
    bodySize: 1024 * 1024 + 64,
    text: `{"payload":"${'x'.repeat(1024 * 1024 + 32)}"}`,
  }),
])

const details = har([
  entry({
    url: 'https://app.example.com/api/checkout?coupon=SAVE10',
    method: 'POST',
    bodySize: 240,
    text: '{"ok":true,"order":"123"}',
  }),
])
details.log.entries[0].request.queryString = [{ name: 'coupon', value: 'SAVE10' }]
details.log.entries[0].request.postData = {
  mimeType: 'application/json',
  params: [],
  text: '{"items":[{"sku":"keyboard","quantity":1}]}',
}
details.log.entries[0].response.cookies = [{ name: 'session', value: 'redacted', httpOnly: true, secure: true }]

const large = har(
  Array.from({ length: 2000 }, (_, index) =>
    entry({
      url: `https://app.example.com/assets/chunk-${index}.js?cachebuster=${index}`,
      mimeType: 'application/javascript',
      bodySize: 10_000 + (index % 100),
      time: 20 + (index % 200),
      offset: index * 2,
    })
  ),
  { onContentLoad: 2500, onLoad: 4500 }
)

await Promise.all([
  writeFile(resolve(fixturesDirectory, 'errors.har'), JSON.stringify(errors)),
  writeFile(resolve(fixturesDirectory, 'third-party.har'), JSON.stringify(thirdParty)),
  writeFile(resolve(fixturesDirectory, 'compare-before.har'), JSON.stringify(before)),
  writeFile(resolve(fixturesDirectory, 'compare-after.har'), JSON.stringify(after)),
  writeFile(resolve(fixturesDirectory, 'oversized-body.har'), JSON.stringify(oversizedBody)),
  writeFile(resolve(fixturesDirectory, 'details.har'), JSON.stringify(details)),
  writeFile(resolve(fixturesDirectory, 'large-2000.har'), JSON.stringify(large)),
  writeFile(resolve(fixturesDirectory, 'malformed.har'), '{"log":'),
])
