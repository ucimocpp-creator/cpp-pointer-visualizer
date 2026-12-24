export type Connection = { source: string; target: string }
export type Bounds = { left: number; top: number; width: number; height: number }
export type Route = Connection & {
  horizontal: boolean
  edge: number
  start: number
  end: number
  lane: number
}

// Work in column coordinates. The SVG swaps axes for a single row.
export function routeConnections(links: readonly Connection[], bounds: ReadonlyMap<string, Bounds>): Route[] {
  const cells = [...bounds.values()]
  if (cells.length < 2) return []
  const horizontal = cells[1]!.left > cells[0]!.left
  const edge = Math.max(...cells.map(b => horizontal ? b.top + b.height : b.left + b.width))
  const positions = links.flatMap(link => {
    const from = bounds.get(link.source)
    const to = bounds.get(link.target)
    if (!from || !to) return []
    const start = horizontal ? from.left + from.width / 2 : from.top + from.height / 2
    const offset = horizontal ? to.left : to.top
    const size = horizontal ? to.width : to.height
    return [{ ...link, start, offset, size, delta: start - (offset + size / 2) }]
  })

  // Shorter spans nest inside longer ones. On each side, the closest
  // pointer gets the port closest to that side of the target.
  positions.sort((a, b) => Math.abs(a.delta) - Math.abs(b.delta) || a.start - b.start)
  const spacing = Math.min(9, 24 / Math.max(1, positions.length - 1))
  return positions.map(({ source, target, start, offset, size, delta }, index) => {
    const peers = positions.filter(p => p.target === target)
    const nearer = peers.filter(p => Math.sign(p.delta) === Math.sign(delta)
      && Math.abs(p.delta) < Math.abs(delta)).length
    const port = delta < 0 ? nearer + 1 : peers.length - nearer
    const end = offset + size * port / (peers.length + 1)
    return { source, target, horizontal, start, end, edge, lane: edge + 19 + index * spacing }
  })
}
