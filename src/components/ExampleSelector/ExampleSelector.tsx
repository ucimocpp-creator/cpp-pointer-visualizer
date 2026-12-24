import type { Example } from '../../examples'

type Props = { examples: readonly Example[]; selected: string; select: (id: string) => void }

export function ExampleSelector({ examples, selected, select }: Props) {
  return (
    <select aria-label="Choose lesson" value={selected} onChange={event => select(event.target.value)}>
      {examples.map((lesson, i) => (
        <option key={lesson.id} value={lesson.id}>{i + 1}. {lesson.title}</option>
      ))}
    </select>
  )
}
