import { useLayoutEffect, useRef } from 'react'

type Props = {
  step: number
  total: number
  reset: () => void
  previous: () => void
  next: () => void
}

export function ExecutionControls({ step, total, reset, previous, next }: Props) {
  const nextButton = useRef<HTMLButtonElement>(null)
  const previousButton = useRef<HTMLButtonElement>(null)

  const pendingFocus = useRef<HTMLButtonElement | null>(null)

  // Wait for React to enable the destination, including Reset from the last step.
  useLayoutEffect(() => {
    pendingFocus.current?.focus()
    pendingFocus.current = null
  }, [step])
  function goBack() {
    if (step === 1) pendingFocus.current = nextButton.current
    previous()
  }

  function goForward() {
    if (step + 1 === total) pendingFocus.current = previousButton.current
    next()
  }

  function restart() {
    pendingFocus.current = nextButton.current
    reset()
  }

  return (
    <div
      role="group"
      aria-label="Execution controls"
      onKeyDown={event => {
        // A held key can follow focus to the opposite button at a boundary.
        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
        }
      }}
    >
      <button onClick={restart} disabled={!step}><span aria-hidden="true">↺ </span>Reset</button>
      <button ref={previousButton} onClick={goBack} disabled={!step}><span aria-hidden="true">← </span>Previous</button>
      <button ref={nextButton} onClick={goForward} disabled={step === total}>Next<span aria-hidden="true"> →</span></button>
    </div>
  )
}
