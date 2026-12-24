// Expected target of p at each step, including the initial state.
export const targets = {
  'basic-variable': [null, null, null],
  'address-of': [null, null, 'x'],
  dereferencing: [null, null, 'x', 'x', 'x'],
  'modifying-through-pointer': [null, null, 'x', 'x'],
  'pointer-reassignment': [null, null, null, 'x', 'y', 'y'],
  'null-pointer': [null, null, null, 'x', null],
}

export const sizes = [
  [320, 568], [375, 812], [568, 320], [812, 375],
  [768, 1024], [1024, 768], [1440, 900],
]

export const spacing = `
  * {
    line-height: 1.5 !important;
    letter-spacing: .12em !important;
    word-spacing: .16em !important;
  }
  p { margin-bottom: 2em !important; }
`
