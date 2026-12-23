import { defineExample } from './example'

export const dereferencing = defineExample({
  id: 'dereferencing',
  title: 'Dereferencing a Pointer',
  description: 'Read an integer through a pointer and keep a copy.',
  learningObjective: 'Predict what happens to a copied integer when the original changes.',
  difficulty: 'beginner',
}, [
  {
    lineId: 'create-x',
    operation: { kind: 'DECLARE_INT', id: 'x', name: 'x', value: 10 },
    explanation: 'Start with an integer x whose value is 10.',
  },
  {
    lineId: 'point-at-x',
    operation: { kind: 'DECLARE_POINTER', id: 'p', name: 'p', targetId: 'x' },
    explanation: 'The expression &x gives the address of x. Storing it in p lets you reach x through p.',
  },
  {
    lineId: 'copy-value',
    operation: { kind: 'READ_THROUGH_POINTER', pointerId: 'p', id: 'copy', name: 'copy' },
    explanation: 'Dereferencing p with *p gives access to x. This declaration reads 10 from x and initializes a separate integer named copy.',
  },
  {
    lineId: 'update-x',
    operation: { kind: 'ASSIGN_INT', id: 'x', value: 20 },
    explanation: 'Now x holds 20, so reading *p would give 20. The separate integer copy still holds 10.',
  },
])
