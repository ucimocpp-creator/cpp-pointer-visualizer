import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { URL } from 'node:url'
import { targets } from './fixtures.mjs'

const prefix = '/cpp-pointer-visualizer/'

export async function checkPages(page) {
  const url = new URL(page.url())
  assert.equal(url.pathname, prefix)
  const paths = await page.evaluate(() => [
    globalThis.document.querySelector('script[type=module]').src,
    globalThis.document.querySelector('link[rel=stylesheet]').href,
    globalThis.document.querySelector('link[rel=icon]').href,
    globalThis.document.querySelector('header img').src,
  ])
  assert.equal(paths[2], paths[3])
  const files = ['index.html']
  const patterns = [/^assets\/index-[\w-]+\.js$/, /^assets\/index-[\w-]+\.css$/, /^branding\/mark\.svg$/]
  for (const [index, pattern] of patterns.entries()) {
    const asset = new URL(paths[index])
    assert.equal(asset.origin, url.origin)
    assert(asset.pathname.startsWith(prefix), asset.href)
    const file = asset.pathname.slice(prefix.length)
    assert.match(file, pattern)
    files.push(file)
    const response = await page.request.get(asset.href)
    assert.equal(response.status(), 200)
    assert.match(response.headers()['content-type'], [/javascript/, /text\/css/, /image\/svg\+xml/][index])
  }

  // Only publish the entry page and the three referenced assets.
  const actual = []
  for (const entry of await readdir('dist', { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue
    assert(entry.isFile(), 'Unexpected link or special file: ' + entry.name)
    actual.push(relative('dist', join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  }
  assert.deepEqual(actual.sort(), files.sort())

  for (const lesson of Object.keys(targets)) {
    await page.selectOption('select', lesson)
    await page.getByRole('button', { name: 'Next' }).click()
    assert.equal(await page.locator('progress').evaluate(el => el.value), 1)
    assert.equal((await page.reload()).status(), 200)
    assert.equal(page.url(), url.href)
    assert.equal(await page.locator('select').inputValue(), 'basic-variable')
    assert.equal(await page.locator('progress').evaluate(el => el.value), 0)
    assert(await page.locator('header img').evaluate(img => img.naturalWidth > 0))
  }
}
