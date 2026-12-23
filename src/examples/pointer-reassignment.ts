import { defineExample } from './example'

export const pointerReassignment = defineExample({
  id: 'pointer-reassignment',
  title: 'Reassigning a Pointer',
  description: 'Redirect the same pointer from one integer to another.',
  learningObjective: 'Predict which integer a write through p will change after reassignment.',
  difficulty: 'beginner',
}, [
  {
    lineId: 'create-x',
    operation: { kind: 'DECLARE_INT', id: 'x', name: 'x', value: 10 },
    explanation: 'Create the first integer x with value 10.',
  },
  {
    lineId: 'create-y',
    operation: { kind: 'DECLARE_INT', id: 'y', name: 'y', value: 30 },
    explanation: 'The second integer y holds 30 at a different simulated address.',
  },
  {
    lineId: 'point-at-x',
    operation: { kind: 'DECLARE_POINTER', id: 'p', name: 'p', targetId: 'x' },
    explanation: 'The pointer p initially points to x. Reading *p would give 10.',
  },
  {
    lineId: 'point-at-y',
    operation: { kind: 'ASSIGN_POINTER', id: 'p', targetId: 'y' },
    explanation: 'Assigning &y to p replaces the address stored in p. Both integers keep their values.',
  },
  {
    lineId: 'write-y',
    operation: { kind: 'WRITE_THROUGH_POINTER', pointerId: 'p', value: 25 },
    explanation: 'Now *p refers to y. The assignment changes y from 30 to 25 while x stays at 10.',
  },
])
