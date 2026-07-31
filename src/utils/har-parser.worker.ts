let nextRequestId = 0

self.onmessage = async (e: MessageEvent) => {
  const file: File = e.data
  const requestId = ++nextRequestId
  let text: string
  let data: unknown

  try {
    text = await file.text()
  } catch (error) {
    self.postMessage({
      success: false,
      error:
        error instanceof Error
          ? `Failed to parse HAR file: ${error.message}`
          : 'Failed to parse HAR file',
      filename: file.name,
      requestId,
    })
    return
  }

  try {
    data = JSON.parse(text)
  } catch (error) {
    self.postMessage({
      success: false,
      error: error instanceof Error ? `Invalid JSON: ${error.message}` : 'Invalid JSON',
      filename: file.name,
      requestId,
    })
    return
  }

  if (
    typeof data !== 'object' ||
    data === null ||
    !('log' in data) ||
    typeof data.log !== 'object' ||
    data.log === null ||
    !('entries' in data.log) ||
    !Array.isArray(data.log.entries)
  ) {
    self.postMessage({
      success: false,
      error: 'Invalid HAR file: missing log.entries',
      filename: file.name,
      requestId,
    })
    return
  }

  data.log.entries.forEach((entry, index) => {
    if (typeof entry === 'object' && entry !== null) {
      entry._id = String(index)
    }
  })

  self.postMessage({ success: true, data, filename: file.name, requestId })
}

export {}
