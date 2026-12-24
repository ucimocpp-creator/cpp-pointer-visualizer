/* global document, innerWidth, innerHeight, getComputedStyle, matchMedia */
// Evaluated inside Chromium. Allow a CSS pixel of subpixel rounding.
export function layoutError({ step, target }) {
  const all = selector => [...document.querySelectorAll(selector)]
  if (document.querySelector('progress').value !== step) return 'wrong step'
  if (document.documentElement.scrollWidth > innerWidth) return 'page overflow'
  for (const el of all('article,dd,dl,button,li,code,section,h2,p')) {
    if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
      return 'overflow in ' + el.tagName + ' ' + el.textContent
  }
  if (all('select,button').some(el => el.offsetHeight < 44 || el.offsetWidth < 44))
    return 'undersized control'

  const forced = matchMedia('(forced-colors: active)').matches
  if (forced && step) {
    const active = document.querySelector('li[aria-current="step"]')
    if (!active || !getComputedStyle(active, '::before').content.includes('▶') ||
        !parseFloat(getComputedStyle(active).borderLeftWidth) ||
        all('li:not([aria-current])').some(el => parseFloat(getComputedStyle(el).borderLeftWidth)))
      return 'active line indicator'
  }

  const arrows = all('svg[data-source]')
  if (!target) return arrows.length ? 'unexpected arrow' : null
  const [svg] = arrows
  if (arrows.length !== 1 || svg.dataset.source !== 'p' || svg.dataset.target !== target)
    return 'wrong arrow'
  const path = svg.querySelector('path')
  const stroke = getComputedStyle(path).stroke
  if (!svg.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) ||
      !path.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) ||
      !parseFloat(getComputedStyle(path).strokeWidth) || stroke === 'none' ||
      getComputedStyle(svg.querySelector('polygon')).fill !== stroke ||
      (forced && stroke === getComputedStyle(svg.closest('section')).backgroundColor))
    return 'invisible arrow'

  const cards = all('article')
  const row = cards[1].offsetLeft > cards[0].offsetLeft
  const point = t => path.getPointAtLength(path.getTotalLength() * t).matrixTransform(path.getScreenCTM())
  for (const [t, id] of [[0, 'p'], [1, target]]) {
    const r = cards.find(card => card.dataset.cell === id).getBoundingClientRect()
    const { x, y } = point(t)
    if (Math.abs(x - (row ? r.left + r.width / 2 : r.right)) > 1 ||
        Math.abs(y - (row ? r.bottom : r.top + r.height / 2)) > 1)
      return 'misaligned endpoint at ' + id
  }
  const boxes = cards.map(card => card.getBoundingClientRect())
  for (let i = 1; i < 40; i++) {
    const { x, y } = point(i / 40)
    if (boxes.some(r => x > r.left + 1 && x < r.right - 1 && y > r.top + 1 && y < r.bottom - 1))
      return 'arrow overlaps a card'
  }
  return null
}

export function visibleFocus(el) {
  const r = el.getBoundingClientRect()
  const style = getComputedStyle(el)
  const gap = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)
  return el.matches(':focus-visible') && style.outlineStyle !== 'none' &&
    r.top >= gap && r.bottom <= innerHeight - gap && r.left >= gap && r.right <= innerWidth - gap &&
    el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
}
