import type { Har, Entry } from '../../types/har'

export const mockEntry: Entry = {
  startedDateTime: '2024-01-01T00:00:00.000Z',
  time: 100,
  request: {
    method: 'GET',
    url: 'https://example.com/api/test',
    httpVersion: 'HTTP/1.1',
    cookies: [],
    headers: [
      { name: 'Content-Type', value: 'application/json' },
    ],
    queryString: [],
    headersSize: 200,
    bodySize: 0,
  },
  response: {
    status: 200,
    statusText: 'OK',
    httpVersion: 'HTTP/1.1',
    cookies: [],
    headers: [
      { name: 'Content-Type', value: 'application/json' },
    ],
    content: {
      size: 1024,
      mimeType: 'application/json',
    },
    redirectURL: '',
    headersSize: 150,
    bodySize: 1024,
  },
  cache: {},
  timings: {
    blocked: 10,
    dns: 5,
    connect: 15,
    ssl: 10,
    send: 5,
    wait: 40,
    receive: 25,
  },
}

export const mockJsEntry: Entry = {
  ...mockEntry,
  request: {
    ...mockEntry.request,
    url: 'https://example.com/app.js',
  },
  response: {
    ...mockEntry.response,
    content: {
      size: 5000,
      mimeType: 'application/javascript',
    },
  },
}

export const mockCssEntry: Entry = {
  ...mockEntry,
  request: {
    ...mockEntry.request,
    url: 'https://example.com/style.css',
  },
  response: {
    ...mockEntry.response,
    content: {
      size: 3000,
      mimeType: 'text/css',
    },
  },
}

export const mockErrorEntry: Entry = {
  ...mockEntry,
  request: {
    ...mockEntry.request,
    url: 'https://example.com/error',
  },
  response: {
    ...mockEntry.response,
    status: 404,
    statusText: 'Not Found',
  },
}

export const mockHarData: Har = {
  log: {
    version: '1.2',
    creator: {
      name: 'Test Creator',
      version: '1.0',
    },
    pages: [
      {
        startedDateTime: '2024-01-01T00:00:00.000Z',
        id: 'page_1',
        title: 'Test Page',
        pageTimings: {
          onContentLoad: 500,
          onLoad: 1000,
        },
      },
    ],
    entries: [mockEntry, mockJsEntry, mockCssEntry, mockErrorEntry],
  },
}

export const mockHarDataNoPages: Har = {
  log: {
    version: '1.2',
    creator: {
      name: 'Test Creator',
      version: '1.0',
    },
    entries: [mockEntry, mockJsEntry],
  },
}
