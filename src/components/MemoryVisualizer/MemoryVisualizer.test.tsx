// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../../app/App'
import { generateHistory, type Operation } from '../../simulation/engine'
import { MemoryVisualizer } from './MemoryVisualizer'

const disconnect = vi.fn()
const observe = vi.fn()
let resize: () => void
let height: number
beforeEach(() => {
  height = 100
  disconnect.mockClear()
  observe.mockClear()
  vi.stubGlobal('ResizeObserver', class {
    constructor(notify: () => void) { resize = notify }
    observe() { observe(); resize() }
    disconnect = disconnect
  })
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const cells = Array.from(document.querySelectorAll('article'))
    return this.matches('article')
      ? new DOMRect(0, cells.indexOf(this) * (height + 20), 200, height)
      : new DOMRect(0, 0, 260, 600)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const arrow = (source = 'p') => document.querySelector(`svg[data-source="${source}"]`)
const startY = (id = 'p') => Number(arrow(id)?.querySelector('circle')?.getAttribute('cy'))
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const choose = (value: string) => fireEvent.change(screen.getByRole('combobox'), { target: { value } })

test('arrows follow snapshot navigation and disappear on reset and lesson change', () => {
  render(<App />)
  choose('pointer-reassignment')
  click('Next')
  click('Next')
  expect(arrow()).toBeNull()
  click('Next')
  expect(arrow()?.getAttribute('data-target')).toBe('x')
  expect(startY()).toBeCloseTo(290)
  click('Next')
  expect(arrow()?.getAttribute('data-target')).toBe('y')
  expect(startY()).toBeCloseTo(290)
  click('Previous')
  expect(arrow()?.getAttribute('data-target')).toBe('x')
  click('Reset')
  expect(arrow()).toBeNull()
  choose('address-of')
  click('Next')
  click('Next')
  expect(arrow()).toBeTruthy()
  choose('null-pointer')
  expect(arrow()).toBeNull()
  click('Next')
  expect(arrow()).toBeNull()
  click('Next')
  click('Next')
  expect(arrow()?.getAttribute('data-target')).toBe('x')
  click('Next')
  expect(arrow()).toBeNull()
  expect(screen.getByText('nullptr')).toBeTruthy()
  click('Previous')
  expect(arrow()?.getAttribute('data-target')).toBe('x')
})

test('aliases have independent decorative arrows, target ports and accessible descriptions', () => {
  const operations: Operation[] = [
    { kind: 'DECLARE_INT', id: 'x', name: 'count', value: 5 },
    { kind: 'DECLARE_POINTER', id: 'p', name: 'first', targetId: 'x' },
    { kind: 'DECLARE_POINTER', id: 'q', name: 'second', targetId: 'x' },
    { kind: 'SET_NULL_POINTER', id: 'p' },
  ]
  const history = generateHistory(operations.map((operation, i) => ({
    id: String(i), lineId: String(i), explanation: operation.kind, operation,
  })))
  const { rerender } = render(<MemoryVisualizer snapshot={history[3]!} />)
  for (const [id, name] of [['p', 'first'], ['q', 'second']] as const) {
    expect(arrow(id)?.getAttribute('aria-hidden')).toBe('true')
    expect(arrow(id)?.getAttribute('data-target')).toBe('x')
    const card = within(screen.getByRole('article', { name }))
    expect(card.getByRole('definition', { name: 'Points to' }).textContent).toBe('count')
  }
  expect(startY('p')).toBeCloseTo(170)
  expect(startY('q')).toBeCloseTo(290)
  rerender(<MemoryVisualizer snapshot={history[4]!} />)
  expect(arrow('p')).toBeNull()
  expect(arrow('q')?.getAttribute('data-target')).toBe('x')
})

const fixture = generateHistory([
  { id: '1', lineId: '1', explanation: 'Declare x.',
    operation: { kind: 'DECLARE_INT', id: 'x', name: 'long_integer_name_'.repeat(5), value: 5 } },
  { id: '2', lineId: '2', explanation: 'Point to x.',
    operation: { kind: 'DECLARE_POINTER', id: 'p', name: 'pointer', targetId: 'x' } },
])[2]!

test('resize updates geometry without reconnecting on unrelated renders', () => {
  const { rerender, unmount } = render(<MemoryVisualizer snapshot={fixture} />)
  expect(startY()).toBeCloseTo(170)
  expect(observe).toHaveBeenCalledTimes(3)
  rerender(<MemoryVisualizer snapshot={{ ...fixture }} />)
  height = 143.5
  act(() => resize())
  expect(startY()).toBeCloseTo(235.25)
  expect(observe).toHaveBeenCalledTimes(3)
  expect(disconnect).not.toHaveBeenCalled()
  unmount()
  expect(disconnect).toHaveBeenCalledTimes(1)
})

test('each instance retains its own marker and path reference during resizing', () => {
  const { container } = render(<><MemoryVisualizer snapshot={fixture} /><MemoryVisualizer snapshot={fixture} /></>)
  const markers = () => Array.from(container.querySelectorAll('marker'), m => m.id)
  const ids = markers()
  expect(new Set(ids).size).toBe(2)
  act(() => resize())
  expect(markers()).toEqual(ids)
  container.querySelectorAll('path').forEach((path, i) => {
    expect(path.getAttribute('marker-end')).toBe('url(#' + ids[i] + ')')
  })
})

test('without ResizeObserver long target names and stored addresses remain accessible', () => {
  vi.stubGlobal('ResizeObserver', undefined)
  render(<MemoryVisualizer snapshot={fixture} />)
  const pointer = within(screen.getByRole('article', { name: 'pointer' }))
  expect(pointer.getByRole('definition', { name: 'Points to' }).textContent).toBe(fixture.memory[0]!.name)
  expect(pointer.getByRole('definition', { name: 'Stored address' }).textContent).toBe('0x1000')
  expect(arrow()).toBeNull()
})
