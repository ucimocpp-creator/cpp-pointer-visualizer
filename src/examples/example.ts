import type { Operation, SimulationStep } from '../simulation/engine'

type Metadata = Readonly<{
  id: string
  title: string
  description: string
  learningObjective: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
}>

export type Example = Metadata & Readonly<{
  codeLines: readonly Readonly<{ id: string; text: string }>[]
  steps: readonly SimulationStep[]
}>

type Instruction = Readonly<{ lineId: string; operation: Operation; explanation: string }>

const keywords = new Set(`
  alignas alignof and and_eq asm auto bitand bitor bool break case catch char char16_t
  char32_t class compl const constexpr const_cast continue decltype default delete do
  double dynamic_cast else enum explicit export extern false float for friend goto if
  inline int long mutable namespace new noexcept not not_eq nullptr operator or or_eq
  private protected public register reinterpret_cast return short signed sizeof static
  static_assert static_cast struct switch template this thread_local throw true try
  typedef typeid typename union unsigned using virtual void volatile wchar_t while xor xor_eq
`.trim().split(/\s+/))

function checkIdentifier(name: string) {
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name) || name.includes('__') || keywords.has(name)) {
    throw new Error('Invalid or reserved C++17 identifier: ' + name)
  }
}

// One statement per step. Object IDs double as C++ variable names in these lessons.
function statement(op: Operation): string {
  switch (op.kind) {
    case 'DECLARE_INT': return `int ${op.name} = ${op.value};`
    case 'DECLARE_POINTER':
      return `int* ${op.name} = ${op.targetId === null ? 'nullptr' : '&' + op.targetId};`
    case 'ASSIGN_INT': return `${op.id} = ${op.value};`
    case 'ASSIGN_POINTER': return `${op.id} = &${op.targetId};`
    case 'READ_THROUGH_POINTER': return `int ${op.name} = *${op.pointerId};`
    case 'WRITE_THROUGH_POINTER': return `*${op.pointerId} = ${op.value};`
    case 'SET_NULL_POINTER': return `${op.id} = nullptr;`
  }
}

export function defineExample<const Id extends string>(
  metadata: Metadata & { id: Id }, instructions: readonly Instruction[],
): Example & { readonly id: Id } {
  for (const field of ['id', 'title', 'description', 'learningObjective', 'difficulty'] as const) {
    if (!metadata[field]?.trim()) throw new Error('Blank example field: ' + field)
  }
  if (!instructions.length) throw new Error('Empty lesson: ' + metadata.id)
  const lines = new Set<string>()
  const steps = instructions.map(({ lineId, operation, explanation }) => {
    if (!lineId.trim() || !explanation.trim()) throw new Error('Blank line ID or explanation in ' + metadata.id)
    if (lines.has(lineId)) throw new Error('Duplicate line ID in ' + metadata.id + ': ' + lineId)
    lines.add(lineId)
    if ('id' in operation) checkIdentifier(operation.id)
    if ('pointerId' in operation) checkIdentifier(operation.pointerId)
    if ('targetId' in operation && operation.targetId !== null) checkIdentifier(operation.targetId)
    if ('name' in operation && operation.name !== operation.id) {
      throw new Error(`Variable name must match its ID on ${lineId}`)
    }
    return { id: metadata.id + '/' + lineId, lineId, operation, explanation }
  })
  const codeLines = steps.map(({ lineId, operation }) => ({ id: lineId, text: statement(operation) }))
  return { ...metadata, steps, codeLines }
}
