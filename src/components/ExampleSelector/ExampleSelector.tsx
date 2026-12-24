import type { Example } from '../../examples'

type Props = { examples: readonly Example[]; selected: string; select: (id: string) => void }

export function ExampleSelector({ examples, selected, select }: Props) {
  return (
    <label>
      Choose lesson
      <select value={selected} onChange={event => select(event.target.value)}>
        {examples.map((lesson, i) => (
          <option key={lesson.id} value={lesson.id}>{i + 1}. {lesson.title}</option>
        ))}
      </select>
    </label>
  )
}
