import { defineExample } from './example'

export const modifyingThroughPointer = defineExample({
  id: 'modifying-through-pointer',
  title: 'Modifying Through a Pointer',
  description: 'Use a pointer to change an existing integer.',
  learningObjective: 'Explain why assigning to *p changes x while p keeps the same address stored in it.',
  difficulty: 'beginner',
}, [
  {
    lineId: 'create-x',
    operation: { kind: 'DECLARE_INT', id: 'x', name: 'x', value: 10 },
    explanation: 'The integer x starts at 10. Watch its value during the next two steps.',
  },
  {
    lineId: 'point-at-x',
    operation: { kind: 'DECLARE_POINTER', id: 'p', name: 'p', targetId: 'x' },
    explanation: 'The pointer p stores the address of x. Creating p leaves x at 10.',
  },
  {
    lineId: 'write-x',
    operation: { kind: 'WRITE_THROUGH_POINTER', pointerId: 'p', value: 25 },
    explanation: 'On the left of the assignment, *p selects x as the destination. The assignment writes 25 into x. The pointer still points to x.',
  },
])
