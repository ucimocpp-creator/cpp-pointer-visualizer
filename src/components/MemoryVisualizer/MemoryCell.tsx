import type { IntegerCell, MemoryCell as Cell } from '../../simulation/engine'
import styles from './MemoryVisualizer.module.css'

type Props = {
  cell: Cell
  changed: boolean
  target: IntegerCell | null
}

export function MemoryCell({ cell, changed, target }: Props) {
  return (
    <article
      aria-label={cell.name}
      data-cell={cell.id}
      className={cell.type === 'int' ? styles.integer : styles.pointer}
      data-changed={changed}
    >
      <h3>
        <code>{cell.type} {cell.name}</code>
        {changed && <small>Changed</small>}
      </h3>
      <dl>
        <div><dt>Own address</dt><dd aria-label="Own address">{cell.address}</dd></div>
        {cell.type === 'int' ? (
          <div><dt>Value</dt><dd aria-label="Value">{cell.value}</dd></div>
        ) : (
          <>
            <div><dt>Stored address</dt><dd aria-label="Stored address">{target?.address ?? 'nullptr'}</dd></div>
            <div><dt>Points to</dt><dd aria-label="Points to">{target?.name ?? 'No object'}</dd></div>
          </>
        )}
      </dl>
    </article>
  )
}
