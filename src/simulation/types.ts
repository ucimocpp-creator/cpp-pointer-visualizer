type Declaration = { id: string; name: string }

export type Operation = Readonly<
  | ({ kind: 'DECLARE_INT'; value: number } & Declaration)
  | ({ kind: 'DECLARE_POINTER'; targetId: string | null } & Declaration)
  | { kind: 'ASSIGN_INT'; id: string; value: number }
  | { kind: 'ASSIGN_POINTER'; id: string; targetId: string }
  | { kind: 'WRITE_THROUGH_POINTER'; pointerId: string; value: number }
  | ({ kind: 'READ_THROUGH_POINTER'; pointerId: string } & Declaration)
  | { kind: 'SET_NULL_POINTER'; id: string }
>

type ObjectInfo = Readonly<Declaration & { address: string }>
export type IntegerCell = ObjectInfo & Readonly<{ type: 'int'; value: number }>
export type PointerCell = ObjectInfo & Readonly<{ type: 'int*'; targetId: string | null }>
export type MemoryCell = IntegerCell | PointerCell
export type Memory = readonly MemoryCell[]

export type SimulationStep = Readonly<{
  id: string
  lineId: string
  explanation: string
  operation: Operation
}>

export type ExecutionSnapshot = Readonly<{
  stepIndex: number
  activeLineId: string | null
  explanation: string
  memory: Memory
  changedCellIds: readonly string[]
}>
