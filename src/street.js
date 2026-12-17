import map from '../data/streets.json'
import { hydrant } from './props.js'
export function cab({ frame, cable, quad }, x, z, dir, n, alongZ = false) {
  const { box, p, panel, blade } = frame(x, z, alongZ ? 0 : dir, alongZ ? dir : 0)
  const red = 'd82037',
    dark = '131626',
    silver = 'd6c8b7'
  box(0, 0.51, 0, 4.66, 0.55, 1.77, red)
  box(0, 0.83, 0, 4.53, 0.19, 1.73, red)
  box(-0.69, 0.935, 0, 3, 0.055, 1.75, red)
  const win = '233444'
  for (let side of [-1, 1]) {
    box(0, 0.58, side * 0.9, 4.58, 0.076, 0.023, dark)
    box(0, 0.87, side * 0.88, 4.48, 0.041, 0.02, silver)
    const k = side * 0.84,
      l = side * 0.68
    quad(p(-1.56, 0.94, k), p(1.34, 0.94, k), p(0.69, 1.52, l), p(-0.98, 1.52, l), win)
    for (const [a, b] of [
      [-1.56, -0.98],
      [-0.23, -0.22],
      [1.34, 0.69],
    ])
      cable(p(a, 0.94, k), p(b, 1.53, l), 0.054, 0, silver, 1)
    for (const dx of [-1.49, 1.48]) {
      const wheel = (s, r, col) =>
        cable(p(dx, 0.36, side * s), p(dx, 0.36, side * (s + 0.17)), r, 0, col, 1, 20)
      for (let j = 0; j < 20; j++) {
        const a = (j * Math.PI) / 10,
          b = a + Math.PI / 10
        for (let [dist, r, col] of [
          [0.925, 0.37, dark],
          [0.936, 0.229, '958989'],
          [0.945, 0.148, '31303a'],
          [0.95, 0.078, silver],
        ]) {
          const ctr = p(dx, 0.36, side * dist)
          quad(
            ctr,
            p(dx + r * Math.cos(a), 0.36 + r * Math.sin(a), side * dist),
            p(dx + r * Math.cos(b), 0.36 + r * Math.sin(b), side * dist),
            ctr,
            col,
          )
        }
      }
      wheel(0.75, 0.365, dark)
    }
    box(0.97, 1, side * 0.97, 0.2, 0.12, 0.23, red)
    for (let dx of [-1, 0.02]) box(dx, 0.812, side * 0.905, 0.19, 0.041, 0.04, silver)
    for (let dx of [-1.25, -0.25, 1.12]) box(dx, 0.65, side * 0.893, 0.016, 0.51, 0.02, dark)
    if (side > 0) panel(0.41, 0.674, 0.922, 0.59, 0.29, 'ffffff', 'door')
    else
      quad(
        p(0.705, 0.529, -0.922),
        p(0.115, 0.529, -0.922),
        p(0.115, 0.819, -0.922),
        p(0.705, 0.819, -0.922),
        'ffffff',
        'door',
      )
    const badge = (side > 0 ? 'plate' : 'rear') + n
    blade(side * 2.369, 0.565, 0, 0.54, 0.162, badge, 0.4, side)
    box(side * 2.348, 0.892, 0, 0.042, 0.029, 1.64, silver)
    if (side < 0) {
      box(-2.354, 0.738, 0, 0.03, 0.075, 0.27, silver)
      box(-2.375, 0.738, 0, 0.03, 0.044, 0.19, dark)
    }
    box(side * 2.33, 0.38, 0, 0.13, 0.14, 1.83, dark)
    box(side * 2.33, 0.47, 0, 0.14, 0.038, 1.85, silver)
    box(side * 2.334, 0.586, 0, 0.043, 0.16, 0.52, side > 0 ? 'fff0d2' : 'ed9920')
    for (let dz of [-0.64, 0.64]) {
      box(side * 2.337, 0.72, dz, 0.05, 0.18, 0.44, side > 0 ? 'fff1bf' : 'ff3822', 1.53)
      box(side * 2.338, 0.57, dz, 0.05, 0.069, 0.43, 'fa6328', 1.06)
      for (let j = 0; j < 4; j++)
        box(side * 2.367, 0.72, dz - 0.145 + 0.092 * j, 0.016, 0.184, 0.008, red)
    }
  }
  for (let [a, b] of [
    [-1.56, -0.98],
    [1.34, 0.69],
  ])
    quad(p(a, 0.94, -0.84), p(a, 0.94, 0.84), p(b, 1.52, 0.68), p(b, 1.52, -0.68), win)
  box(-0.145, 1.545, 0, 1.82, 0.095, 1.42, silver)
  box(-0.15, 1.7, 0, 0.25, 0.23, 0.52, 'ffe8ba', 1.23)
  for (let i of [-1, 1]) blade(-0.15 + i * 0.131, 1.7, 0, 0.51, 0.225, 'taxi', 1.35, i)
  for (let i = 0; i < 4; i++) box(2.34, 0.633 + 0.05 * i, 0, 0.03, 0.024, 0.76, dark)
}
export function street(pen, r) {
  const { frame, cable, layer } = pen
  const { box } = frame(0, 0)
  const pole = '322d39'
  layer('Kowloon · street context')
  for (const { name, path } of map.roads) {
    if (/美安街|西九龍走廊/.test(name)) continue
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        [xx, zz] = path[j]
      const dx = xx - x,
        dz = zz - z,
        len = Math.hypot(dx, dz)
      if (len < 1) continue
      const f = frame(x, z, dx / len, dz / len)
      for (let t = 0; t < len; t += 4.8) {
        const [a, , b] = f.p(t, 0, 0)
        if (Math.hypot(a, b) > 163 || (Math.abs(b) < 8 && Math.abs(a) < 47)) continue
        f.box(t, 0.014, 0, 2.16, 0.011, 0.119, 'ddcdb7')
        for (let side of [-1, 1]) f.box(t, 0.012, side * 3.7, 4.79, 0.008, 0.118, 'cba854')
      }
    }
  }
  layer('Mei On · utilities')
  for (let [x, z] of [
    [-26.9, -5.12],
    [8.2, 3.61],
    [36, -5.11],
  ])
    hydrant(pen, x, z)
  for (let i = 0; i < 13; i++) {
    const x = -33 + i * 5.3,
      z = i % 2 ? -6.94 : 5.3
    if (i % 4 === 0) continue
    const sampled = 6.7 + r() ** 2 * 18
    const y = i === 5 ? sampled + 2.7 : sampled
    for (let j = 0; j < 2 + r() * 4; j++)
      cable(
        [x, y + j * 0.1, z],
        [x - 5 + r() * 10, y + 1.2, -z - 1.67],
        0.013 + r() * 0.024,
        0.7 + r() * 1.77,
        pole,
        18,
        4,
      )
  }
  for (let s of [-1, 1]) {
    let edge = s > 0 ? 3.23 : -4.75
    layer('Mei On · pavements')
    box(2.86, 0.064, edge + s * 1.25, 75.84, 0.128, 2.5, '777280')
    for (let i = 0; i < 76; i++) {
      let x = -34.54 + i
      box(x, 0.09, edge, 0.981, 0.18, 0.27, i % 4 === 0 ? '948686' : 'aaa093')
      for (let j = 0; j < 4; j++)
        box(x, 0.133, edge + s * (0.44 + j * 0.596), 0.98, 0.022, 0.582, r() > 0.5 ? '8e8380' : '9e948e')
    }
    for (let f of [0.31, 0.5]) box(2.77, 0.012, edge - s * f, 74.9, 0.014, 0.09, 'eaae47')
    for (let x of [-31, -15, 2, 17, 34]) {
      for (let i = 0; i < 10; i++)
        box(x + i * 0.073, 0.016, edge - s * 0.645, 0.042, 0.013, 0.31, '302833')
    }
    layer('Mei On · lamps')
    for (let x of s > 0 ? [-32, -6, 21, 39] : [-23, 5, 31]) {
      const z = edge + s * 0.39
      cable([x, 0.16, z], [x, 5.96, z], 0.067, 0, pole, 1, 8)
      box(x, 0.54, z, 0.22, 0.92, 0.21, pole)
      cable([x, 5.74, z], [x, 6.35, z - s * 1.3], 0.058, 0, pole, 1)
      box(x, 6.33, z - s * 1.52, 0.44, 0.13, 1.08, pole)
      box(x, 6.249, z - s * 1.52, 0.37, 0.06, 0.91, 'ffdaa4', 1.67)
      if (x === -32 || x === 31) {
        const f = frame(x, z, 0, x === -32 ? 1 : -1)
        f.box(0, 2.51, 0, 1.69, 0.59, 0.105, pole)
        f.panel(0, 2.51, 0.058, 1.64, 0.55, 'ffffff', 'street', 0.34)
      }
    }
    layer('Mei On · shop supplies')
    for (let i = 0; i < 15; i++) {
      let x = -34 + r() * 73,
        z = edge + s * (0.52 + r() * 0.56)
      if (i % 3 === 0) {
        box(x, 0.64, z, 0.64, 0.99, 0.61, '235956')
        for (let k of [-1, 1]) {
          box(x + k * 0.24, 0.64, z, 0.035, 0.99, 0.641, '316c61')
          box(x, 0.85, z + k * 0.32, 0.23, 0.26, 0.025, 'cbccb5')
          box(x, 0.852, z + k * 0.338, 0.195, 0.19, 0.018, '325553')
          box(x + k * 0.27, 0.206, z, 0.13, 0.16, 0.56, '241d29')
        }
        box(x, 1.15, z, 0.69, 0.084, 0.66, '3d8573')
        box(x, 0.75, z + 0.31, 0.21, 0.26, 0.02, 'ead9b8')
      } else
        for (let j = 0; j < 1 + r() * 3; j++) {
          x += 0.11 * r() - 0.06
          box(x, 0.313 + j * 0.334, z, 0.69, 0.317, 0.46, i % 2 ? 'bc8758' : 'e1d6b8')
          box(x, 0.313 + j * 0.334, z, 0.105, 0.331, 0.465, i % 2 ? 'd59b58' : 'cf5737')
        }
    }
    for (let x of [-34, -33, -28, -26, 36, 37, 38, 39]) {
      let z = edge + s * 0.23
      box(x, 0.55, z, 0.113, 0.86, 0.12, 'aa2735')
      for (let h of [0.61, 0.85]) box(x, h, z, 0.12, 0.099, 0.129, 'e4d9c0')
    }
  }
  layer('Mei On · markings')
  for (let x of [-37.1, 42]) {
    for (let i = 0; i < 8; i++) box(x, 0.009, -3.95 + i * 0.9, 2.09, 0.01, 0.44, 'ebc362')
  }
  for (let i = 0; i < 9; i++) box(-33 + i * 8, 0.008, -0.76, 2.2, 0.01, 0.11, 'd1c4b0')
  for (const [x, z] of [
    [-25.6, -0.75],
    [-3, 1.31],
    [24, -2.03],
  ]) {
    box(x, 0.012, z, 0.83, 0.019, 0.83, '282635')
    for (let j = 0; j < 16; j++) box(x - 0.39 + j * 0.052, 0.027, z, 0.027, 0.008, 0.76, '685661')
    for (let j = 0; j < 9; j++) box(x, 0.031, z - 0.388 + j * 0.097, 0.79, 0.006, 0.028, '554652')
  }
  for (let i = 0; i < 390; i++) {
    const x = -33 + r() * 72,
      z = -4.55 + r() * 7.4
    if (Math.abs(z + 0.7) > 2.1)
      box(x, 0.027, z, 0.025 + r() * 0.175, 0.008, 0.035 + r() * 0.082, r() > 0.5 ? 'ba8b6d' : 'dbceaf')
  }
  layer('Mei On · taxis')
  cab(pen, -12, 1.61, -1, 0)
  cab(pen, 18, -3.08, 1, 1)
  cab(pen, 29, 1.74, -1, 2)
}
