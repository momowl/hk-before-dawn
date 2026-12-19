import { random } from '../art.js'

const trim = '363142',
  brass = 'cb9368'
const finishes = {
  // jambs, secondary finish, spill, projecting sign glyph
  counter: ['933733', 'ceb38a', 'ffab63', 0],
  florist: ['235355', '538379', 'ffcca2', 1],
  marquee: ['702342', '392337', 'ff578c', 2],
  shutter: ['744148', '48555f', 'd39a71', 3],
  wood: ['643632', '422831', 'ffb765', 4],
  bakery: ['7e3831', 'e0b992', 'ffbd73', 5],
  auto: ['467579', '9dbabc', '67ffce', 6],
  studio: ['1d2837', '477480', '74dafb', 7],
}

export function shopfront(pen, lights, { w, z, side, id, kind }) {
  const { box, panel, p, blade } = pen.frame(side * 15.54, z, 0, side)
  const r = random(2357 + id * 3461)
  const [jamb, paint, lamp, glyph] = finishes[kind]
  const half = w / 2 - 0.2
  const closed = kind === 'shutter'
  const cinema = kind === 'marquee'
  const awning = kind === 'bakery' || kind === 'florist'
  const doorTop = awning ? 2.56 : cinema ? 2.46 : 2.65
  const opening = doorTop - 0.16
  pen.layer('黃埔花園 · 商場')
  // A common concrete arcade. Shopfronts recess behind its party walls.
  box(0, 1.91, -1.07, w, 3.55, 1.6, '251f32')
  box(0, 3.89, -0.7, w, 1.02, 2.92, '536879')
  box(0, 3.51, 0.72, w, 0.17, 0.24, '293043')
  box(0, 4.42, 0.16, w, 0.091, 1.38, 'cfc0ae')
  box(half + 0.2, 1.8, 0.07, 0.34, 3.47, 0.69, '8b8a8d')
  box(0, 0.161, -0.03, w - 0.36, 0.04, 0.8, paint)
  box(0, doorTop, -0.07, half * 2, 0.13, 0.37, jamb)
  for (const s of [-1, 1]) box(s * (half - 0.055), 1.39, -0.02, 0.11, 2.48, 0.47, jamb)
  function glass(x, width, height = opening, base = 0.16, depth = -0.2) {
    panel(x, base + height / 2, depth, width, height, '586f7a', 'w' + ((id * 3) % 16), -0.4)
  }
  function leaf(x, width, frame, paneCount, depth, handle) {
    glass(x, width - 0.08, opening - 0.18, 0.25, depth)
    const front = depth + 0.045
    for (const k of [-1, 1])
      box(x + (k * (width - 0.08)) / 2, 0.16 + opening / 2, front, 0.08, opening, 0.091, frame)
    for (const y of [0.24, doorTop - 0.075]) box(x, y, front, width, 0.12, 0.1, frame)
    if (paneCount > 1) {
      box(x, 0.51, front, width, 0.55, 0.12, frame)
      box(x, 0.52, front + 0.065, width - 0.17, 0.38, 0.022, paint)
      for (let k = 1; k < paneCount; k++)
        box(x, 0.79 + (k * (doorTop - 0.79)) / paneCount, front, width, 0.054, 0.085, frame)
      box(x, 1.65, front, 0.04, 1.72, 0.089, frame)
    }
    if (handle) {
      const a = x + handle * (width / 2 - 0.16)
      for (const y of [1.01, 1.44]) box(a, y, front + 0.09, 0.048, 0.046, 0.18, brass)
      box(a, 1.22, front + 0.17, 0.045, 0.49, 0.048, paneCount > 1 ? brass : 'd5d6c4')
    }
  }
  // A side entrance leaves one uninterrupted display or service window.
  function sideDoor(s, panes) {
    const width = 1.08 + 0.12 * (id % 3)
    const x = s * (half - 0.11 - width / 2)
    if (kind === 'florist') {
      // Narrow French doors, with the leaves meeting behind the pot display.
      for (const k of [-1, 1]) leaf(x + (k * width) / 4, width / 2, jamb, 2, -0.07, -k)
    } else leaf(x, width, jamb, panes, -0.07, -s)
    return [(-s * width) / 2, 2 * half - width - 0.22]
  }
  function shelves(x, width, bread) {
    const count = Math.max(5, Math.floor(width / (bread ? 0.34 : 0.17)))
    for (let k = 0; k < (bread ? 2 : 3); k++) {
      const y = 0.61 + k * (bread ? 0.44 : 0.48)
      box(x, y, 0.067, width, 0.066, 0.35, paint)
      for (let j = 0; j < count; j++) {
        const a = x + width * ((j + 0.5) / count - 0.5),
          h = bread ? 0.13 + r() * 0.07 : 0.17 + r() * 0.22
        const c = bread
          ? 'df9656'
          : ['a54d47', '648b92', 'd1a368', '777b99', 'dcc4a0'][Math.floor(r() * 5)]
        box(a, y + 0.04 + h / 2, 0.036, (width / count) * 0.84, h, 0.19, c, 0.32)
        if (bread) box(a, y + h + 0.03, 0.04, (width / count) * 0.58, 0.033, 0.143, 'ffcd83', 0.44)
      }
    }
  }
  function shade() {
    const n = Math.ceil(half * 3.2) * 2 + 1,
      width = (2 * half) / n
    for (let j = 0; j < n; j++) {
      const a = -half + width * j
      const col = j % 2 ? 'ebd5ad' : jamb
      pen.quad(
        p(a, 2.64, 0.17),
        p(a + width, 2.64, 0.17),
        p(a + width, 2.36, 1.48),
        p(a, 2.36, 1.48),
        col,
      )
      panel(a + width / 2, 2.29, 1.48, width, 0.14, col)
      if (kind === 'bakery') panel(a + width / 2, 2.2, 1.48, width * 0.8, 0.047, col)
    }
    for (const s of [-1, 1])
      pen.cable(p(s * (half - 0.05), 2.17, 0.08), p(s * (half - 0.05), 2.36, 1.45), 0.022, 0, trim, 1)
  }
  if (closed) {
    panel(
      0,
      1.43,
      -0.08,
      half * 2 - 0.2,
      2.52,
      id % 2 ? 'a3b4b7' : 'c2a69a',
      's' + (id % 3 === 1 ? 1 : 2),
    )
    box(0, 0.23, 0.013, half * 2, 0.12, 0.14, trim)
    box(0, 0.33, 0.08, 0.18, 0.27, 0.09, brass)
    for (const s of [-1, 1]) box(s * (half - 0.14), 1.42, 0.07, 0.09, 2.57, 0.13, paint)
    // A fan of folded security bars and a pasted repair slip.
    for (let i = 0; i < 5; i++) {
      const a = half - 0.24 - i * 0.093
      box(a, 1.39, 0.17, 0.034, 2.42, 0.04, paint)
      for (let j = 0; j < 5; j++)
        pen.cable(p(a, 0.2 + j * 0.47, 0.21), p(a - 0.09, 0.67 + j * 0.47, 0.21), 0.016, 0, brass, 1, 4)
    }
    panel(-half * 0.63, 1.63, 0.037, 0.34, 0.45, 'ddd0bf', 'p' + (id % 4))
  } else if (kind === 'counter') {
    const [x, span] = sideDoor(id % 2 === 0 ? -1 : 1, 2)
    box(x, 0.59, 0.02, span, 0.86, 0.49, paint)
    for (let j = 0; j < 4; j++) box(x, 0.29 + j * 0.18, 0.27, span, 0.015, 0.017, jamb)
    box(x, 1.06, 0.19, span + 0.07, 0.095, 0.78, 'c68b61')
    panel(x, 1.68, -0.23, span, 1.18, '624441', 'w9', 0.45)
    // A service hatch, cloth noren, hanging price board and stacked bowls.
    for (let i = 0; i < 5; i++) {
      const a = x + span * ((i + 0.5) / 5 - 0.5)
      box(a, 2.36, 0.13, span / 5 - 0.044, 0.51, 0.049, jamb)
      panel(a, 2.34, 0.162, 0.285, 0.285, 'ffffff', 'special' + id, 0.69)
    }
    box(x, 2.63, 0.16, span + 0.1, 0.05, 0.091, brass)
    panel(x + span * 0.27, 1.63, 0.13, 1.04, 0.78, 'ffffff', 'menu' + id, 0.79)
    for (const k of [-1, 1]) {
      const a = x - span * 0.22 + k * 0.2
      for (let i = 0; i < (k > 0 ? 3 : 5); i++) {
        const y = 1.13 + i * 0.054
        pen.cable(p(a, y, 0.35), p(a, y + 0.045, 0.35), 0.131, 0, 'd1d4ba', 1, 12)
        pen.cable(p(a, y + 0.045, 0.35), p(a, y + 0.055, 0.35), 0.136, 0, '405878', 1, 12)
      }
    }
    for (const a of [x - span * 0.4, x + span * 0.41]) box(a, 1.67, 0.1, 0.063, 1.26, 0.128, brass)
  } else if (cinema) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 2; i++) leaf(s * (i + 0.5) * 0.94, 0.94, brass, 1, -0.185, i ? -s : s)
      box((s * (half + 1.89)) / 2, 1.34, -0.08, half - 1.89, 2.33, 0.28, jamb)
      const a = (s * (half + 1.89)) / 2
      box(a, 1.41, 0.13, 1.11, 1.76, 0.15, brass)
      panel(a, 1.41, 0.21, 1.02, 1.66, 'ffffff', 'lightbox' + Number(s === 1), 0.93)
    }
    box(0, 1.12, 0.115, 0.57, 1.88, 0.32, paint)
    panel(0, 1.41, 0.283, 0.53, 0.56, 'fff2dd', 'showtimes', 0.96)
    box(0, 1.02, 0.23, 0.77, 0.068, 0.47, brass)
    box(0, 2.53, 0.68, w - 0.29, 0.22, 1.91, jamb)
    const n = Math.floor(w / 0.24)
    for (let i = 0; i < n; i++)
      box(
        (i - (n - 1) / 2) * 0.23,
        2.52,
        1.65,
        0.083,
        0.085,
        0.064,
        'ffc677',
        i % 11 === 0 ? 0.27 : 1.42,
      )
  } else if (kind === 'auto' || kind === 'studio') {
    const auto = kind === 'auto'
    const span = auto ? 1.23 : 0.9,
      centre = auto ? 0 : (half - span) * 0.65 * (id % 2 ? 1 : -1)
    glass(0, half * 2 - 0.21)
    for (const s of [-1, 1]) {
      leaf(centre + (s * span) / 2, span, auto ? paint : trim, 1, auto ? -0.045 : 0.02, auto ? 0 : -s)
      if (auto) {
        box((s * span) / 2, 1.19, 0.084, span - 0.06, 0.14, 0.018, paint)
        box((s * (span + half)) / 2, 0.46, 0.11, half - span, 0.6, 0.16, jamb)
        for (let k = 0; k < 3; k++)
          box((s * (span + half)) / 2, 1 + k * 0.39, 0.1, half - span, 0.044, 0.15, paint)
      }
    }
    if (auto) {
      box(0, 2.42, 0.11, 2.78, 0.28, 0.21, paint)
      box(0, 2.39, 0.231, 0.46, 0.14, 0.09, trim)
      box(0, 2.38, 0.281, 0.08, 0.035, 0.026, lamp, 1.3)
      for (const [w, h] of [
        [0.74, 0.22],
        [0.22, 0.74],
      ])
        box(half * 0.73, 1.71, 0.28, w, h, 0.05, lamp, 1.22)
    } else {
      const a = centre > 0 ? -half * 0.59 : half * 0.59
      box(a, 0.54, 0.06, 1.25, 0.72, 0.35, trim)
      panel(a, 1.52, 0.082, 1.04, 1.03, 'bed1d7', 'lightbox1', 0.77)
      for (let k = 0; k < 3; k++)
        box(a + 0.6 + 0.076 * k, 1.44, 0.11, 0.028, 2.08, 0.07, k ? lamp : 'ff557a', 1.35)
    }
  } else {
    const [x, span] = sideDoor(id % 2 ? 1 : -1, kind === 'bakery' ? 1 : 3)
    glass(x, span)
    box(x, 0.37, 0.017, span, 0.44, 0.29, jamb)
    if (kind === 'florist') {
      for (let i = 0; i < 7; i++) {
        const a = x + span * ((i + 0.5) / 7 - 0.5),
          y = 0.38 + (i % 3) * 0.23
        box(a, y, 0.28, 0.31, 2 * y - 0.32, 0.37, i % 2 ? paint : '9d6846')
        for (let j = 0; j < 6; j++) {
          const b = a + (r() - 0.5) * 0.42,
            h = 2 * y + 0.15 + r() * 0.58,
            c = 0.22 + 0.2 * r()
          pen.cable(p(a, 2 * y - 0.22, 0.28), p(b, h, c), 0.018, 0, '426c48', 1, 4)
          for (const s of [-1, 1])
            pen.quad(
              p(b, h - 0.26, c),
              p(b + s * 0.115, h - 0.21, c),
              p(b + s * 0.16, h - 0.1, c),
              p(b, h - 0.17, c),
              '549265',
            )
          const col = ['ea7770', 'f3cdbb', 'fbab59', 'f693a6'][i % 4]
          pen.cable(p(b, h - 0.044, c), p(b, h + 0.053, c), 0.083, 0, col, 1, 6, 0.62)
          box(b, h + 0.048, c, 0.088, 0.053, 0.083, 'ffd99f', 0.67)
        }
      }
    } else {
      shelves(x, span, kind === 'bakery')
      if (kind === 'bakery') panel(x, 1.83, 0.16, 0.85, 0.56, 'ffffff', 'bakeryMenu', 0.77)
      else
        for (let k = 1; k < 4; k++) box(x + span * (k / 4 - 0.5), 1.45, 0.206, 0.045, 2.29, 0.065, jamb)
    }
    if (awning) shade()
  }
  // Fascias range from inset gilt nameplates to a projecting cinema canopy.
  const depth = cinema ? 1.49 : kind === 'wood' ? 0.16 : closed ? 0.21 : 0.39
  const h = kind === 'studio' ? 0.63 : kind === 'wood' ? 0.72 : cinema ? 0.79 : 0.86
  const length = (w - 0.35) * (kind === 'wood' ? 0.73 : kind === 'florist' ? 0.84 : 1)
  const y = 3.44 - h / 2
  box(0, 2.98, -0.061, w - 0.32, 0.97, 0.32, paint)
  box(0, y, depth / 2, length, h, depth, jamb)
  panel(
    0,
    y,
    depth + 0.01,
    length - 0.105,
    h - 0.085,
    'ffffff',
    'shop' + id,
    closed ? 0.47 : kind === 'wood' ? 0.71 : 0.915,
  )
  if (cinema) box(0, 3.45, 0.82, w - 0.28, 0.068, 1.66, brass)
  if (!closed) {
    box(0, doorTop - 0.088, 0.044, half * 1.69, 0.036, 0.052, lamp, 1.18)
    lights.push([p(0, 2.48, 0.53), lamp, cinema ? 5.12 : 3.8])
  }
  if (kind === 'counter' || kind === 'wood' || kind === 'auto' || (kind === 'studio' && id % 2 === 1)) {
    const x = half - 0.34,
      size = kind === 'counter' ? 0.93 : 0.73
    box(x, 3.44, 0.84, 0.08, 0.07, 1.67, trim)
    box(x, 2.94, 1.2, 0.14, size, size, jamb)
    for (const s of [-1, 1])
      blade(
        x + s * 0.074,
        2.94,
        1.2,
        size - 0.036,
        size - 0.036,
        kind === 'counter' ? 'special' + id : 'seal' + glyph,
        0.98,
        s,
      )
  }
}
