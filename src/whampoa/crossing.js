import { cab } from '../street.js'
import data from '../../data/whampoa.json'

const steel = '3f4253',
  edge = 'c7c5b9',
  blue = '447979',
  dark = '1c2538',
  amber = 'e6a540'
import { bridges, lamps, stairs, kerb, cars } from './plan.js'
function footbridge({ frame, cable, layer }, z) {
  const { box, panel } = frame(0, z)
  const { steps, width, x, run, rise, start, pavement } = stairs
  const deck = pavement + rise
  layer('紅磡道 · 行人天橋 ' + z)
  box(0, deck - 0.35, 0, 39, 0.7, 4.1, '868693')
  box(0, deck - 0.71, 0, 38.9, 0.14, 3.2, steel)
  box(0, deck + 2.84, 0, 39.1, 0.14, 4.59, '507b7d')
  for (let s of [-1, 1]) {
    box(0, deck + 2.72, 2.24 * s, 39.1, 0.31, 0.12, blue)
    box(0, deck + 0.45, 1.99 * s, 23, 0.9, 0.11, '859697')
    box(0, deck + 1.09, 1.99 * s, 23, 0.072, 0.081, edge)
    box(0, deck - 0.28, s * 2.05, 38.9, 0.59, 0.14, blue)
    box(0, deck - 0.26, s * 2.13, 38.9, 0.073, 0.03, 'e9b77a', 0.34)
    for (let i = -5; i <= 5; i++) {
      box(i * 2.19, deck + 0.48, s * 2.052, 0.048, 0.92, 0.05, '576f78')
      box(i * 2.19, deck + 0.998, s * 1.975, 0.054, 0.22, 0.054, steel)
    }
    for (let i = -3; i <= 3; i++) box(i * 3.74, deck + 1.64, 1.92 * s, 0.135, 2.12, 0.135, blue)
    box(14.65 * s, 2.45, 0, 1.26, 4.94, 2.94, '8b8384')
    box(14.65 * s, 4.68, 0, 2.15, 0.45, 3.75, '737680')
    for (const k of [-1, 1]) box(14.65 * s, 2.1, 1.51 * k, 1.09, 2.48, 0.094, '465663')
    box(14.65 * s, 0.49, 0, 1.43, 0.71, 3.22, steel)
    for (let i = -3; i <= 3; i++) box(4 * i, deck + 2.73, 0.72 * s, 2.84, 0.09, 0.11, 'fff7cd', 1.12)
    // A real flight on each side with sloped stringers, continuous handrails and flush landings.
    const xc = x * s
    for (let j = 0; j < steps; j++) {
      const h = deck - (j * rise) / steps,
        d = start + ((j + 0.5) * run) / steps
      box(xc, h - 0.135, d, width, 0.27, run / steps + 0.01, j % 2 ? 'a59993' : '92898d')
      box(xc, h + 0.006, d + 0.132, width - 0.09, 0.018, 0.045, 'd5bb87')
    }
    for (let t of [-1, 1]) {
      const xx = xc + t * (width / 2 - 0.04)
      for (let j = 0; j <= 8; j++) {
        const h = deck - (j * rise) / 8,
          d = start + (j * run) / 8
        box(xx, h + 0.43, d, 0.068, 1.42, 0.068, steel)
      }
      for (let h of [-0.21, 0.54, 1.1])
        cable(
          [xx, deck + h, z + start],
          [xx, pavement + h, z + start + run],
          h < 0 ? 0.137 : 0.043,
          0,
          h < 0 ? blue : edge,
          1,
          7,
        )
    }
    box(xc, deck + 0.51, -2.01, width, 0.99, 0.11, blue)
    box(s * 13.94, deck + 0.54, 0, 0.13, 1.1, 4.11, steel)
    box(s * 12.65, deck + 0.003, 0.7, 2.16, 0.021, 0.32, amber)
    for (let d of [-1, 1]) box(13.95 * s, deck + 1.3, d * 1.94, 0.126, 2.66, 0.126, blue)
  }
  if (z === 121) {
    box(0, deck + 0.225, 2.12, 8.76, 1.48, 0.21, dark)
    panel(0, deck + 0.225, 2.232, 8.53, 1.4, 'ffffff', 'wha', 0.77)
    for (let j of [-1, 1]) {
      box(j * 8.22, deck - 0.82, 2.16, 5.23, 1.63, 0.165, steel)
      panel(j * 8.22, deck - 0.82, 2.253, 5.1, 1.54, 'ffffff', j < 0 ? 'road' : 'way', 0.45)
    }
  } else {
    for (const s of [-1, 1])
      frame(0, z, s, 0).panel(0, deck + 0.31, 2.17, 5.7, 1.22, 'ffffff', 'pier', 0.59)
  }
}
function bus({ frame, cable, layer, quad }) {
  layer('紅磡道 · 雙層巴士')
  const { box, p, blade } = frame(8.2, 110, 0, 1)
  const base = 'b37858',
    cream = 'e7ccb0',
    ink = '202030'
  box(0, 2.26, 0, 11.46, 3.93, 2.44, base)
  box(0, 4.23, 0, 11.17, 0.134, 2.31, 'd8c9a7')
  box(-2.24, 4.42, 0, 3.3, 0.28, 1.88, '989499')
  for (let s of [-1, 1]) {
    for (let y of [1.68, 3.32]) {
      box(0, y, s * 1.222, 11.41, 1.24, 0.04, ink)
      for (let j = -4; j <= 4; j++) {
        const x = j * 1.232
        box(x, y, 1.25 * s, 1.156, 1.011, 0.04, '2d5064', -0.24)
        box(x, y + 0.359, 1.276 * s, 1.15, 0.026, 0.05, steel)
        box(x + 0.14, y - 0.29, 1.277 * s, 0.39, 0.29, 0.02, '494056')
      }
      box(5.76 * s, y, 0, 0.07, 1.26, 2.39, ink)
      box(5.8 * s, y, 0, 0.032, 1.14, 2.23, '304352', -0.35)
    }
    box(0, 2.47, s * 1.256, 11.38, 0.42, 0.064, cream)
    box(0, 0.48, s * 1.23, 11.27, 0.085, 0.04, '971d3e')
    blade(s * 5.829, 2.479, 0, 2, 0.47, 'bus', 1.18, s)
    box(5.82 * s, 0.915, 0, 0.1, 0.14, 2.46, '87344c')
    for (let j of [-1, 1])
      box(5.83 * s, 0.72, 0.91 * j, 0.07, 0.16, 0.39, s > 0 ? 'ffe6b6' : 'ed2433', 1.43)
    for (let x of [-3.9, -2.5, 3.39]) {
      for (let [h, r, c] of [
        [1.12, 0.56, '15182a'],
        [1.36, 0.32, '968585'],
        [1.393, 0.18, '363243'],
      ]) {
        cable(p(x, 0.557, s * h), p(x, 0.557, s * (h + 0.15)), r, 0, c, 1, 16)
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8,
            b = ((i + 1) * Math.PI) / 8,
            d = s * (h + 0.151)
          const q = p(x, 0.557, d)
          // End cap for each open cylinder
          const point = (t) => p(x + r * Math.cos(t), 0.557 + r * Math.sin(t), d)
          quad(q, point(a), point(b), q, c)
        }
      }
    }
  }
}
function furniture(pen) {
  const { frame, layer, cable } = pen
  const { box } = frame(0, 0)
  layer('紅磡道 · 路燈')
  for (const z of lamps) {
    cable([0, 0, z], [0, 9.2, z], 0.092, 0, steel, 1, 8)
    box(0, 0.52, z, 0.33, 1.06, 0.35, '777888')
    for (let s of [-1, 1]) {
      cable([0, 8.84, z], [3.91 * s, 9.39, z], 0.064, 0, steel, 1)
      box(4.01 * s, 9.38, z, 1.38, 0.175, 0.38, steel)
      box(4.01 * s, 9.27, z, 1.18, 0.072, 0.32, 'ffdeab', 1.46)
    }
  }
  for (let s of [-1, 1]) {
    for (let z of [48, 71, 192]) {
      const x = (kerb(s, z) + 0.45) * s
      cable([x, 0.12, z], [x, 4.49, z], 0.081, 0, steel, 1, 9)
      const { panel } = frame(x, z)
      for (let j = 0; j < 3; j++) {
        box(x, 4.27 - j * 0.341, z, 0.41, 0.335, 0.34, dark)
        box(
          x,
          4.27 - j * 0.341,
          z + 0.18,
          0.232,
          0.204,
          0.032,
          j === (s < 0 ? 0 : 2) ? (s < 0 ? 'ff4039' : '34efa2') : '463944',
          j === (s < 0 ? 0 : 2) ? 1.88 : 0.05,
        )
        box(x, 4.406 - j * 0.341, z + 0.249, 0.35, 0.05, 0.32, steel)
      }
      box(x, 2.67, z, 2.3, 0.69, 0.085, steel)
      panel(0, 2.67, 0.049, 2.23, 0.62, 'ffffff', z === 48 ? 'takfung' : 'avenue', 0.41)
    }
    for (let z of [41, 75, 145, 177, 190]) {
      const x = (kerb(s, z) + 0.34) * s
      box(x, 0.68, z, 0.196, 1.12, 0.2, 'd84943')
      box(x, 1.03, z, 0.217, 0.159, 0.213, 'eee7d3')
    }
  }
}
export function crossing(pen) {
  const { frame, layer } = pen,
    { box } = frame(0, 0)
  layer('九龍 · 路網')
  for (const road of data.roads)
    for (let i = 1; i < road.length; i++) {
      const [x, z] = road[i - 1],
        [a, b] = road[i],
        w = Math.hypot(a - x, b - z)
      if (w < 0.1) continue
      const f = frame(x, z, (a - x) / w, (b - z) / w)
      for (let j = 2; j < w; j += 6) {
        const [px, , pz] = f.p(j, 0, 0)
        if (Math.abs(px) < 20 || Math.abs(px) > 190 || Math.abs(pz - 110) > 214) continue
        f.box(j, 0.008, 0, 2.19, 0.009, 0.12, 'c8c1bc')
      }
    }
  layer('紅磡道 · 行車線')
  for (let side of [-1, 1]) {
    for (let [lo, hi] of [
      [-81, 50],
      [68, 197],
      [217, 290],
    ]) {
      for (let z = lo; z < hi; z += 6)
        for (let lane of [3.55, 6.92]) {
          box(lane * side, 0.016, z, 0.13, 0.018, 2.85, 'e4dcca')
        }
      box(0.23 * side, 0.012, (lo + hi) / 2, 0.13, 0.012, hi - lo, 'ded7c8')
    }
    for (let [lo, hi] of [
      [-13, 51],
      [67, 150],
      [150, 197],
      [219, 280],
    ]) {
      const curb = kerb(side, (lo + hi) / 2)
      box(((curb + 17.1) / 2) * side, 0.065, (lo + hi) / 2, 17.1 - curb, 0.13, hi - lo, '696977')
      for (let d of [0.275, 0.52])
        box((curb - d) * side, 0.018, (lo + hi) / 2, 0.102, 0.014, hi - lo, 'f3b848')
      for (let i = lo; i < hi; i++) {
        box((curb + 0.085) * side, 0.086, i + 0.496, 0.19, 0.172, 0.981, i % 5 ? 'a79688' : '877879')
        const n = 5,
          step = (16.28 - curb) / n
        for (let k = 0; k < n; k++) {
          const tone = k === 1 && i % 9 !== 0 ? 'be8759' : (i + k) % 4 ? '908382' : '958a89'
          const x = (curb + 0.205 + step * k) * side
          pen.quad(
            [x, 0.143, i + 0.99],
            [x + side * (step - 0.021), 0.143, i + 0.99],
            [x + side * (step - 0.021), 0.143, i + 0.013],
            [x, 0.143, i + 0.013],
            tone,
          )
        }
        if (i % 9 === 0)
          for (let j = 0; j < 10; j++)
            box(side * (curb - 0.72), 0.017, i + 0.07 * j, 0.39, 0.023, 0.045, '272333')
      }
      for (let z = lo + 2; z + 2 < hi - 2; z += 2) {
        if ((z > 102 && z < 118) || (z > 138 && z < 148)) continue
        const x = (curb + 0.32) * side
        box(x, 0.694, z, 0.071, 1.11, 0.071, '657075')
        for (let y of [0.48, 0.79, 1.19])
          box(x, y, z + 1, 0.059, 0.05, 2.05, y > 1 ? 'a8a39a' : '5e616e')
      }
    }
  }
  for (let z of [56, 63, 202])
    for (let i = -10; i < 10; i++) box(i + 0.5, 0.021, z, 0.52, 0.021, 2.93, 'd7aa59')
  for (let z of bridges) footbridge(pen, z)
  furniture(pen)
  layer('紅磡道 · 路面補丁')
  for (let x of [-5.5, 2.6, 6.12])
    for (let z of [39, 79, 138, 161, 194]) {
      const dz = z + x * 1.3
      box(x, 0.018, dz, 0.82, 0.029, 0.89, '2f3140')
      for (let i = -5; i <= 5; i++) box(x + 0.069 * i, 0.037, dz, 0.038, 0.012, 0.801, '575569')
      for (let i = -3; i <= 3; i++) box(x, 0.045, dz + 0.112 * i, 0.79, 0.012, 0.027, '514d5a')
    }
  layer('紅磡道 · 的士')
  cars.forEach(([x, z, d], i) => cab(pen, x, z, d, i, true))
  bus(pen)
}
