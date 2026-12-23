import { expect, test } from 'vitest'
import { defineExample, type Example } from './example'
import { defineRegistry, examples } from './index'
import { dereferencing } from './dereferencing'
import { pointerReassignment } from './pointer-reassignment'
import { nullPointer } from './null-pointer'

const metadata = {
  id: 'sample', title: 'Sample', description: 'An integer.',
  learningObjective: 'Declare an integer.', difficulty: 'beginner',
} as const

function declaration(name: string, id = name) {
  return {
    lineId: 'create', explanation: 'Create an integer.',
    operation: { kind: 'DECLARE_INT' as const, name, id, value: 1 },
  }
}

test.each(['class', 'nullptr', 'and_eq', 'xor', 'char16_t', 'static_assert', 'int',
  '_Library', '_local', 'a__b', '', '2x', 'a b', 'a-b', 'x;', 'café', 'x\n'])(
  'rejects unsupported identifier %j', name => {
    expect(() => defineExample(metadata, [declaration(name)])).toThrow(/identifier/)
  },
)

test.each(['Count_2', 'override', 'final', 'Class'])('accepts C++17 local name %s', name => {
  expect(defineExample(metadata, [declaration(name)]).codeLines[0]?.text).toBe(`int ${name} = 1;`)
})

test('checks identifiers used in pointer expressions', () => {
  expect(() => defineExample(metadata, [{
    ...declaration('p'), operation: { kind: 'DECLARE_POINTER', name: 'p', id: 'p', targetId: 'while' },
  }])).toThrow(/identifier: while/)
  expect(() => defineExample(metadata, [{
    ...declaration('x'), operation: { kind: 'WRITE_THROUGH_POINTER', pointerId: 'p;', value: 2 },
  }])).toThrow(/identifier: p;/)
})

test('rejects duplicate example IDs across distinct lessons', () => {
  expect(() => defineRegistry([examples[0], { ...examples[1], id: examples[0].id }]))
    .toThrow(/Duplicate example ID: basic-variable/)
})

test('rejects repeated line IDs within a lesson', () => {
  expect(() => defineExample(metadata, [declaration('x'), declaration('y')]))
    .toThrow(/Duplicate line ID in sample: create/)
})

test('rejects names that disagree with object IDs', () => {
  expect(() => defineExample(metadata, [declaration('x', 'y')])).toThrow(/name must match/)
})

test('rejects empty lessons', () => {
  expect(() => defineExample(metadata, [])).toThrow(/Empty lesson/)
})

test.each(Object.keys(metadata))('rejects blank %s', key => {
  expect(() => defineExample({ ...metadata, [key]: '  ' }, [declaration('x')])).toThrow('Blank example field: ' + key)
})

test.each(['lineId', 'explanation'])('rejects blank step %s', key => {
  expect(() => defineExample(metadata, [{ ...declaration('x'), [key]: ' ' }])).toThrow(/Blank/)
})

function explanation(example: Example, lineId: string) {
  const step = example.steps.find(step => step.lineId === lineId)
  if (!step) throw new Error('Missing lesson line: ' + lineId)
  return step.explanation
}

test('dereferencing reads x into an independent copy', () => {
  const read = explanation(dereferencing, 'copy-value')
  expect(read).toMatch(/dereferenc|\*p/i)
  expect(read).toMatch(/\bx\b/i)
  expect(read).toMatch(/separate|independent/i)
  const after = explanation(dereferencing, 'update-x')
  expect(after).toMatch(/\bx\b.*20/i)
  expect(after).toMatch(/copy.*10/i)
})

test('reassignment changes the stored address before a write changes y alone', () => {
  const redirect = explanation(pointerReassignment, 'point-at-y')
  expect(redirect).toMatch(/&y|address of y/i)
  expect(redirect).toMatch(/keep|unchanged|stay/i)
  const write = explanation(pointerReassignment, 'write-y')
  expect(write).toMatch(/\by\b.*25/i)
  expect(write).toMatch(/\bx\b.*10/i)
})

function warnsAboutNullAccess(text: string) {
  return /nullptr|null pointer/i.test(text) && /dereferenc|\*p/i.test(text)
    && /undefined behavio[u]?r/i.test(text)
}

test('nullptr has no target and the final step warns about undefined behavior', () => {
  expect(explanation(nullPointer, 'start-null')).toMatch(/no object|nothing|no target/i)
  expect(warnsAboutNullAccess(explanation(nullPointer, 'clear-p'))).toBe(true)
})

test.each([
  'Assign nullptr to p. Avoid reading *p.',
  'Dereferencing a valid pointer is safe.',
  'Assigning nullptr itself causes undefined behavior.',
])('detects an incomplete null-access warning: %s', replacement => {
  const lesson = {
    ...nullPointer,
    steps: nullPointer.steps.map(step =>
      step.lineId === 'clear-p' ? { ...step, explanation: replacement } : step),
  }
  expect(warnsAboutNullAccess(explanation(lesson, 'clear-p'))).toBe(false)
})
