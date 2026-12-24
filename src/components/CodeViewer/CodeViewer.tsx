import type { Example } from '../../examples'
import styles from './CodeViewer.module.css'

export function CodeViewer({ lines, active }: { lines: Example['codeLines']; active: string | null }) {
  return (
    <section className={styles.editor} aria-label="C++ source code">
      <h2><span aria-hidden="true">&lt;/&gt;</span> C++ source code</h2>
      <ol role="list" aria-label="Source lines">
        {lines.map(line => (
          <li key={line.id} aria-current={line.id === active ? 'step' : undefined}>
            <code>{line.text}</code>
          </li>
        ))}
      </ol>
    </section>
  )
}
