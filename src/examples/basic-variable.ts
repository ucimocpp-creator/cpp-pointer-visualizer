import { defineExample } from './example'

export const basicVariable = defineExample({
  id: 'basic-variable',
  title: 'Variables and Memory',
  description: 'Watch one integer change during simulated execution.',
  learningObjective: 'Distinguish the value of a variable from its simulated memory address.',
  difficulty: 'beginner',
}, [
  {
    lineId: 'create-x',
    operation: { kind: 'DECLARE_INT', id: 'x', name: 'x', value: 10 },
    explanation: 'The declaration creates an integer named x and initializes it to 10. Its simulated address tells you where it lives.',
  },
  {
    lineId: 'update-x',
    operation: { kind: 'ASSIGN_INT', id: 'x', value: 15 },
    explanation: 'Assignment replaces 10 with 15 in the same variable. The address of x stays the same.',
  },
])
