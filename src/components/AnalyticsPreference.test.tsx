// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AnalyticsPreference } from './AnalyticsPreference'
import { readOptIn, saveOptIn } from '../analytics/views'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

test('keyboard users can persist and reverse the opt-in across visits', async () => {
  const user = userEvent.setup()
  const first = render(<AnalyticsPreference />)
  await user.click(screen.getByText('Analytics and privacy'))
  expect(screen.getByRole('link', { name: /privacy notice/i }).getAttribute('href'))
    .toBe('https://tamara-analytics.novelpilot256.chatgpt.site/privacy')
  const control = screen.getByRole('checkbox', { name: /allow analytics/i })
  expect(readOptIn()).toBe(false)
  control.focus()
  await user.keyboard(' ')
  expect(readOptIn()).toBe(true)
  first.unmount()
  render(<AnalyticsPreference />)
  await user.click(screen.getByText('Analytics and privacy'))
  const saved = screen.getByRole<HTMLInputElement>('checkbox', { name: /allow analytics/i })
  expect(saved.checked).toBe(true)
  await user.click(saved)
  expect(readOptIn()).toBe(false)
})

test('failed storage writes never show a successful opt-in', async () => {
  const user = userEvent.setup()
  render(<AnalyticsPreference />)
  await user.click(screen.getByText('Analytics and privacy'))
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
  const control = screen.getByRole<HTMLInputElement>('checkbox')
  await user.click(control)
  expect(control.checked).toBe(false)
  expect(screen.getByRole('alert').textContent).toMatch(/could not save/i)
})

test('clearing storage in another tab resets consent and rerenders cannot restore it', async () => {
  const user = userEvent.setup()
  saveOptIn(true)
  const view = render(<AnalyticsPreference />)
  await user.click(screen.getByText('Analytics and privacy'))
  const control = screen.getByRole<HTMLInputElement>('checkbox')
  expect(control.checked).toBe(true)

  localStorage.clear()
  fireEvent(window, new StorageEvent('storage', { key: null, storageArea: localStorage }))
  expect(control.checked).toBe(false)
  view.rerender(<AnalyticsPreference />)
  expect(control.checked).toBe(false)
  expect(readOptIn()).toBe(false)
})
