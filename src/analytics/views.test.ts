import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { deviceOf, recordView, sourceOf } from './views'

test.each([
  ['', 'direct'],
  ['https://l.instagram.com/private?q=123', 'instagram'],
  ['https://www.linkedin.com/feed', 'linkedin'],
  ['https://lnkd.in/test', 'linkedin'],
  ['https://m.facebook.com/', 'facebook'],
  ['https://vm.tiktok.com/', 'tiktok'],
  ['https://news.google.co.jp/', 'google'],
  ['https://google.com.br/', 'google'],
  ['https://www.google.ba/', 'google'],
  ['https://www.google.hr/', 'google'],
  ['https://google.co.nz.example.com/', 'other'],
  ['https://www.google.rs/search?q=secret', 'google'],
  ['https://chatgpt.com/share', 'chatgpt'],
  ['https://chat.openai.com/', 'chatgpt'],
  ['https://notinstagram.com/', 'other'],
  ['https://google.com.example.org/', 'other'],
  ['https://example.org/?url=facebook.com', 'other'],
  ['invalid', 'other'],
])('classifies %s as %s', (url, source) => {
  expect(sourceOf(url)).toBe(source)
})

test.each([
  ['iPhone Mobile', 5, 'mobile'],
  ['Android Mobile', 5, 'mobile'],
  ['Android 12', 5, 'tablet'],
  ['iPad Mobile', 5, 'tablet'],
  ['Macintosh', 5, 'tablet'],
  ['Macintosh', 0, 'desktop'],
  ['X11; Linux x86_64', 0, 'desktop'],
  ['', 0, 'unknown'],
] as const)('classifies %s with %i touch points', (agent, touches, expected) => {
  expect(deviceOf(agent, touches)).toBe(expected)
})

const send = vi.fn<typeof fetch>()
beforeEach(() => {
  vi.stubGlobal('fetch', send)
  vi.stubGlobal('window', {})
  vi.stubGlobal('location', new URL('https://ucimocpp-creator.github.io/cpp-pointer-visualizer/?private=123'))
  vi.stubGlobal('navigator', { userAgent: 'iPhone Mobile', maxTouchPoints: 5 })
  vi.stubGlobal('document', { referrer: 'https://l.instagram.com/private?user=secret' })
  vi.stubGlobal('localStorage', { getItem: () => 'yes' })
})

afterEach(() => {
  vi.unstubAllGlobals()
  send.mockReset()
})

test('sends only the four approved fields without credentials or referrer', async () => {
  await recordView(true)
  expect(send).toHaveBeenCalledTimes(1)
  expect(send).toHaveBeenCalledWith('https://tamara-analytics.novelpilot256.chatgpt.site/collect', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
    body: JSON.stringify({ site: 'cpp', event: 'view', source: 'instagram', device: 'mobile' }),
  })
})

test.each([
  ['navigator', { doNotTrack: '1' }],
  ['navigator', { globalPrivacyControl: true }],
  ['navigator', { webdriver: true }],
  ['window', { doNotTrack: 'yes' }],
  ['navigator', { msDoNotTrack: '1' }],
  ['location', new URL('http://localhost:4173/cpp-pointer-visualizer/')],
  ['location', new URL('https://ucimocpp-creator.github.io/another-project/')],
  ['localStorage', { getItem: (): null => null }],
  ['localStorage', { getItem: (): string => 'no' }],
  ['localStorage', { getItem: (): string => '1' }],
  ['localStorage', { getItem: (): never => { throw new Error('denied') } }],
] as const)('suppresses requests for %s %j', async (key, value) => {
  vi.stubGlobal(key, value)
  await recordView(true)
  expect(send).not.toHaveBeenCalled()
})

test('development and test builds never collect', async () => {
  await recordView(false)
  expect(send).not.toHaveBeenCalled()
})

test('network rejection is silent and never retried', async () => {
  send.mockRejectedValueOnce(new Error('offline'))
  await expect(recordView(true)).resolves.toBeUndefined()
  expect(send).toHaveBeenCalledTimes(1)
})

test('concurrent initialization counts once per document and a reload can count again', async () => {
  await Promise.all([recordView(true), recordView(true)])
  expect(send).toHaveBeenCalledTimes(1)
  vi.stubGlobal('document', { referrer: '' })
  await recordView(true)
  expect(send).toHaveBeenCalledTimes(2)
})

test('consent given after initialization does not retroactively count a load', async () => {
  vi.stubGlobal('localStorage', { getItem: () => null })
  await recordView(true)
  vi.stubGlobal('localStorage', { getItem: () => 'yes' })
  await recordView(true)
  expect(send).not.toHaveBeenCalled()
})

test.each([400, 429, 503])('HTTP %i is silent and cannot trigger a duplicate', async status => {
  send.mockResolvedValueOnce(new Response(null, { status }))
  await expect(recordView(true)).resolves.toBeUndefined()
  await recordView(true)
  expect(send).toHaveBeenCalledTimes(1)
})
