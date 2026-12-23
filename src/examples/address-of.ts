import { defineExample } from './example'

export const addressOf = defineExample({
  id: 'address-of',
  title: 'Creating a Pointer',
  description: 'Compare the two addresses associated with a pointer.',
  learningObjective: 'Identify the address stored in p and the address of p itself.',
  difficulty: 'beginner',
}, [
  {
    lineId: 'create-x',
    operation: { kind: 'DECLARE_INT', id: 'x', name: 'x', value: 10 },
    explanation: 'The integer x holds 10. Find its simulated address before you create the pointer.',
  },
  {
    lineId: 'point-at-x',
    operation: { kind: 'DECLARE_POINTER', id: 'p', name: 'p', targetId: 'x' },
    explanation: 'The type int* means pointer to int. The address-of operator & gives the address of x. The pointer p stores that address and has its own address too.',
  },
])
