import { useLayoutEffect, useRef, useState } from 'react'
import { resolveTarget, type ExecutionSnapshot } from '../../simulation/engine'
import { MemoryCell } from './MemoryCell'
import { PointerArrow } from './PointerArrow'
import { routeConnections, type Bounds, type Connection } from './layout'
import styles from './MemoryVisualizer.module.css'

function Connections({ links, cellKey }: { links: Connection[]; cellKey: string }) {
  const layer = useRef<HTMLDivElement>(null)
  const [bounds, setBounds] = useState(new Map<string, Bounds>())

  useLayoutEffect(() => {
    const board = layer.current?.parentElement
    if (!board || typeof ResizeObserver === 'undefined') return
    const cells = board.querySelectorAll<HTMLElement>('[data-cell]')
    const observer = new ResizeObserver(() => {
      const base = board.getBoundingClientRect()
      const positions = new Map<string, Bounds>()
      cells.forEach(cell => {
        const rect = cell.getBoundingClientRect()
        positions.set(cell.dataset.cell!, {
          top: rect.top - base.top, left: rect.left - base.left, width: rect.width, height: rect.height,
        })
      })
      setBounds(positions)
    })
    observer.observe(board)
    cells.forEach(cell => observer.observe(cell))
    return () => observer.disconnect()
  }, [cellKey])

  return (
    <div ref={layer} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {routeConnections(links, bounds).map(route => (
        <PointerArrow key={route.source} {...route} />
      ))}
    </div>
  )
}

export function MemoryVisualizer({ snapshot }: { snapshot: ExecutionSnapshot }) {
  const { memory, changedCellIds } = snapshot
  const links: Connection[] = []
  const cards = memory.map(cell => {
    const target = cell.type === 'int*' ? resolveTarget(memory, cell.id) : null
    if (target) links.push({ source: cell.id, target: target.id })
    return <MemoryCell key={cell.id} cell={cell} target={target} changed={changedCellIds.includes(cell.id)} />
  })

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
        <div className={styles.cards} data-connected={links.length > 0}>
          {cards}
          {links.length > 0 && <Connections links={links} cellKey={JSON.stringify(memory.map(cell => cell.id))} />}
        </div>
      )}
    </section>
  )
}
