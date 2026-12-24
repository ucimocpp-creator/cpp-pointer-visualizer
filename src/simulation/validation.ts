import type { Operation } from './types'

export class SimulationError extends Error {
  override name = 'SimulationError'
}

export function requireRecord(value: unknown, field: string) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new SimulationError('Expected ' + field + ' object')
  }
}

const fields = {
  DECLARE_INT: ['id', 'name', 'value'],
  DECLARE_POINTER: ['id', 'name', 'targetId'],
  ASSIGN_INT: ['id', 'value'],
  ASSIGN_POINTER: ['id', 'targetId'],
  WRITE_THROUGH_POINTER: ['pointerId', 'value'],
  READ_THROUGH_POINTER: ['pointerId', 'id', 'name'],
  SET_NULL_POINTER: ['id'],
} satisfies Record<Operation['kind'], string[]>

export function validateOperation(op: Operation) {
  requireRecord(op, 'operation')
  if (!Object.hasOwn(op, 'kind')) throw new SimulationError('Missing operation kind')
  requireText(op.kind, 'operation kind')
  if (!Object.hasOwn(fields, op.kind)) {
    throw new SimulationError('Unsupported operation: ' + op.kind)
  }
  const required = fields[op.kind]
  for (const key of required) {
    if (!Object.hasOwn(op, key)) throw new SimulationError(op.kind + ' missing ' + key)
    const value: unknown = Reflect.get(op, key)
    if (key === 'value') {
      if (typeof value !== 'number') throw new SimulationError(op.kind + ' requires numeric value')
    } else if (!(key === 'targetId' && op.kind === 'DECLARE_POINTER' && value === null)) {
      requireText(value, key === 'id' ? 'object ID' : key === 'name' ? 'object name' : op.kind + ' ' + key)
    }
  }
  for (const key of Object.keys(op)) {
    if (key !== 'kind' && !required.includes(key)) {
      throw new SimulationError(op.kind + ' unexpected field ' + key)
    }
  }
}

export function requireText(value: unknown, field: string) {
  if (typeof value !== 'string' || !value.trim()) throw new SimulationError('Expected nonempty ' + field)
}

export function intValue(value: number): number {
  if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
    throw new RangeError('Simulation value must be a signed 32-bit integer')
  }
  return value === 0 ? 0 : value
}
