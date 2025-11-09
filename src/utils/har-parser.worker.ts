self.onmessage = async (e: MessageEvent) => {
  const file: File = e.data

  try {
    const text = await file.text()
    const data = JSON.parse(text)

    if (!data.log || !data.log.entries) {
      throw new Error('Invalid HAR file: missing log.entries')
    }

    self.postMessage({ success: true, data, filename: file.name })
  } catch (error) {
    self.postMessage({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to parse HAR file',
    })
  }
}

export {}
