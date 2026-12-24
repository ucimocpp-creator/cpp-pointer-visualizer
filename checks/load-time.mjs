import console from 'node:console'
import { env, version } from 'node:process'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  const browser = await chromium.launch({ executablePath: env.CHROMIUM_PATH, channel: 'chromium', headless: true })
  try {
    console.log('Node', version, 'Chromium', browser.version())
    const samples = []
    for (let i = 0; i < 5; i++) {
      // browser.newPage creates a fresh browser context on each iteration.
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
      await page.goto(server.resolvedUrls.local[0], { waitUntil: 'load' })
      await page.getByRole('combobox').waitFor()
      const ms = await page.evaluate(() => globalThis.performance.getEntriesByType('navigation')[0].loadEventEnd)
      if (!(ms > 0)) throw new Error('Missing navigation load timing')
      samples.push(ms)
      await page.close()
    }
    console.log('Load times (ms)', samples.map(ms => ms.toFixed(1)))
    console.log('Median (ms)', samples.sort((a, b) => a - b)[2].toFixed(1))
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
