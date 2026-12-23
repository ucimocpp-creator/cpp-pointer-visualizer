import { requireText, SimulationError } from './validation'
import type { IntegerCell, Memory, PointerCell } from './types'

function lookup(memory: Memory, id: string) {
  requireText(id, 'object ID')
  const cell = memory.find(item => item.id === id)
  if (!cell) throw new SimulationError('Unknown object: ' + id)
  return cell
}

export function integer(memory: Memory, id: string): IntegerCell {
  const cell = lookup(memory, id)
  if (cell.type !== 'int') throw new SimulationError('Expected integer: ' + id)
  return cell
}

export function pointer(memory: Memory, id: string): PointerCell {
  const cell = lookup(memory, id)
  if (cell.type !== 'int*') throw new SimulationError('Expected pointer: ' + id)
  return cell
}

export function resolveTarget(memory: Memory, pointerId: string): IntegerCell | null {
  const { targetId } = pointer(memory, pointerId)
  return targetId === null ? null : integer(memory, targetId)
}

export function dereference(memory: Memory, pointerId: string): IntegerCell {
  const target = resolveTarget(memory, pointerId)
  if (!target) throw new SimulationError('Cannot dereference nullptr: ' + pointerId)
  return target
}
