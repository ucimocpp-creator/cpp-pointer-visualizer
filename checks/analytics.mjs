import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'

const site = 'https://ucimocpp-creator.github.io/cpp-pointer-visualizer/'
const collector = 'https://tamara-analytics.novelpilot256.chatgpt.site/collect'

// Run last in the disposable profile. Serve only built files, never forward requests.
export async function checkAnalytics(context) {
  const assets = await readdir('dist/assets')
  const files = new Set(['branding/mark.svg', ...assets.map(name => 'assets/' + name)])
  const events = []
  await context.route('**/*', route => {
    const request = route.request()
    const url = request.url()
    if (url === site) return route.fulfill({ path: 'dist/index.html' })
    const file = url.slice(site.length)
    if (url.startsWith(site) && files.has(file)) return route.fulfill({ path: 'dist/' + file })
    if (url === collector) {
      events.push([request.method(), request.postDataJSON()])
      return route.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' } })
    }
    return route.abort()
  })
  await context.addInitScript(() => {
    Object.defineProperty(globalThis.navigator, 'webdriver', { value: false })
  })
  const first = await context.newPage()
  const second = await context.newPage()
  for (const page of [first, second]) {
    page.setDefaultTimeout(5000)
    await page.goto(site)
    await page.locator('summary').click()
    assert.equal(await page.getByRole('checkbox').isChecked(), false)
  }

  await first.getByRole('checkbox').check()
  await second.locator('input:checked').waitFor()
  assert.equal(events.length, 0)
  await second.reload()
  await second.locator('summary').click()
  assert(await second.getByRole('checkbox').isChecked())
  await second.selectOption('select', 'pointer-reassignment')
  for (const name of ['Next', 'Next', 'Previous', 'Reset']) {
    await second.getByRole('button', { name }).click()
  }
  assert.deepEqual(events, [['POST', { site: 'cpp', event: 'view', source: 'direct', device: 'desktop' }]])
  // Both privacy signals independently override the stored opt-in.
  for (const [property, value] of [['doNotTrack', '1'], ['globalPrivacyControl', true]]) {
    const protectedTab = await context.newPage()
    await protectedTab.addInitScript(([key, signal]) => {
      Object.defineProperty(globalThis.navigator, key, { value: signal })
    }, [property, value])
    await protectedTab.goto(site)
    await protectedTab.locator('summary').click()
    assert(await protectedTab.getByRole('checkbox').isChecked())
    await protectedTab.getByText(/browser requests privacy/).waitFor()
    assert.equal(events.length, 1, property)
    await protectedTab.close()
  }

  await second.getByRole('checkbox').uncheck()
  await first.locator('input:not(:checked)').waitFor()
  await first.reload()
  await first.getByRole('combobox').waitFor()
  assert.equal(events.length, 1)
}
