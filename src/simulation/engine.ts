import { evaluate } from './operations'
import type { ExecutionSnapshot, MemoryCell, SimulationStep } from './types'
import { requireRecord, requireText, SimulationError } from './validation'

export { SimulationError } from './validation'
export { resolveTarget } from './memory'
export type * from './types'

export function generateHistory(
  steps: readonly SimulationStep[],
  introduction = 'Ready to begin simulated execution.',
): readonly ExecutionSnapshot[] {
  if (!Array.isArray(steps)) throw new SimulationError('Expected an array of steps')
  requireText(introduction, 'introduction')
  const memory: MemoryCell[] = []
  const seen = new Set<string>()
  const history: ExecutionSnapshot[] = []

  function capture(activeLineId: string | null, explanation: string, changedCellIds: string[]) {
    history.push(Object.freeze({
      stepIndex: history.length,
      activeLineId,
      explanation,
      memory: Object.freeze([...memory]),
      changedCellIds: Object.freeze(changedCellIds),
    }))
  }

  capture(null, introduction, [])
  for (const step of steps) {
    requireRecord(step, 'step')
    requireText(step.id, 'step ID')
    requireText(step.lineId, 'line ID')
    requireText(step.explanation, 'explanation')
    if (seen.has(step.id)) throw new SimulationError('Duplicate step: ' + step.id)
    seen.add(step.id)

    const cell = Object.freeze(evaluate(memory, step.operation))
    const index = memory.findIndex(item => item.id === cell.id)
    // No-op writes must return the original frozen cell.
    const changed = memory[index] !== cell
    memory[index < 0 ? memory.length : index] = cell
    capture(step.lineId, step.explanation, changed ? [cell.id] : [])
  }
  return Object.freeze(history)
}
