import type { ExecutionSnapshot } from '../../simulation/engine'

type Props = {
  snapshot: ExecutionSnapshot
  total: number
  lesson: string
  lineNumber: number
}

export function StepExplanation({ snapshot, total, lesson, lineNumber }: Props) {
  const changed = snapshot.memory
    .filter(cell => snapshot.changedCellIds.includes(cell.id))
    .map(cell => cell.name)

  return (
    <section role="status" aria-live="polite" aria-atomic="true">
      <h2>{snapshot.stepIndex ? 'Step explanation' : 'Before you start'}</h2>
      <span className="visually-hidden">
        {snapshot.stepIndex === 0 && lesson + '. '}
        Step {snapshot.stepIndex} of {total}.
        {lineNumber > 0 && ' Line ' + lineNumber + '.'}
        {snapshot.stepIndex === total && ' Lesson complete.'}
        {changed.length > 0 && ' Changed: ' + changed.join(', ') + '.'}
      </span>
      <p>{snapshot.explanation}</p>
    </section>
  )
}
