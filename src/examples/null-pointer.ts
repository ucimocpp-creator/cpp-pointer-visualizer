import { defineExample } from './example'

export const nullPointer = defineExample({
  id: 'null-pointer',
  title: 'Null Pointers',
  description: 'Follow a pointer from a null value to a live object and back.',
  learningObjective: 'Recognize when p has no target and explain why reading or writing through it is unsafe.',
  difficulty: 'beginner',
}, [
  {
    lineId: 'start-null',
    operation: { kind: 'DECLARE_POINTER', id: 'p', name: 'p', targetId: null },
    explanation: 'The keyword nullptr initializes p to a null pointer value. The pointer has its own simulated address but points to no object.',
  },
  {
    lineId: 'create-x',
    operation: { kind: 'DECLARE_INT', id: 'x', name: 'x', value: 10 },
    explanation: 'Creating x gives us an integer with value 10. The pointer p is still null.',
  },
  {
    lineId: 'point-at-x',
    operation: { kind: 'ASSIGN_POINTER', id: 'p', targetId: 'x' },
    explanation: 'The pointer now stores the address of the live integer x. You can safely read its value through p.',
  },
  {
    lineId: 'clear-p',
    operation: { kind: 'SET_NULL_POINTER', id: 'p' },
    explanation: 'Assigning nullptr clears the target and leaves x at 10. Reading or writing through *p now would cause undefined behavior in C++. Stop here.',
  },
])
