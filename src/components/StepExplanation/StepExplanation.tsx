import type { ExecutionSnapshot } from '../../simulation/engine'

export function StepExplanation({ snapshot, total }: { snapshot: ExecutionSnapshot; total: number }) {
  const changed = snapshot.memory
    .filter(cell => snapshot.changedCellIds.includes(cell.id))
    .map(cell => cell.name)

  return (
    <section role="status" aria-live="polite" aria-atomic="true">
      <h2>{snapshot.stepIndex ? 'Step explanation' : 'Before you start'}</h2>
      <span className="visually-hidden">
        Step {snapshot.stepIndex} of {total}. {changed.length > 0 && 'Changed: ' + changed.join(', ') + '.'}
      </span>
      <p>{snapshot.explanation}</p>
    </section>
  )
}
