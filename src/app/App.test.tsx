// @vitest-environment jsdom
import userEvent from '@testing-library/user-event'
import { examples } from '../examples'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from './App'

test('identifies the visualizer and labels simulated execution and addresses', () => {
  render(<App />)

  expect(screen.getByRole('banner').textContent).toContain("Let's Learn C++")
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('C++ Pointer Visualizer')

  const notice = screen.getByRole('main').textContent
  expect(notice).toMatch(/simulat/i)
  expect(notice).toMatch(/execution|running code/i)
  expect(notice).toMatch(/addresses/i)
})

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
const card = (name: string) => within(screen.getByRole('article', { name }))
const choose = (value: string) => fireEvent.change(screen.getByRole('combobox'), { target: { value } })
const advance = (count = 1) => {
  for (let i = 0; i < count; i++) fireEvent.click(button('Next'))
}

test('navigation synchronizes code, progress, explanation and memory at both boundaries', () => {
  render(<App />)
  const progress = screen.getByRole<HTMLProgressElement>('progressbar')
  expect(progress.value).toBe(0)
  expect(button('Previous').disabled).toBe(true)
  expect(button('Reset').disabled).toBe(true)
  expect(screen.queryByRole('listitem', { current: 'step' })).toBeNull()
  advance()
  expect(screen.getByRole('listitem', { current: 'step' }).textContent).toBe('int x = 10;')
  expect(card('x').getByText('10')).toBeTruthy()
  advance()
  expect(progress.value).toBe(progress.max)
  expect(button('Next').disabled).toBe(true)
  expect(card('x').getByText('15')).toBeTruthy()
  expect(screen.getByText(/Assignment replaces/)).toBeTruthy()
  fireEvent.click(button('Previous'))
  expect(progress.value).toBe(1)
  expect(card('x').getByText('10')).toBeTruthy()
  expect(screen.queryByText(/Assignment replaces/)).toBeNull()
  expect(button('Next').disabled).toBe(false)
})

test('indirect writes change the integer and preserve both pointer addresses', () => {
  render(<App />)
  choose('modifying-through-pointer')
  advance(3)
  expect(card('x').getByText('25')).toBeTruthy()
  expect(card('x').getByText('Changed')).toBeTruthy()
  expect(card('p').queryByText('Changed')).toBeNull()
  expect(card('p').getByRole('definition', { name: 'Own address' }).textContent).toBe('0x1008')
  expect(card('p').getByRole('definition', { name: 'Stored address' }).textContent).toBe('0x1000')
  fireEvent.click(button('Previous'))
  expect(card('p').getByText('Changed')).toBeTruthy()
  expect(card('x').getByText('10')).toBeTruthy()
})

test('switching lessons clears history and reset retains the selected lesson', () => {
  render(<App />)
  expect(screen.getAllByRole('option')).toHaveLength(6)
  choose('pointer-reassignment')
  advance(4)
  expect(card('p').getByText('y')).toBeTruthy()
  fireEvent.click(button('Previous'))
  expect(card('p').getByText('x')).toBeTruthy()
  choose('null-pointer')
  expect(screen.queryAllByRole('article')).toHaveLength(0)
  expect(button('Previous').disabled).toBe(true)
  advance()
  expect(card('p').getByText('nullptr')).toBeTruthy()
  advance(2)
  expect(card('p').getByText('x')).toBeTruthy()
  advance()
  expect(card('p').getByText('No object')).toBeTruthy()
  expect(screen.getByText(/undefined behavior/)).toBeTruthy()
  fireEvent.click(button('Reset'))
  expect(screen.getByRole<HTMLSelectElement>('combobox').value).toBe('null-pointer')
  expect(screen.queryAllByRole('article')).toHaveLength(0)
  expect(screen.getByRole<HTMLProgressElement>('progressbar').value).toBe(0)
  expect(screen.queryByRole('listitem', { current: 'step' })).toBeNull()
})

const activeLine = () => screen.getByRole('listitem', { current: 'step' }).textContent
const progressValue = () => screen.getByRole<HTMLProgressElement>('progressbar').value
const pointerField = (name: string) => card('p').getByRole('definition', { name }).textContent

for (const lesson of examples) {
  test('steps through ' + lesson.title + ' and announces each transition', () => {
    render(<App />)
    choose(lesson.id)
    const status = screen.getByRole('status')
    expect(status.getAttribute('aria-live')).toBe('polite')
    expect(status.getAttribute('aria-atomic')).toBe('true')
    expect(status.textContent).toContain(lesson.description)
    lesson.steps.forEach((step, index) => {
      advance()
      expect(activeLine()).toBe(lesson.codeLines[index]?.text)
      expect(progressValue()).toBe(index + 1)
      expect(status.textContent).toContain('Step ' + (index + 1) + ' of ' + lesson.steps.length)
      expect(status.textContent).toContain(step.explanation)
      const changed = screen.getAllByRole('article').filter(cell => within(cell).queryByText('Changed'))
      expect(changed).toHaveLength(1)
      expect(status.textContent).toContain('Changed: ' + changed[0]!.getAttribute('aria-label'))
    })
    expect(button('Next').disabled).toBe(true)
  })
}

test('rapid clicks stop at the last and first snapshots', () => {
  render(<App />)
  choose('dereferencing')
  advance(12)
  expect(progressValue()).toBe(4)
  expect(card('copy').getByText('10')).toBeTruthy()
  expect(card('x').getByText('20')).toBeTruthy()
  for (let i = 0; i < 12; i++) fireEvent.click(button('Previous'))
  expect(progressValue()).toBe(0)
  expect(screen.queryAllByRole('article')).toHaveLength(0)
  expect(button('Previous').disabled).toBe(true)
})

test('switching from five completed steps to two clears all previous state', () => {
  render(<App />)
  choose('pointer-reassignment')
  advance(5)
  choose('address-of')
  expect(screen.getByRole<HTMLProgressElement>('progressbar').max).toBe(2)
  expect(progressValue()).toBe(0)
  expect(screen.queryByRole('article')).toBeNull()
  expect(screen.queryByRole('listitem', { current: 'step' })).toBeNull()
  expect(screen.getByRole('status').textContent).not.toContain('Changed:')
  advance(2)
  expect(pointerField('Points to')).toBe('x')
})

test('previous restores the changed pointer, highlighted line and stored address', () => {
  render(<App />)
  choose('pointer-reassignment')
  advance(5)
  fireEvent.click(button('Previous'))
  expect(activeLine()).toBe('p = &y;')
  expect(card('p').getByText('Changed')).toBeTruthy()
  expect(card('y').queryByText('Changed')).toBeNull()
  expect(card('y').getByText('30')).toBeTruthy()
  expect(pointerField('Own address')).toBe('0x1010')
  expect(pointerField('Stored address')).toBe('0x1008')
  fireEvent.click(button('Previous'))
  expect(activeLine()).toBe('int* p = &x;')
  expect(pointerField('Stored address')).toBe('0x1000')
  expect(pointerField('Own address')).toBe('0x1010')
})

test('clearing a pointer retains its own address and announces the changed pointer', () => {
  render(<App />)
  choose('null-pointer')
  advance(3)
  expect(pointerField('Stored address')).toBe('0x1008')
  advance()
  expect(pointerField('Own address')).toBe('0x1000')
  expect(pointerField('Stored address')).toBe('nullptr')
  expect(screen.getByRole('status').textContent).toContain('Changed: p')
  fireEvent.click(button('Previous'))
  expect(pointerField('Stored address')).toBe('0x1008')
})

test('keyboard navigation moves focus to the available direction and supports mid-lesson reset', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('combobox'))
  await user.tab()
  expect(document.activeElement).toBe(button('Next'))
  await user.keyboard('{Enter} ')
  expect(document.activeElement).toBe(button('Previous'))
  await user.keyboard('{Enter}{Enter}')
  expect(document.activeElement).toBe(button('Next'))
  await user.keyboard(' ')
  expect(progressValue()).toBe(1)
  await user.tab({ shift: true })
  await user.tab({ shift: true })
  expect(document.activeElement).toBe(button('Reset'))
  await user.keyboard('{Enter}')
  expect(document.activeElement).toBe(button('Next'))
  expect(screen.getByRole('status').textContent).toContain('Step 0 of 2')
  expect(screen.queryByText('Changed')).toBeNull()
  expect(screen.queryByRole('listitem', { current: 'step' })).toBeNull()
  await user.keyboard('{Enter}{Enter}')
  await user.tab({ shift: true })
  await user.keyboard(' ')
  expect(progressValue()).toBe(0)
  expect(document.activeElement).toBe(button('Next'))
})
