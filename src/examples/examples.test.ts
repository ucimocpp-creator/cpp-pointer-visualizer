import { expect, test } from 'vitest'
import { generateHistory, resolveTarget, type Operation } from '../simulation/engine'
import { examples, type ExampleId } from './index'

// Integer values are numbers. Pointer values are target IDs or null.
type ExpectedStep = [
  code: string, kind: Operation['kind'], changed: string,
  memory: Record<string, number | string | null>,
]
const createX: ExpectedStep = ['int x = 10;', 'DECLARE_INT', 'x', { x: 10 }]
const pointAtX: ExpectedStep = ['int* p = &x;', 'DECLARE_POINTER', 'p', { x: 10, p: 'x' }]

const expected: Record<ExampleId, ExpectedStep[]> = {
  'basic-variable': [
    createX,
    ['x = 15;', 'ASSIGN_INT', 'x', { x: 15 }],
  ],
  'address-of': [createX, pointAtX],
  dereferencing: [
    createX, pointAtX,
    ['int copy = *p;', 'READ_THROUGH_POINTER', 'copy', { x: 10, p: 'x', copy: 10 }],
    ['x = 20;', 'ASSIGN_INT', 'x', { x: 20, p: 'x', copy: 10 }],
  ],
  'modifying-through-pointer': [
    createX, pointAtX,
    ['*p = 25;', 'WRITE_THROUGH_POINTER', 'x', { x: 25, p: 'x' }],
  ],
  'pointer-reassignment': [
    createX,
    ['int y = 30;', 'DECLARE_INT', 'y', { x: 10, y: 30 }],
    ['int* p = &x;', 'DECLARE_POINTER', 'p', { x: 10, y: 30, p: 'x' }],
    ['p = &y;', 'ASSIGN_POINTER', 'p', { x: 10, y: 30, p: 'y' }],
    ['*p = 25;', 'WRITE_THROUGH_POINTER', 'y', { x: 10, y: 25, p: 'y' }],
  ],
  'null-pointer': [
    ['int* p = nullptr;', 'DECLARE_POINTER', 'p', { p: null }],
    ['int x = 10;', 'DECLARE_INT', 'x', { p: null, x: 10 }],
    ['p = &x;', 'ASSIGN_POINTER', 'p', { p: 'x', x: 10 }],
    ['p = nullptr;', 'SET_NULL_POINTER', 'p', { p: null, x: 10 }],
  ],
}

test('registry contains six distinct lessons with complete metadata', () => {
  expect(examples.map(example => example.id)).toEqual(Object.keys(expected))
  expect(examples).toHaveLength(6)
  for (const { id, title, description, learningObjective, difficulty } of examples) {
    for (const field of [id, title, description, learningObjective, difficulty]) {
      expect(field.trim()).not.toBe('')
    }
  }
})

for (const example of examples) {
  test(example.title + ' matches each statement to its execution and memory', () => {
    const { codeLines, steps, description } = example
    const rows = expected[example.id]
    const history = generateHistory(steps, description)
    expect(history).toHaveLength(rows.length + 1)
    expect(history[0]).toEqual({
      stepIndex: 0, memory: [], activeLineId: null, explanation: description, changedCellIds: [],
    })
    expect(codeLines).toHaveLength(rows.length)
    expect(new Set(codeLines.map(line => line.id)).size).toBe(rows.length)

    rows.forEach(([code, kind, changed, state], index) => {
      const step = steps[index]!
      const snapshot = history[index + 1]!
      expect(codeLines[index]).toEqual({ id: step.lineId, text: code })
      expect(step.operation.kind).toBe(kind)
      expect(snapshot).toMatchObject({
        stepIndex: index + 1, activeLineId: step.lineId,
        explanation: step.explanation, changedCellIds: [changed],
      })
      const entries = Object.entries(state)
      expect(snapshot.memory).toHaveLength(entries.length)
      entries.forEach(([name, value], slot) => {
        const address = ['0x1000', '0x1008', '0x1010'][slot]
        const cell = snapshot.memory[slot]
        expect(cell).toMatchObject({ id: name, name, address })
        if (typeof value === 'number') {
          expect(cell).toMatchObject({ type: 'int', value })
        } else {
          expect(cell).toMatchObject({ type: 'int*', targetId: value })
          const target = resolveTarget(snapshot.memory, name)
          expect(target).toBe(value === null ? null : snapshot.memory.find(item => item.id === value))
        }
      })
    })
  })
}
