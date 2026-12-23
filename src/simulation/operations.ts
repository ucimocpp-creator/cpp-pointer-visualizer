import { dereference, integer, pointer } from './memory'
import type { IntegerCell, Memory, MemoryCell, Operation, PointerCell } from './types'
import { intValue, SimulationError, validateOperation } from './validation'

function declare(memory: Memory, id: string, name: string) {
  if (memory.some(cell => cell.id === id || cell.name === name)) {
    throw new SimulationError('Duplicate object ID or name: ' + id)
  }
  return { id, name, address: '0x' + (0x1000 + 8 * memory.length).toString(16) }
}

function write(cell: IntegerCell, value: number): IntegerCell {
  const next = intValue(value)
  return cell.value === next ? cell : { ...cell, value: next }
}

function redirect(cell: PointerCell, targetId: string | null): PointerCell {
  return cell.targetId === targetId ? cell : { ...cell, targetId }
}

// Each instruction declares or updates exactly one object.
export function evaluate(memory: Memory, op: Operation): MemoryCell {
  validateOperation(op)
  switch (op.kind) {
    case 'DECLARE_INT':
      return { ...declare(memory, op.id, op.name), type: 'int', value: intValue(op.value) }
    case 'DECLARE_POINTER':
      return {
        ...declare(memory, op.id, op.name), type: 'int*',
        targetId: op.targetId === null ? null : integer(memory, op.targetId).id,
      }
    case 'ASSIGN_INT':
      return write(integer(memory, op.id), op.value)
    case 'ASSIGN_POINTER':
      return redirect(pointer(memory, op.id), integer(memory, op.targetId).id)
    case 'WRITE_THROUGH_POINTER':
      return write(dereference(memory, op.pointerId), op.value)
    case 'READ_THROUGH_POINTER':
      return {
        ...declare(memory, op.id, op.name), type: 'int',
        value: dereference(memory, op.pointerId).value,
      }
    case 'SET_NULL_POINTER':
      return redirect(pointer(memory, op.id), null)
    default:
      op satisfies never
      throw new SimulationError('Unsupported operation')
  }
}
