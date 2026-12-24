import { useId } from 'react'
import styles from './MemoryVisualizer.module.css'

import type { Route } from './layout'

export function PointerArrow({ source, target, edge, start, end, lane: x, horizontal }: Route) {
  const marker = useId()
  const transform = horizontal ? 'matrix(0 1 1 0 0 0)' : undefined
  const bend = Math.sign(end - start) * 7
  const path = [
    `M ${edge} ${start} H ${x - 7}`,
    `Q ${x} ${start} ${x} ${start + bend}`,
    `V ${end - bend} Q ${x} ${end} ${x - 7} ${end}`,
    `H ${edge}`,
  ].join(' ')

  return (
    <svg className={styles.arrow} aria-hidden="true" focusable="false"
      data-source={source} data-target={target}>
      <defs>
        <marker id={marker} markerWidth="10" markerHeight="12" refX="10" refY="6"
          orient="auto" markerUnits="userSpaceOnUse">
          <polygon points="0,0 10,6 0,12" fill="currentColor" />
        </marker>
      </defs>
      <circle transform={transform} cx={edge} cy={start} r="4" fill="currentColor" />
      <path transform={transform} d={path} fill="none" stroke="currentColor" strokeWidth="2.5" markerEnd={`url(#${marker})`} />
    </svg>
  )
}
