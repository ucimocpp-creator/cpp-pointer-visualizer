import { expect, test } from 'vitest'
import { routeConnections, type Bounds } from './layout'

for (const horizontal of [false, true]) {
  test.each([0, 1, 2, 3])(`nested routes in a ${horizontal ? 'row' : 'column'} with target at %i`, index => {
    const ids = ['p', 'q', 'r']
    const links = ids.map(source => ({ source, target: 'x' }))
    ids.splice(index, 0, 'x')
    const bounds = new Map<string, Bounds>()
    let offset = 0
    ids.forEach((id, i) => {
      const size = 105.5 + i * 24
      bounds.set(id, horizontal
        ? { left: offset, top: 0, width: size, height: 180 }
        : { left: 0, top: offset, width: 180, height: size })
      offset += size + 12
    })
    const routes = routeConnections(links, bounds)
    expect(routes).toEqual(routeConnections([...links].reverse(), bounds))
    expect(routes).toHaveLength(3)
    const target = bounds.get('x')!
    const low = horizontal ? target.left : target.top
    const length = horizontal ? target.width : target.height
    const ports = routes.map(r => r.end).sort((a, b) => a - b)
    ports.forEach((port, i) => expect(port).toBeCloseTo(low + length * (i + 1) / 4))
    for (const route of routes) {
      expect(route.horizontal).toBe(horizontal)
      const source = bounds.get(route.source)!
      expect(route.start).toBeCloseTo(horizontal ? source.left + source.width / 2 : source.top + source.height / 2)
      expect(route.lane).toBeGreaterThan(route.edge)
      // An outer route must never traverse an inner lane within its span.
      for (const inner of routes.filter(r => r.lane < route.lane)) {
        for (const endpoint of [route.start, route.end]) {
          expect(endpoint < Math.min(inner.start, inner.end) || endpoint > Math.max(inner.start, inner.end)).toBe(true)
        }
      }
    }
  })
}
