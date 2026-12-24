export function ProgressIndicator({ step, total }: { step: number; total: number }) {
  return (
    <label>
      Step {step} of {total}
      <progress aria-label="Lesson progress" aria-valuetext={`Step ${step} of ${total}`} value={step} max={total} />
    </label>
  )
}
