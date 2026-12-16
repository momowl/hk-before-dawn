import { random } from './art.js'
const iron = '373045',
  rim = 'b09a88'
let rr = random(325)
export function seedProps() {
  rr = random(325)
}
export function rooftop({ cable }, { box, p }, y, w, c) {
  const a = w * 0.51,
    h = 1.9 + rr() * 0.9
  box(a, y + h / 2, -2.48, w * 0.51, h, 3.35, c)
  box(a, y + h, -2.48, w * 0.51 + 0.19, 0.136, 3.5, iron)
  box(a, y + h + 0.1, -2.48, w * 0.51 + 0.24, 0.1, 3.61, 'bca58f')
  box(a - 0.26, y + 0.95, -0.77, 0.99, 1.87, 0.08, '565461')
  for (let i = 0; i < 5; i++) box(a - 0.26, y + 0.27 + i * 0.068, -0.706, 0.78, 0.036, 0.066, iron)
  for (const x of [a + 0.48, a + 1.11]) {
    cable(p(x, y, -0.52), p(x, y + h + 0.7, -0.52), 0.035, 0, iron, 1)
  }
  for (let k = 0; k < 9; k++) box(a + 0.795, y + 0.31 + k * 0.305, -0.52, 0.7, 0.046, 0.052, iron)
  const m = w * 0.18
  if (rr() > 0.22) {
    const h = 1.55 + rr() * 0.5
    box(m, y + 0.2, -5, 2, 0.4, 2, '7c736d')
    cable(p(m, y + 0.4, -5), p(m, y + h, -5), 0.91, 0, '73696a', 1, 14)
    for (let k = 0; k < 4; k++) {
      const t = y + 0.4 + ((h - 0.4) * k) / 3
      cable(p(m, t, -5), p(m, t + 0.067, -5), 0.942, 0, rim, 1, 14)
    }
    // Solid cap and hatch on the cylindrical cistern.
    for (let k = 0; k < 14; k++) {
      const a = (k * Math.PI * 2) / 14
      box(m + 0.43 * Math.cos(a), y + h + 0.022, -5 + 0.43 * Math.sin(a), 0.69, 0.073, 0.69, '95857d')
    }
    box(m, y + h + 0.1, -5, 0.52, 0.12, 0.52, iron)
    cable(p(m + 1, y + 0.07, -5), p(m + 1, y + h - 0.1, -5), 0.058, 0, iron, 1)
    cable(p(m + 1, y + h - 0.1, -5), p(m + 0.7, y + h - 0.1, -5), 0.058, 0, iron, 1)
  }
  if (rr() > 0.42) {
    for (let j = 0; j < 5; j++)
      box(a + 0.45, y + h + 2.4, -2.2 + j * 0.28, 0.45 + j * 0.13, 0.038, 0.062, iron)
    box(a + 0.45, y + h + 2.4, -1.7, 0.058, 0.073, 2.3, iron)
    box(a + 0.45, y + h + 1.2, -1.7, 0.052, 2.45, 0.062, iron)
  }
  for (let i = 0; i < 3; i++) box(a - 1 + i * 0.13, y + 0.076, -4.8, 0.07, 0.104, 2.44, '705855')
}
export function kiosk({ box, panel }, x, w, id) {
  const k = x + w * 0.22
  box(k, 0.71, 0.87, 1.05, 1.17, 0.79, id % 3 ? 'dc6541' : '276779')
  box(k, 1.32, 0.87, 1.16, 0.074, 0.92, rim)
  box(k, 1.946, 0.87, 1.14, 0.13, 0.92, iron)
  box(k, 1.86, 0.9, 1, 0.055, 0.71, 'ffb652', 1.38)
  for (const s of [-1, 1]) {
    box(k + s * 0.48, 1.58, 1.24, 0.044, 0.71, 0.038, iron)
    for (let j = 0; j < 2; j++)
      box(k + s * 0.21, 1.39 + j * 0.11, 1.05, 0.34, 0.092, 0.35, j ? 'df952e' : 'dd6842')
  }
  panel(k, 0.78, 1.278, 0.42, 0.71, 'ffffff', 'p' + id / 4, 0.27)
}
export function landmark({ layer, cable, frame, quad }, lights) {
  layer('Yin Kee · enamel and neon')
  // Projecting swallow emblem. Tubes and sign are solid geometry.
  const { box, p } = frame(-21.66, 2.31)
  const y = 6.38,
    R = 1.23
  for (let h of [-0.84, 0.84]) {
    box(0, y + h, 1.63, 0.137, 0.115, 3.49, iron)
    cable(p(0, y + h, 0), p(0, y + h + 1.26, 3.04), 0.036, 0, iron, 1)
  }
  const point = (x, z, d) => p(d, y + z, x)
  for (let j = 0; j < 52; j++) {
    const a = (j * Math.PI) / 26,
      b = ((j + 1) * Math.PI) / 26
    const q = (t, r, d) => point(r * Math.cos(t), r * Math.sin(t), d)
    cable(q(a, R, 0), q(b, R, 0), 0.134, 0, 'a23332', 1, 7)
    for (let s of [-1, 1]) {
      for (const [r, c] of [
        [R, 'ff432d'],
        [R - 0.14, 'fb842f'],
      ]) {
        // Square section segments make a continuous illuminated rim.
        const v = 0.025
        const a0 = q(a, r - v, s * 0.153),
          a1 = q(a, r + v, s * 0.153)
        const b0 = q(b, r - v, s * 0.153),
          b1 = q(b, r + v, s * 0.153)
        ring(a0, a1, b1, b0, c, 1.65)
      }
      const center = point(0, 0, s * 0.108)
      ring(center, q(a, R, s * 0.108), q(b, R, s * 0.108), center, '731729', 0.46)
    }
  }
  function ring(a, b, c, d, col, em) {
    quad(a, b, c, d, col, 'white', em)
  }
  const shape = [
    [-0.93, 0.56],
    [-0.43, 0.46],
    [0.02, 0.13],
    [0.42, 0.39],
    [0.93, 0.54],
    [0.55, 0.22],
    [0.32, -0.1],
    [0.09, -0.2],
    [0.31, -0.75],
    [0.01, -0.48],
    [-0.33, -0.76],
    [-0.11, -0.15],
    [-0.52, 0.02],
    [-0.68, 0.27],
    [-0.93, 0.56],
  ]
  for (const d of [-0.17, 0.17]) {
    for (let j = 1; j < shape.length; j++) {
      const a = point(...shape[j - 1], d),
        b = point(...shape[j], d)
      cable(a, b, 0.049, 0, 'ff5432', 1, 7)
      const l = 0.041
      box(d, a[1], a[2] - 2.31, l * 2, l * 2, l * 2, 'ff6d3b', 1.55)
      const dx = b[1] - a[1],
        dz = b[2] - a[2],
        len = Math.hypot(dx, dz)
      const side = (p, k) => [p[0] + Math.sign(d) * 0.051, p[1] - (k * dz) / len, p[2] + (k * dx) / len]
      ring(side(a, 0.034), side(a, -0.034), side(b, -0.034), side(b, 0.034), 'ffb560', 1.92)
    }
  }
  lights.push([[-21.66, y, 2.31], 'ff4325', 6.2])
  for (let i = 0; i < 3; i++)
    cable([-22, 4.6 + i * 0.081, 5.1], [-11, 4.8, 5.05], 0.026, 0.57 + i * 0.08, iron)
}

export function hydrant({ frame, cable }, x, z) {
  const { p, box } = frame(x, z)
  const red = 'd73222'
  for (const [a, b, r, col] of [
    [0.13, 0.28, 0.226, iron],
    [0.26, 0.88, 0.16, red],
    [0.82, 0.91, 0.21, red],
    [0.91, 0.99, 0.16, red],
    [0.99, 1.052, 0.12, red],
    [1.05, 1.14, 0.053, iron],
  ]) {
    cable(p(0, a, 0), p(0, b, 0), r, 0, col, 1, 12)
    box(0, b, 0, r * 1.5, 0.023, r * 1.5, col)
  }
  for (const d of [-1, 1]) {
    cable(p(0, 0.65, 0), p(0.254 * d, 0.65, 0), 0.101, 0, red, 1, 10)
    cable(p(0.242 * d, 0.65, 0), p(0.296 * d, 0.65, 0), 0.114, 0, iron, 1, 10)
    box(0.302 * d, 0.65, 0, 0.046, 0.149, 0.146, 'a09480')
    cable(p(0, 0.6, 0.145), p(0.26 * d, 0.69, 0), 0.009, 0.231, iron, 8)
  }
}
export function facadeDetails({ box, p }, w, cable) {
  const a = w - 0.26
  box(a, 2.11, 0.38, 0.164, 4.22, 0.139, '3b3740')
  box(a, 2.21, 0.48, 0.41, 0.69, 0.18, '877471')
  for (let j = 0; j < 5; j++) box(a, 2.03 + j * 0.052, 0.577, 0.28, 0.018, 0.02, iron)
  box(a, 2.38, 0.584, 0.18, 0.066, 0.022, 'e2b955')
  for (let i = 0; i < 3; i++)
    cable(p(a - 0.14 * i, 2.55, 0.54), p(a - 0.14 * i, 3.01, 0.6), 0.025, 0, iron, 1)
  for (let j = 0; j < 2; j++) {
    const y = 4.35 + j * 0.21
    cable(p(0.1, y, 0.64), p(w - 0.05, y, 0.65), 0.048, 0, j ? '514244' : 'b0a492', 1)
    for (let s = 0; s < w; s += 1.52) box(s, y, 0.64, 0.058, 0.17, 0.17, iron)
  }
  for (let y of [6, 13, 19, 25, 34, 41]) {
    cable(p(0.06, y, 0.19), p(1.59, y + rr() * 0.5, 0.16), 0.036, 0.28, iron, 7)
    if (rr() < 0.45) continue
    for (let j = 0; j < 6; j++) {
      box(0.86, y - 1 + j * 0.16, 0.03, 1.49, 0.063, 0.17, '756965')
    }
    box(0.27, y - 0.66, 0.25, 0.078, 0.99, 0.08, iron)
  }
  for (let j = 0; j < 4; j++) {
    const height = 6 + rr() * 28
    const y = height > 16.8 && height < 18.9 ? height + 2.2 : height
    cable(p(0.05, y, 0.56), p(w - 0.25, y + 0.32, 0.59), 0.015, 0.56, iron, 11)
  }
}
