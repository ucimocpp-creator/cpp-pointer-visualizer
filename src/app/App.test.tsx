// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from './App'

test('identifies the upcoming visualizer and explains what will be simulated', () => {
  render(<App />)

  expect(screen.getByRole('banner').textContent).toContain("Let's Learn C++")
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('C++ Pointer Visualizer')

  const notice = screen.getByRole('main').textContent
  expect(notice).toMatch(/simulat/i)
  expect(notice).toMatch(/execution|running code/i)
  expect(notice).toMatch(/addresses/i)
})
