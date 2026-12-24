export function ProgressIndicator({ step, total }: { step: number; total: number }) {
  return (
    <label>
      Step {step} of {total}
      <progress value={step} max={total} />
    </label>
  )
}
