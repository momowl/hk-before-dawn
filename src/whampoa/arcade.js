import { random } from '../art.js'
const steel = '353446',
  blue = '32616a'
function shop(pen, lights, side, z, w, i) {
  const { box, panel, p } = pen.frame(side * 15.54, z, 0, side)
  const r = random(261 + i + Math.floor(z * 103))
  const closed = i === 5 || i === 7 || i === 10
  const c = i % 3 === 0 ? 'ffad6c' : i % 3 === 1 ? '83efea' : 'ff7598'
  pen.layer('黃埔花園 · 商場')
  box(0, 1.91, -0.83, w, 3.55, 1.6, steel)
  box(0, 3.89, -0.7, w, 1.02, 2.92, '536879')
  box(0, 3.51, 0.72, w, 0.17, 0.24, '293043')
  box(0, 4.42, 0.16, w, 0.091, 1.38, 'cfc0ae')
  box(0, 3.55, 0.86, w - 0.12, 0.056, 0.035, c, 0.96)
  box(w * 0.5 - 0.15, 1.8, 0.07, 0.34, 3.47, 0.69, '8b8a8d')
  if (closed) {
    panel(0, 1.46, 0.055, w - 0.5, 2.64, 'c6c3ba', 's' + (i % 8))
  } else {
    const n = 4
    for (let j = 0; j < n; j++) {
      const x = ((j - 1.5) * (w - 0.5)) / n
      panel(
        x,
        1.45,
        0.041,
        (w - 0.5) / n,
        2.55,
        j % 2 ? '48717b' : '587c85',
        'w' + ((i * 3 + j) % 16),
        -0.3,
      )
      box(x + (w - 0.5) / 8, 1.45, 0.072, 0.059, 2.65, 0.072, steel)
      if (j === 0 || j === 3)
        for (let k = 0; k < 3; k++) {
          box(x, 0.454 + k * 0.435, 0.088, w * 0.196, 0.063, 0.074, '343240')
          for (let m = 0; m < 5; m++) {
            const a = x + (m - 2) * 0.147
            box(
              a,
              0.63 + k * 0.435,
              0.125,
              0.116,
              0.245 + r() * 0.08,
              0.087,
              ['ab6863', '68969a', 'd2a881', '6b7883'][Math.floor(r() * 4)],
              0.28,
            )
          }
        }
      else box((j === 1 ? -1 : 1) * 0.106, 1.257, 0.152, 0.034, 0.413, 0.104, 'd1ae88')
    }
    box(0, 2.48, 0.222, w - 0.52, 0.044, 0.074, 'ffe8bf', 1.56)
    box(0, 0.29, 0.104, w - 0.32, 0.23, 0.18, '132433')
    lights.push([p(0, 2.57, 0.53), c, 4.25])
  }
  if (i === 3 || i === 4 || i === 8) {
    const h = 2.62
    for (let k = 0; k < 12; k++) {
      const s = w / 12,
        a = -w * 0.5 + k * s,
        color = k % 2 ? 'cebda6' : i === 3 ? 'b14d4c' : '317778'
      pen.quad(p(a, h, 0.23), p(a + s, h, 0.23), p(a + s, h - 0.35, 1.38), p(a, h - 0.35, 1.38), color)
      panel(a + s / 2, h - 0.418, 1.38, s, 0.142, color)
    }
  }
  box(0, 2.99, 0.256, w - 0.22, 0.94, 0.31, steel)
  panel(0, 2.99, 0.422, w - 0.35, 0.836, 'ffffff', 'shop' + i, closed ? 0.38 : 1.01)
  if (i % 4 === 0) {
    box(w * 0.34, 2.94, 0.99, 0.175, 1.1, 1.46, blue)
    for (let s of [-1, 1])
      pen
        .frame(side * 14.54, z + side * w * 0.34, s, 0)
        .panel(0, 2.94, 0.095, 1.35, 1, 'ffffff', 'shop' + i, 0.87)
  }
}
function lightbox(pen, x, z, u, v, w, h, id) {
  const { box, panel, p } = pen.frame(x, z, u, v)
  pen.layer('海港 · 立面燈箱')
  for (const side of [-1, 1]) {
    const a = side * (w * 0.5 - 0.24)
    box(a, 4.16 + h * 0.46, -0.4, 0.32, 8.32 + h * 0.92, 0.32, steel)
    for (let k = 0; k < 6; k++)
      pen.cable(p(a, 7.4 + (h * k) / 6, -0.4), p(a, 6.9, -3.4 - (h * k) / 13), 0.069, 0, steel, 1)
    box(side * w * 0.5, 7.36 + h * 0.5, 0.04, 0.21, h + 0.49, 0.56, steel)
    box(0, 7.36 + (side + 1) * h * 0.5, 0, w + 0.48, 0.24, 0.62, steel)
  }
  box(0, 7.36 + h / 2, -0.24, w, h, 0.43, '272c43')
  pen.quad(
    p(w * 0.5, 7.36, -0.462),
    p(-w * 0.5, 7.36, -0.462),
    p(-w * 0.5, h + 7.36, -0.462),
    p(w * 0.5, h + 7.36, -0.462),
    'ffffff',
    'lightbox' + (1 - id),
    1.14,
  )
  panel(0, 7.36 + h / 2, 0.018, w, h, 'ffffff', 'lightbox' + id, 1.28)
  for (let i = 0; i < 6; i++) box(0, 7.36 + (h * (i + 1)) / 7, 0.031, w, 0.039, 0.028, '81495d')
  for (let i = 0; i < 3; i++)
    box(
      -w * 0.5 + 0.133 + i * 0.14,
      5.75,
      0.167,
      0.054,
      3.44,
      0.08,
      ['fe4d8b', '50f8ff', 'ff89a7'][i],
      1.54,
    )
}
function palm(pen, x, z, h, r) {
  const { p, box } = pen.frame(x, z)
  box(0, 0.51, 0, 1.11, 0.8, 1.11, '92817b')
  box(0, 0.94, 0, 1.2, 0.12, 1.2, '9f9890')
  box(0, 1.01, 0, 1.05, 0.04, 1.05, '3c3c3c')
  const a = 0.14 + r() * 0.18
  pen.cable(p(0, 0.91, 0), p(a, h, 0), 0.124, 0, '55414a', 1, 7)
  for (let i = 0; i < 15; i++) {
    const phi = i * 2.4,
      len = 1.5 + r() * 1.64,
      lift = 0.52 + r() * 1.73
    const leaf = pen.frame(x + a, z, Math.cos(phi), Math.sin(phi))
    const q = (t, b = 0) =>
      leaf.p(t * len, h + Math.sin(t * 2.41) * lift - t * t * 1.53 - 0.59 * Math.abs(b), b)
    const col = ['2a5557', '365758', '1e454b', '4f6c58'][i % 4]
    for (let k = 0; k < 8; k++) {
      const t = k / 8,
        w = 0.35 * Math.sin((0.08 + t) * Math.PI)
      for (let s of [-1, 1])
        pen.quad(q(t), q(t + 0.12), q(t + 0.18, w * 0.78 * s), q(t + 0.082, w * s), col)
    }
  }
}
export function arcade(pen, lights) {
  streetscape(pen, lights)
  let id = 0
  for (let side of [-1, 1]) {
    for (let [start, end, n] of [
      [-6, 50, 9],
      [74, 149, 12],
      ...(side === 1 ? [[176, 198, 4]] : [[149, 198, 8]]),
      [220, 263, 6],
    ]) {
      const w = (end - start) / n
      for (let j = 0; j < n; j++)
        shop(pen, lights, side, start + (j + 0.5) * w, w, (id++ * 5 + Math.floor(j / 4)) % 12)
    }
  }
  lightbox(pen, -20.2, 112, 0.6, -0.8, 13, 16, 0)
  lightbox(pen, 20.7, 69, 0.8, 0.6, 10.3, 14, 1)
  lightbox(pen, -23.4, 213, -0.8, -0.6, 12, 14, 1)
  const r = random(422)
  pen.layer('紅磡道 · 棕櫚')
  for (const [x, z] of [
    [-11.71, 155],
    [-11.71, 160],
    [-11.71, 178],
    [11.7, 80],
    [11.7, 74],
    [-11.8, 37],
    [11.77, 27],
    [-11.7, 21],
    [-11.7, 15],
    [11.65, 138],
  ]) {
    palm(pen, x, z, 5.65 + r() * 3.04, r)
  }
  pen.layer('黃埔站 · 入口')
  const { box, panel, blade } = pen.frame(13.93, 167)
  for (let k = -5; k <= 5; k++) {
    box(-2.92, 2.22, k * 1.4, 0.17, 4.26, 0.115, '85918f')
    blade(-2.88, 2.08, k * 1.4, 1.396, 3.44, 'w' + (k + 8), -0.4, -1)
  }
  for (let s of [-1, 1]) {
    box(-3.1, 4.18, s * 3.89, 0.32, 0.68, 7.92, blue)
    box(-3.11, 0.41, s * 3.9, 0.4, 0.55, 7.92, steel)
    const a = pen.frame(13.93, 167 + s * 7.84, s, 0)
    a.box(0, 2.4, 0, 5.74, 4.55, 0.36, '1e3542')
    a.panel(-0.41, 3.694, 0.189, 4.66, 1.17, 'ffffff', 'station', 0.98)
    for (let i = -2; i < 3; i++) {
      a.panel(i * 1.101, 1.65, 0.19, 1.062, 2.83, '2e515f', 'w14', -0.45)
      a.box(i * 1.101, 2.844, 0.245, 1.01, 0.021, 0.056, 'fcc092', 1.29)
    }
  }
  box(0, 4.681, 0, 6.6, 0.31, 16.43, '4b7577')
  box(0, 4.48, 8.104, 6.46, 0.073, 0.155, '83ffe8', 1.26)
  panel(0, 2.746, 8.064, 5.73, 0.072, 'bcfbfc', 'white', 1.37)
  lights.push([[13.83, 3.46, 175.46], '64f5ed', 5.1])
}

// Recessed timetable, illuminated route blades and individual folded metal seats.
function shelter(pen, lights) {
  pen.layer('紅磡道 · 候車亭')
  const { box, panel, blade, p } = pen.frame(11.89, 109.7, 0, 1)
  box(0, 2.974, 0, 8.51, 0.205, 2.42, '236061')
  box(0, 2.86, 0.95, 8.32, 0.075, 0.085, 'ffdfbe', 1.31)
  for (const u of [-3.98, -1.55, 1.55, 3.98]) {
    box(u, 1.55, -0.83, 0.115, 2.81, 0.133, '3b4a51')
    pen.cable(p(u, 2.3, -0.83), p(u, 2.93, 0.64), 0.047, 0, steel, 1)
  }
  for (let j = 0; j < 7; j++) {
    const a = (j - 3) * 0.67
    box(a, 0.422, -0.22, 0.15, 0.51, 0.27, steel)
    box(a, 0.677, -0.22, 0.566, 0.074, 0.445, 'be8354')
    box(a, 0.981, -0.435, 0.566, 0.36, 0.067, 'bc704d')
  }
  box(3.91, 1.88, -0.07, 0.143, 1.94, 1.3, steel)
  blade(3.99, 1.88, -0.07, 1.23, 1.84, 'lightbox1', 0.89)
  box(-3.98, 1.94, 0.08, 0.18, 1.82, 1.41, blue)
  for (let j = 0; j < 3; j++)
    blade(-3.88, 2.48 - j * 0.48, 0.08, 1.32, 0.4, ['stop', 'bus', 'clock'][j], 0.84)
  panel(0, 2.98, 1.223, 3.43, 0.58, 'ffffff', 'bus', 1.18)
  lights.push([p(3.7, 1.88, 0), '72d6ec', 3.8])
}
// Secondary details break the even shop rhythm without impeding the bridge approaches.
function streetscape(pen, lights) {
  shelter(pen, lights)
  pen.layer('街角 · 報箱與燈柱')
  const rand = random(1226)
  for (const [s, z] of [
    [-1, 81],
    [-1, 97],
    [1, 144],
    [-1, 153],
    [-1, 22],
    [1, 47],
  ]) {
    const { box, panel } = pen.frame(s * 14.68, z, 0, s)
    for (let j = 0; j < 2; j++) {
      box(j * 0.75, 0.64, 0, 0.66, 0.97, 0.53, j === 1 ? '536b6e' : '8c5352')
      box(j * 0.75, 1.16, 0, 0.69, 0.14, 0.55, '484551')
      panel(j * 0.75, 0.915, 0.278, 0.55, 0.075, '272636')
      panel(j * 0.75, 0.64, 0.278, 0.41, 0.19, 'e7d5b9')
    }
    for (let j = 0; j < 3; j++) {
      const x = -1.32 + rand() * 0.28
      box(x, 0.31 + j * 0.297, 0.07, 0.62, 0.283, 0.52, 'ae8059')
      box(x, 0.31 + j * 0.297, 0.07, 0.11, 0.286, 0.536, 'e2c095')
    }
  }
  for (const [s, z] of [
    [1, 180],
    [-1, 92],
    [-1, 173],
    [1, 76],
  ]) {
    const { box, panel } = pen.frame(s * 14.98, z, 0, s)
    box(0, 1.68, 0.1, 1.14, 2.92, 0.65, '324852')
    box(0, 1.65, 0.454, 1, 2.61, 0.076, '17283c')
    panel(0, 2.028, 0.51, 0.93, 1.75, 'ffffff', 'lightbox' + Number(s > 0), 0.94)
    panel(0, 0.776, 0.522, 0.91, 0.44, 'ffffff', 'clock', 0.82)
  }
}
