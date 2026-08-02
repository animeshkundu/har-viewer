import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { expect, test } from './playwright'

const fixture = (name: string) => resolve('public/fixtures', name)
const screenshotDirectory = resolve('screenshots/acceptance')

async function screenshot(
  page: { screenshot: (options: { path: string; fullPage: boolean }) => Promise<unknown> },
  name: string
) {
  await mkdir(screenshotDirectory, { recursive: true })
  await page.screenshot({ path: resolve(screenshotDirectory, `${name}.png`), fullPage: true })
}

async function loadFixture(page: Page, filename: string) {
  await page.goto('/')
  await page.locator('input[type="file"]').setInputFiles(fixture(filename))
  await expect(page.getByRole('grid', { name: 'Requests' })).toBeVisible()
}

test('renders a usable landing page and shared waterfall timeline', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Debug HAR files instantly.*Nothing uploaded/i })).toBeVisible()
  await expect(page.getByText('100% client-side')).toBeVisible()
  await screenshot(page, 'landing')

  await loadFixture(page, 'errors.har')
  await expect(page.getByRole('grid', { name: 'Requests' }).getByText('DOMContentLoaded')).toBeVisible()
  await expect(page.getByRole('grid', { name: 'Requests' }).getByText('Load', { exact: true })).toBeVisible()
  await expect(page.getByTestId('waterfall-segment-wait').first()).toHaveCSS('width', /.+/)
  await expect(page.getByTestId('waterfall-marker').first()).toBeVisible()
  await screenshot(page, 'waterfall-slow-failed')
})

test('captures loading, parse-error, and every request detail tab', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker
    window.Worker = class DelayedWorker extends NativeWorker {
      postMessage(...args: Parameters<Worker['postMessage']>) {
        window.setTimeout(() => super.postMessage(...args), 500)
      }
    }
  })
  await page.goto('/')
  await page.locator('input[type="file"]').setInputFiles(fixture('large-2000.har'))
  await expect(page.getByText(/Parsing large-2000.har/)).toBeVisible()
  await screenshot(page, 'loading-large-file')
  await expect(page.getByRole('grid', { name: 'Requests' })).toBeVisible()

  await page.goto('/')
  await page.locator('input[type="file"]').setInputFiles(fixture('malformed.har'))
  await expect(page.getByText(/Couldn't parse malformed.har/)).toBeVisible()
  await screenshot(page, 'parse-error')

  await loadFixture(page, 'details.har')
  await page.getByRole('row', { name: /checkout/ }).click()
  for (const [name, screenshotName] of [
    ['Headers', 'detail-headers'],
    ['Query String', 'detail-query'],
    ['Post Data', 'detail-payload'],
    ['Response', 'detail-response'],
    ['Timings', 'detail-timings'],
    ['Cookies', 'detail-cookies'],
    ['Raw JSON', 'detail-raw-json'],
  ]) {
    await page.getByRole('tab', { name }).click()
    await screenshot(page, screenshotName)
  }
})

test('filters failures and attributes third-party weight through the UI', async ({ page }) => {
  await loadFixture(page, 'errors.har')
  await page.getByRole('button', { name: '4xx', exact: true }).click()
  await expect(page.getByText('1 request', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Failed', exact: true }).click()
  await expect(page.getByText('1 request', { exact: true })).toBeVisible()
  await page.getByPlaceholder('Filter by URL...').fill('does-not-exist')
  await expect(page.getByText('No requests match the current filters.')).toBeVisible()
  await screenshot(page, 'filtered-zero-results')

  await loadFixture(page, 'third-party.har')
  await expect(page.getByText('Third-party weight')).toBeVisible()
  await expect(page.getByText('600.0 B (29%)')).toBeVisible()
  await page.getByRole('button', { name: /Third-party weight/ }).click()
  await expect(page.getByRole('cell', { name: 'vendor.test 3P' })).toBeVisible()
  await screenshot(page, 'third-party-weight')
})

test('labels response truncation and produces honest comparison categories', async ({ page }) => {
  await loadFixture(page, 'oversized-body.har')
  await page.getByRole('row', { name: /large\.json/ }).click()
  await page.getByRole('tab', { name: 'Response' }).click()
  await expect(page.getByText(/Truncated — showing first 1 MB/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Download full body' })).toBeVisible()
  await screenshot(page, 'oversized-response')

  await loadFixture(page, 'compare-after.har')
  await page.getByRole('button', { name: 'Compare' }).click()
  const compare = page.getByRole('region', { name: 'Experimental HAR comparison' })
  await compare.locator('input[type="file"]').setInputFiles(fixture('compare-before.har'))
  await expect(compare.getByText('Before: compare-before.har')).toBeVisible()
  for (const label of ['Added', 'Removed', 'Slower', 'Faster', 'Unchanged']) {
    await expect(compare.getByText(label).locator('..').getByText('1', { exact: true })).toBeVisible()
  }
  await expect(compare.getByText('Unmatched').locator('..').getByText('3', { exact: true })).toBeVisible()
  await screenshot(page, 'experimental-compare')
})

test('keeps a 2,000-request HAR interactive within the declared budgets', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    performance.clearMarks('har-load-start')
    performance.clearMarks('har-load-interactive')
  })
  await page.locator('input[type="file"]').setInputFiles(fixture('large-2000.har'))
  await expect(page.getByText('2000 requests', { exact: true })).toBeVisible()
  await expect.poll(() =>
    page.evaluate(() => performance.getEntriesByName('har-load-interactive').length)
  ).toBeGreaterThan(0)
  const parseDuration = await page.evaluate(() => {
    const starts = performance.getEntriesByName('har-load-start')
    const ends = performance.getEntriesByName('har-load-interactive')
    const start = starts[starts.length - 1]?.startTime
    const end = ends[ends.length - 1]?.startTime
    if (start === undefined || end === undefined) throw new Error('Missing HAR load performance marks')
    return end - start
  })
  expect(parseDuration).toBeLessThan(3000)

  const input = page.getByPlaceholder('Filter by URL...')
  const latencies: number[] = []
  for (let index = 0; index < 20; index += 1) {
    await page.evaluate(() => {
      performance.clearMarks('har-filter-keystroke')
      performance.clearMarks('har-filter-interactive')
    })
    await input.fill(`chunk-${index}.js`)
    await expect(page.getByText('1 request', { exact: true })).toBeVisible()
    await expect(page.getByRole('row', { name: new RegExp(`chunk-${index}\\.js`) })).toBeVisible()
    await expect.poll(() =>
      page.evaluate(() => performance.getEntriesByName('har-filter-interactive').length)
    ).toBeGreaterThan(0)
    latencies.push(await page.evaluate(() => {
      const starts = performance.getEntriesByName('har-filter-keystroke')
      const ends = performance.getEntriesByName('har-filter-interactive')
      const start = starts[starts.length - 1]?.startTime
      const end = ends[ends.length - 1]?.startTime
      if (start === undefined || end === undefined) throw new Error('Missing HAR filter performance marks')
      return end - start
    }))
  }
  const p95 = [...latencies].sort((left, right) => left - right)[Math.ceil(latencies.length * 0.95) - 1]
  expect(p95).toBeLessThan(100)
  console.log(`HAR performance: parse=${parseDuration.toFixed(1)}ms filter-p95=${p95.toFixed(1)}ms`)
  await screenshot(page, 'large-2000')
  test.info().annotations.push({
    type: 'performance',
    description: `parse=${parseDuration.toFixed(1)}ms filter-p95=${p95.toFixed(1)}ms`,
  })
})
