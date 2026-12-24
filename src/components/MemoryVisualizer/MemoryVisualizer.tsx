import { resolveTarget, type ExecutionSnapshot } from '../../simulation/engine'
import styles from './MemoryVisualizer.module.css'

export function MemoryVisualizer({ snapshot }: { snapshot: ExecutionSnapshot }) {
  const { memory, changedCellIds } = snapshot
  return (
    <section aria-label="Simulated memory" className={styles.panel}>
      <h2><span aria-hidden="true">▦</span> Simulated memory</h2>
      {memory.length === 0 ? (
        <div className={styles.empty}>
          <div aria-hidden="true" className={styles.slots}><i /><i /><i /></div>
          <strong>No variables yet</strong>
          <span>Select Next to run the first line.</span>
        </div>
      ) : (
        <div className={styles.cards}>
          {memory.map(cell => {
            const changed = changedCellIds.includes(cell.id)
            const target = cell.type === 'int*' ? resolveTarget(memory, cell.id) : null
            return (
              <article key={cell.id} aria-label={cell.name} className={changed ? styles.changed : undefined}>
                <h3><code>{cell.type} {cell.name}</code>{changed && <small>Changed</small>}</h3>
                <dl>
                  <dt>Own address</dt><dd aria-label="Own address">{cell.address}</dd>
                  {cell.type === 'int' ? (
                    <><dt>Value</dt><dd aria-label="Value">{cell.value}</dd></>
                  ) : (
                    <>
                      <dt>Stored address</dt><dd aria-label="Stored address">{target?.address ?? 'nullptr'}</dd>
                      <dt>Points to</dt><dd aria-label="Points to">{target?.name ?? 'No object'}</dd>
                    </>
                  )}
                </dl>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
