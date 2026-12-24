import { useMemo, useState } from 'react'
import { examples, type Example } from '../examples'
import { generateHistory } from '../simulation/engine'

export function useSimulation() {
  const [example, setExample] = useState<Example>(examples[0])
  const [index, setIndex] = useState(0)
  const history = useMemo(
    () => generateHistory(example.steps, example.description),
    [example],
  )
  const total = history.length - 1

  function select(id: string) {
    const lesson = examples.find(item => item.id === id)
    if (lesson) {
      setExample(lesson)
      setIndex(0)
    }
  }

  return {
    example, examples, select, total, snapshot: history[index]!,
    next: () => setIndex(i => Math.min(i + 1, total)),
    previous: () => setIndex(i => Math.max(i - 1, 0)),
    reset: () => setIndex(0),
  }
}
