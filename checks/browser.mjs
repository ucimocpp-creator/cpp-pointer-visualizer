/* global document, scrollTo, innerWidth, innerHeight, devicePixelRatio, requestAnimationFrame, getComputedStyle */
import console from 'node:console'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { env } from 'node:process'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { sizes, spacing, targets } from './fixtures.mjs'
import { layoutError, visibleFocus } from './layout.mjs'
import { checkPages } from './pages.mjs'
import { checkAnalytics } from './analytics.mjs'

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
let scans = 0
async function audit(page, label) {
  const results = await page.evaluate(async values => {
    const { violations, incomplete } = await globalThis.axe.run({ runOnly: { type: 'tag', values } })
    const summarize = rules => rules.map(({ id, nodes }) => ({
      id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    }))
    return { violations: summarize(violations), incomplete: summarize(incomplete) }
  }, tags)
  scans++
  if (results.incomplete.length) console.warn('MANUAL REVIEW', label, JSON.stringify(results.incomplete))
  assert.deepEqual(results.violations, [], label + ' axe violations')
}

async function check(page, lesson, step, mode) {
  // Let ResizeObserver and the subsequent React layout update finish.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  const error = await page.evaluate(layoutError, { step, target: targets[lesson][step] })
  assert.equal(error, null, `${mode} ${lesson} step ${step}: ${error}`)
}

async function lessons(page, mode, runAxe = false) {
  const next = page.getByRole('button', { name: 'Next' })
  let count = 0
  for (const [lesson, states] of Object.entries(targets)) {
    await page.selectOption('select', lesson)
    assert.equal(await page.locator('progress').evaluate(el => el.max), states.length - 1, lesson + ' step count')
    for (const step of states.keys()) {
      if (step) await next.press('Enter')
      await check(page, lesson, step, mode)
      if (runAxe) await audit(page, lesson + ' step ' + step)
      if (lesson === 'pointer-reassignment' && step === 4) {
        const size = page.viewportSize()
        const width = await page.evaluate(() => (innerWidth > 1000 ? 375 : 1440) * devicePixelRatio)
        await page.setViewportSize({ width, height: size.height })
        await check(page, lesson, step, mode + ' resized')
        await page.setViewportSize(size)
        await check(page, lesson, step, mode + ' restored')
      }
      count++
    }
    assert(await next.isDisabled())
    await page.getByRole('button', { name: 'Previous' }).press('Enter')
    await check(page, lesson, states.length - 2, mode)
    await page.getByRole('button', { name: 'Reset' }).press('Enter')
    await check(page, lesson, 0, mode)
  }
  console.log(mode, count, 'forward states passed')
}

async function keyboard(page) {
  await page.selectOption('select', 'basic-variable')
  for (const key of ['Enter', 'Space']) {
    await page.locator('select').focus()
    await page.keyboard.press('Tab')
    for (const [step, name] of [[1, 'Next'], [2, 'Previous'], [1, 'Previous'], [0, 'Next']]) {
      for (let i = 0; i < 4; i++) await page.keyboard.down(key)
      await page.keyboard.up(key)
      await check(page, 'basic-variable', step, key)
      assert(await page.getByRole('button', { name }).evaluate(visibleFocus), key + ' focus ' + name)
    }
  }
}

async function scrollCheck(page, sticky) {
  await page.selectOption('select', 'pointer-reassignment')
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Next' }).press('Enter')
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
  const group = page.getByRole('group', { name: 'Execution controls' })
  assert.equal(await group.evaluate(el => getComputedStyle(el.parentElement).position), sticky ? 'sticky' : 'static')
  if (sticky) {
    assert(await page.getByRole('button', { name: 'Previous' }).evaluate(visibleFocus))
    assert(await page.getByRole('status').evaluate(el => {
      const r = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.left + 20, r.top + 20))
    }), 'toolbar obscures explanation')
  }
  // Tab backwards through Reset to the selector after scrolling.
  for (const role of ['button', 'combobox']) {
    await page.keyboard.press('Shift+Tab')
    assert(await page.getByRole(role).and(page.locator(':focus')).evaluate(visibleFocus), 'obscured ' + role)
  }
}

async function run(url, zoom) {
  const profile = await mkdtemp(join(tmpdir(), 'pointer-check-'))
  try {
    // Native Chromium page zoom levels are logarithmic, with a factor of 1.2.
    await mkdir(join(profile, 'Default'))
    await writeFile(join(profile, 'Default', 'Preferences'), JSON.stringify({
      partition: { default_zoom_level: { x: Math.log(zoom) / Math.log(1.2) } },
    }))
    const context = await chromium.launchPersistentContext(profile, {
      executablePath: env.CHROMIUM_PATH, channel: 'chromium', serviceWorkers: 'block', viewport: { width: 1280, height: 960 },
    })
    try {
      const [page] = context.pages()
      page.setDefaultTimeout(5000)
      await page.goto(url)
      console.log('Chromium', context.browser()?.version(), 'zoom', zoom)
      await page.getByRole('combobox').waitFor()
      if (zoom === 1) await checkPages(page)
      const ids = await page.locator('select option').evaluateAll(options => options.map(option => option.value))
      assert.deepEqual(ids, Object.keys(targets), 'Browser fixtures must cover every lesson in order')
      assert.deepEqual(await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]), [1280 / zoom, 960 / zoom, zoom])
      if (zoom === 1) {
        await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height })
          await lessons(page, `${width}x${height}`, width === 320)
          await keyboard(page)
          await scrollCheck(page, height > 416)
        }
        await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
        await lessons(page, 'forced colors')
        await page.setViewportSize({ width: 320, height: 568 })
        await lessons(page, 'forced colors mobile')
        await page.emulateMedia({ forcedColors: 'none' })
      } else {
        await lessons(page, zoom + 'x native')
        await keyboard(page)
        await scrollCheck(page, zoom === 2)
      }
      await page.addStyleTag({ content: spacing })
      await lessons(page, zoom + 'x text spacing')
      if (zoom === 1) await checkAnalytics(context)
    } finally {
      await context.close()
    }
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  for (const zoom of [1, 2, 4]) await run(server.resolvedUrls.local[0], zoom)
  console.log(scans, 'axe scans passed')
} finally {
  await server.close()
}
