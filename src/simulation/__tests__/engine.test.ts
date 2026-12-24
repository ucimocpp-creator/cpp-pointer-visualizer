import { expect, test } from 'vitest'
import { generateHistory, resolveTarget, SimulationError, type Operation } from '../engine'

const x = { kind: 'DECLARE_INT', id: 'x', name: 'count', value: 10 } as const
const p = { kind: 'DECLARE_POINTER', id: 'p', name: 'ptr', targetId: 'x' } as const
const read = { kind: 'READ_THROUGH_POINTER', pointerId: 'p', id: 'y', name: 'copy' } as const
const write = { kind: 'WRITE_THROUGH_POINTER', pointerId: 'p', value: 25 } as const
const clear = { kind: 'SET_NULL_POINTER', id: 'p' } as const

function step(operation: Operation, index: number) {
  return { id: String(index), lineId: 'line' + index, explanation: operation.kind, operation }
}

function run(...ops: Operation[]) {
  return generateHistory(ops.map(step))
}

test('step zero precedes the first line, including for empty input', () => {
  expect(run()).toEqual([{
    stepIndex: 0, activeLineId: null, explanation: expect.any(String), memory: [], changedCellIds: [],
  }])
  expect(run(x)[1]).toMatchObject({
    stepIndex: 1, activeLineId: 'line0', explanation: x.kind, changedCellIds: ['x'],
  })
})

test('aliases observe indirect and direct writes while copies retain the original value', () => {
  const ops: Operation[] = [
    x, p, { ...p, id: 'q', name: 'alias' }, read, write,
    { kind: 'ASSIGN_INT', id: 'x', value: 42 },
  ]
  const history = run(...ops)
  expect(history).toStrictEqual(run(...ops))
  expect(history).toHaveLength(7)
  expect(history[4]?.memory.map(cell => cell.address)).toEqual(['0x1000', '0x1008', '0x1010', '0x1018'])
  for (const [index, value] of [[4, 10], [5, 25], [6, 42]] as const) {
    const memory = history[index]!.memory
    expect(resolveTarget(memory, 'p')).toBe(memory[0])
    expect(resolveTarget(memory, 'q')).toMatchObject({ address: '0x1000', value })
    expect(memory[3]).toMatchObject({ id: 'y', value: 10 })
  }
  expect(history[5]?.changedCellIds).toEqual(['x'])
})

test('retargeting, clearing and restoring a pointer preserve its own address and both objects', () => {
  const history = run(x, p, read, { kind: 'ASSIGN_POINTER', id: 'p', targetId: 'y' },
    write, clear, clear, { kind: 'ASSIGN_POINTER', id: 'p', targetId: 'x' })
  expect(history[4]?.changedCellIds).toEqual(['p'])
  expect(history[7]?.changedCellIds).toEqual([])
  expect(history.slice(2).map(s => resolveTarget(s.memory, 'p')?.id ?? null))
    .toEqual(['x', 'x', 'y', 'y', null, null, 'x'])
  expect(history[8]?.memory).toMatchObject([
    { id: 'x', value: 10 }, { address: '0x1008', targetId: 'x' }, { id: 'y', value: 25 },
  ])
})

test('the entire history is frozen and independent of caller data', () => {
  const input = { ...x, value: 12 }
  const history = run(input, p, write)
  input.value = 19
  const snapshot = history[2]!
  for (const item of [history, snapshot, snapshot.memory, snapshot.changedCellIds, ...snapshot.memory]) {
    expect(Object.isFrozen(item)).toBe(true)
  }
  expect(() => Object.assign(snapshot.memory[0]!, { value: 99 })).toThrow(TypeError)
  expect(snapshot.memory[0]).toMatchObject({ value: 12 })
})

test.each([-2147483648, 0, 2147483647])('accepts %s and ignores unchanged writes', value => {
  const history = run({ ...x, value }, p, { ...write, value })
  expect(history[3]?.memory[0]).toMatchObject({ value })
  expect(history[3]?.changedCellIds).toEqual([])
})

test.each([-2147483649, 2147483648, 1.5, NaN, Infinity, -Infinity])('rejects %s on every integer input', value => {
  expect(() => run({ ...x, value })).toThrow(RangeError)
  expect(() => run(x, { kind: 'ASSIGN_INT', id: 'x', value })).toThrow(RangeError)
  expect(() => run(x, p, { ...write, value })).toThrow(RangeError)
})

test.each([read, write])('rejects $kind on null pointers', operation => {
  expect(() => run({ ...p, targetId: null }, operation)).toThrow(/nullptr/)
  expect(() => run(x, p, clear, operation)).toThrow(/nullptr/)
})

const invalid: [Operation, RegExp][] = [
  [{ ...x, name: 'other' }, /Duplicate/],
  [{ ...x, id: 'other' }, /Duplicate/],
  [{ ...read, id: 'p' }, /Duplicate/],
  [{ ...p, name: 'q', id: 'q', targetId: 'p' }, /Expected integer/],
  [{ kind: 'ASSIGN_INT', id: 'p', value: 0 }, /Expected integer/],
  [{ kind: 'ASSIGN_POINTER', id: 'x', targetId: 'x' }, /Expected pointer/],
  [{ kind: 'ASSIGN_POINTER', id: 'p', targetId: 'p' }, /Expected integer/],
  [{ kind: 'ASSIGN_POINTER', id: 'p', targetId: 'missing' }, /Unknown object/],
  [{ ...clear, id: 'x' }, /Expected pointer/],
  [{ ...write, pointerId: 'x' }, /Expected pointer/],
  [{ ...read, pointerId: 'missing' }, /Unknown object/],
  [{ ...x, id: '' }, /object ID/],
  [{ ...x, name: ' ' }, /object name/],
  [{ kind: 'UNKNOWN' } as unknown as Operation, /Unsupported/],
]
test.each(invalid)('rejects invalid instruction %j', (operation, error) => {
  expect(() => run(x, p, operation)).toThrow(error)
})

test('rejects forward references and invalid step metadata', () => {
  expect(() => run(p, x)).toThrow(/Unknown object/)
  expect(() => generateHistory([step(x, 0), step(p, 0)])).toThrow(/Duplicate step/)
  for (const field of ['lineId', 'id', 'explanation']) {
    expect(() => generateHistory([{ ...step(x, 0), [field]: '' }])).toThrow(/nonempty/)
  }
})

test('redirecting p leaves q on the original object and shares unchanged cells', () => {
  const q = { ...p, id: 'q', name: 'alias' }
  const history = run(x, p, q, read, { kind: 'ASSIGN_POINTER', id: 'p', targetId: 'y' }, write)
  const before = history[4]!.memory
  const after = history[5]!.memory
  const final = history[6]!.memory
  expect(after).not.toBe(before)
  expect(after[1]).not.toBe(before[1])
  for (const index of [0, 2, 3]) expect(after[index]).toBe(before[index])
  expect(resolveTarget(before, 'p')).toBe(before[0])
  expect(resolveTarget(final, 'q')).toBe(before[0])
  expect(resolveTarget(final, 'p')).toMatchObject({ id: 'y', value: 25 })
  expect(final[3]).not.toBe(after[3])
  expect(final[1]).toBe(after[1])
  expect(after[3]).toMatchObject({ value: 10 })
})

test('same-target and same-value assignments retain identity and still advance', () => {
  const history = run(x, p, { kind: 'ASSIGN_POINTER', id: 'p', targetId: 'x' },
    { kind: 'ASSIGN_INT', id: 'x', value: 10 }, { ...write, value: 10 })
  expect(history).toHaveLength(6)
  for (const snapshot of history.slice(3)) {
    expect(snapshot.changedCellIds).toEqual([])
    expect(snapshot.memory[0]).toBe(history[2]!.memory[0])
    expect(snapshot.memory[1]).toBe(history[2]!.memory[1])
  }
})

test('resolveTarget distinguishes invalid references from nullptr', () => {
  const memory = run(x, p)[2]!.memory
  expect(() => resolveTarget(memory, 'missing')).toThrow(/Unknown object/)
  expect(() => resolveTarget(memory, 'x')).toThrow(/Expected pointer/)
  expect(() => resolveTarget(memory.slice(1), 'p')).toThrow(/Unknown object: x/)
  expect(resolveTarget(run(x, p, clear)[3]!.memory, 'p')).toBeNull()
})

test.each(['', '  \t\n'])('rejects blank introduction %j', intro => {
  expect(() => generateHistory([], intro)).toThrow(/introduction/)
})

const malformed: [unknown, RegExp][] = [
  [undefined, /operation object/], [null, /operation object/],
  [[], /operation object/], ['write', /operation object/],
  [{}, /operation kind/], [{ kind: 42 }, /operation kind/],
  [{ __proto__: { kind: 'DECLARE_INT' }, id: 'x', name: 'x', value: 10 }, /operation kind/],
  [{ kind: 'toString' }, /Unsupported operation/],
  [{ ...x, value: '10' }, /numeric value/],
  [{ ...p, targetId: {} }, /targetId/],
  [{ ...write, pointerId: null }, /pointerId/],
  [{ ...clear, value: 0 }, /unexpected field value/],
  [{ kind: 'ASSIGN_POINTER', id: 'p', targetId: null }, /targetId/],
]
test.each(malformed)('reports malformed payload %j', (op, message) => {
  const execute = () => generateHistory([{ ...step(x, 0), operation: op as Operation }])
  expect(execute).toThrow(SimulationError)
  expect(execute).toThrow(message)
})

test('rejects absent operations, invalid steps and non-array histories', () => {
  const metadata = { id: '1', lineId: '1', explanation: 'Example' }
  // @ts-expect-error Missing operation from external input
  expect(() => generateHistory([metadata])).toThrow(/operation object/)
  // @ts-expect-error Invalid step from external input
  expect(() => generateHistory([null])).toThrow(/step object/)
  // @ts-expect-error Invalid collection from external input
  expect(() => generateHistory(null)).toThrow(/array of steps/)
})

const samples: Operation[] = [x, p, read, write, clear,
  { kind: 'ASSIGN_INT', id: 'x', value: 5 },
  { kind: 'ASSIGN_POINTER', id: 'p', targetId: 'x' },
]
for (const sample of samples) {
  test(sample.kind + ' identifies each missing payload field', () => {
    for (const key of Object.keys(sample).filter(key => key !== 'kind')) {
      const incomplete = { ...sample }
      Reflect.deleteProperty(incomplete, key)
      expect(() => run(incomplete)).toThrow(sample.kind + ' missing ' + key)
    }
  })
}

test('inherited payload fields cannot supply a required value or pointer target', () => {
  const declaration = Object.setPrototypeOf({ ...x }, { value: 42 })
  Reflect.deleteProperty(declaration, 'value')
  expect(() => run(declaration)).toThrow('DECLARE_INT missing value')

  const alias = Object.setPrototypeOf({ ...p }, { targetId: null })
  Reflect.deleteProperty(alias, 'targetId')
  expect(() => run(x, alias)).toThrow('DECLARE_POINTER missing targetId')
})

test('null-prototype operations use the same required fields as ordinary objects', () => {
  const declaration = Object.setPrototypeOf({ ...x }, null)
  expect(run(declaration)).toEqual(run(x))
  Reflect.deleteProperty(declaration, 'name')
  expect(() => run(declaration)).toThrow('DECLARE_INT missing name')
})

test('an enumerable hasOwnProperty shadow is rejected as an unexpected field', () => {
  const shadow = { ...x, hasOwnProperty: () => false }
  expect(() => run(shadow)).toThrow(SimulationError)
  expect(() => run(shadow)).toThrow('DECLARE_INT unexpected field hasOwnProperty')
})

test('inherited hasOwnProperty cannot override own field checks', () => {
  const declaration = Object.setPrototypeOf({ ...x }, { hasOwnProperty: () => false })
  expect(run(declaration)).toEqual(run(x))
})
