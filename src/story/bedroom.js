import { trade } from './trade.js'
import * as T from 'three'
const wood = '5a504a',
  oak = 'a19078',
  iron = '292039',
  gold = 'edb874',
  cream = 'f9d5a1',
  green = '246067'
const right = [0, -Math.PI / 2, 0],
  left = [0, Math.PI / 2, 0],
  flat = [-Math.PI / 2, 0, 0]
export function room(s) {
  const { box, oval, pot, line, tag, print, r, add, group, use } = s
  const choose = (a) => a[Math.floor(r() * a.length)]
  const covers = ['a2483e', 'dec690', '2b6975', '373047', '6e4360', 'b58055']
  for (let i = 0; i < 24; i++) {
    const x = -2.3 + i * 0.2
    for (let j = 0; j < 4; j++) {
      const z = (i % 2) * 0.7 - 0.75 + j * 1.7
      const a = Math.max(0, z - 0.847),
        b = Math.min(5, z + 0.847)
      if (b > a)
        box(
          x,
          -0.055,
          (a + b) / 2,
          0.2001,
          0.11,
          b - a,
          choose(['6b6961', '787065', '646161', '776b61']),
        )
    }
  }
  box(-2.45, 1.48, 2.5, 0.1, 2.97, 5, 'dbedeb', undefined, 4)
  box(2.45, 1.48, 2.5, 0.1, 2.97, 5, 'c3d1c8', undefined, 2)
  box(0, 2.96, 2.5, 4.9, 0.1, 5, 'f1e3d8', undefined, 2)
  for (const k of [-1, 1]) {
    box(k * 1.715, 1.45, 0, 1.39, 2.91, 0.12, 'd3e8e1', [0, k > 0 ? Math.PI : 0, 0], 4)
    box(k * 2.386, 0.36, 2.5, 0.045, 0.72, 5, '374f59')
    for (const y of [0.12, 0.74, 2.81]) box(k * 2.37, y, 2.5, 0.075, 0.071, 5, wood)
    for (let j = 0; j < 16; j++) box(k * 2.35, 0.39, 0.17 + j * 0.31, 0.028, 0.57, 0.026, '4c6365')
  }
  box(0, 0.39, 0, 2.06, 0.78, 0.12, 'abbab8', undefined, 4)
  box(0, 2.69, 0, 2.06, 0.48, 0.12, 'b08c7c')
  box(0, 0.8, 0.1, 2.33, 0.082, 0.35, 'cdeaea', undefined, 7)
  for (let i of [-1, 1]) {
    box(i * 1.037, 1.63, 0.074, 0.086, 1.77, 0.144, wood)
    box(i * 0.54, 1.62, 0.034, 0.041, 1.67, 0.06, green)
  }
  box(0, 2.15, 0.07, 2.12, 0.05, 0.081, green)
  // Gathered linen, folded hems and tiebacks.
  line([-1.62, 2.72, 0.24], [1.62, 2.72, 0.24], 0.023, gold)
  for (let k of [-1, 1]) {
    const curtain = new T.PlaneGeometry(1, 1, 64, 24),
      v = curtain.attributes.position
    for (let j = 0; j < v.count; j++) {
      const u = v.getX(j) + 0.5,
        t = v.getY(j) + 0.5
      const gather = Math.exp(-((t - 0.4) ** 2) * 22) * (k < 0 ? 0.48 : 0.92)
      const fold = Math.sin(u * 35 + t * 2) + 0.27 * Math.sin(u * 54 - t * 2)
      v.setXYZ(
        j,
        k * (1.34 + (u - 0.5) * (0.95 - 0.64 * gather) - 0.26 * t - (k < 0 ? 0.22 * (1 - t) : 0)),
        0.12 + t * 2.57 + (0.066 * fold + 0.047 * Math.sin(u * 11)) * (1 - t),
        0.24 + fold * (0.1 - 0.066 * gather) + 0.09 * Math.sin(8 * t),
      )
    }
    curtain.computeVertexNormals()
    s.worn(curtain, 1, 0, 0, 0, k > 0 ? 'c1d4d4' : 'dde4c8')
    if (k === 1) line([k * 1.47, 1.15, 0.29], [k * 1.06, 1.13, 0.3], 0.018, wood)
    for (let i = 0; i < 8; i++) pot(k * (0.64 + i * 0.118), 2.695, 0.25, 0.024, 0.024, 0.08, gold)
  }
  // Bed, pillows and a quilt draping over the edges.
  box(-1.53, 0.235, 3.08, 1.61, 0.38, 2.16, wood)
  box(-1.53, 0.45, 3.08, 1.49, 0.232, 2.13, 'ada796', undefined, 6)
  box(-1.53, 0.69, 4.18, 1.67, 1.27, 0.1, '693947')
  for (let i = 0; i < 9; i++) box(-2.22 + i * 0.17, 0.99, 4.11, 0.14, 0.56, 0.064, wood)
  function cushion(x, y, z, w, h, d, rot, c) {
    const g = new T.SphereGeometry(1, 60, 40),
      p = g.attributes.position
    const v = (n) => Math.sign(n) * Math.pow(Math.abs(n), 0.48)
    for (let j = 0; j < p.count; j++) {
      const a = v(p.getX(j)),
        b = v(p.getY(j)),
        e = v(p.getZ(j))
      const tuck =
        0.096 * Math.sin(24 * a + 4 * e) * Math.pow(Math.abs(e), 3) +
        0.072 * Math.sin(18 * e + 9 * a) * Math.abs(a)
      const hollow = 0.294 * Math.exp(-3 * (a * a + e * e))
      p.setXYZ(j, w * a * (1 + 0.024 * Math.sin(9 * e)), h * b * (1 + tuck - hollow), d * e)
    }
    g.computeVertexNormals()
    s.worn(g, 2, x, y, z, c, rot)
  }
  cushion(-1.731, 0.856, 3.921, 0.474, 0.112, 0.304, [-0.96, 0.07, -0.056], 'aabcc2')
  cushion(-1.281, 0.704, 3.636, 0.449, 0.136, 0.287, [-0.23, 0.263, 0.013], 'cecbbc')
  const blanket = new T.PlaneGeometry(1, 1, 74, 52),
    v = blanket.attributes.position
  for (let j = 0; j < v.count; j++) {
    const u = v.getX(j) * 2.05,
      z = v.getY(j) * 1.65,
      fold = 0.054 * Math.sin(15 * u - 4 * z) + 0.029 * Math.sin(9 * u + 7 * z)
    v.setXYZ(
      j,
      Math.tanh(u * 1.74) * 0.905,
      0.707 +
        fold +
        0.025 * Math.sin(u * 7 + z * 4) -
        Math.max(0, Math.abs(u) - 0.825) ** 1.23 * 2.9 -
        Math.max(0, -z - 0.74) * 1.86,
      z + 0.043 * Math.sin(6 * u) + 0.04 * fold,
    )
  }
  blanket.computeVertexNormals()
  s.worn(blanket, 2, -1.52, 0, 2.64, 'c7d4e3')
  cushion(-1.529, 0.75, 3.264, 0.804, 0.092, 0.105, [0.16, -0.06, -0.05], '909c9d')
  box(0.28, 0.011, 2.85, 1.59, 0.018, 2.48, '3f494d', undefined, 6)
  for (let i = 0; i < 22; i++) {
    box(0.28, 0.024, 1.69 + i * 0.11, 1.57, 0.006, i % 5 ? 0.009 : 0.046, i % 3 ? wood : '6f6760')
    for (let k of [-1, 1]) box(0.28 + k * 0.72, 0.024, 1.69 + i * 0.11, 0.041, 0.007, 0.106, '72695f')
  }
  function plant(x, y, z, size) {
    pot(x, y + size * 0.17, z, size * 0.21, size * 0.14, size * 0.34, 'b65234')
    pot(x, y + size * 0.34, z, size * 0.224, size * 0.224, size * 0.046, 'f49459')
    for (let i = 0; i < 6; i++) {
      const t = i * 2.39,
        l = size * (0.3 + r() * 0.57),
        dx = Math.cos(t),
        dz = Math.sin(t)
      line(
        [x, y + size * 0.3, z],
        [x + dx * l * 0.49, y + size * 0.32 + l * 0.74, z + dz * l * 0.49],
        0.007,
        green,
      )
      oval(
        x + dx * l * 0.5,
        y + size * 0.32 + l * 0.8,
        z + dz * l * 0.5,
        l * 0.19,
        l * 0.37,
        l * 0.047,
        choose(['245651', '65935f', 'a4aa62']),
        [0, -t, -0.88],
      )
    }
  }
  plant(0.728, 0.85, 0.15, 0.37)
  // Bedside table and phone.
  box(-1.79, 0.37, 1.315, 1.07, 0.73, 0.71, wood)
  box(-1.79, 0.754, 1.315, 1.14, 0.06, 0.753, 'fff9ed', undefined, 7)
  for (let j = 0; j < 3; j++) {
    box(
      -1.79,
      0.145 + j * 0.209,
      1.682 + (j === 1 ? 0.066 : 0),
      0.94,
      0.183,
      0.045,
      'd1b998',
      undefined,
      7,
    )
    box(-1.79, 0.15 + j * 0.209, 1.716 + (j === 1 ? 0.066 : 0), 0.128, 0.026, 0.067, gold)
  }
  pot(-1.83, 1.05, 1.2, 0.025, 0.025, 0.54, iron)
  pot(-1.83, 0.82, 1.2, 0.129, 0.154, 0.07, iron)
  s.worn(
    new T.CylinderGeometry(0.139, 0.236, 0.279, 22),
    2,
    -1.83,
    1.319,
    1.2,
    'cdc6ad',
    [0.085, 0, -0.091],
  )
  pot(-1.83, 1.177, 1.2, 0.237, 0.239, 0.022, wood)
  const phone = group(-1.48, 0.815, 1.47)
  use(phone)
  phone.rotation.y = 1.206
  box(0, 0, 0, 0.148, 0.035, 0.257, iron)
  print(
    0,
    0.021,
    0,
    0.133,
    0.231,
    flat,
    (g, t) => {
      g.fillStyle = '#163243'
      g.fillRect(0, 0, 768, 768)
      t('06:17', 384, 227, 210, '#f4deaa')
      t('美安旅館', 384, 499, 138, '#ff654f')
    },
    true,
  )
  use()
  // The removable worktop sits on the hotel desk.
  box(1.914, 0.78, 1.56, 0.912, 0.092, 2.33, 'fff7ea', undefined, 7)
  for (let x of [1.54, 2.29]) for (let z of [0.51, 2.6]) box(x, 0.39, z, 0.077, 0.78, 0.084, iron)
  box(2.28, 1.74, 1.59, 0.094, 1.54, 2.28, wood)
  box(2.211, 1.74, 1.59, 0.057, 1.42, 2.16, 'fdebd8', undefined, 7)
  box(2.06, 2.52, 1.56, 0.6, 0.069, 2.33, wood)
  box(1.97, 1.278, 1.354, 0.039, 0.911, 0.039, iron)
  box(1.833, 1.71, 1.354, 0.304, 0.035, 0.048, iron)
  pot(1.68, 1.63, 1.354, 0.053, 0.165, 0.158, '15646b')
  pot(1.68, 1.54, 1.354, 0.158, 0.158, 0.026, '!bafff0')
  trade(s)
  // Printed travel poster, records, wardrobe.
  print(-2.387, 1.86, 2.69, 1.32, 1.671, left, (g, t) => {
    g.fillStyle = '#ac9e85'
    g.fillRect(0, 0, 768, 768)
    g.fillStyle = '#163952'
    g.fillRect(23, 21, 722, 718)
    g.fillStyle = '#ed6345'
    g.beginPath()
    g.arc(486, 287, 170, 0, 7)
    g.fill()
    for (let j = 0; j < 32; j++) {
      g.fillStyle = j % 2 ? '#367c80' : '#519092'
      g.fillRect(27 + j * 22, 333 + r() * 151, 24, 134)
    }
    t('渡 海', 234, 145, 138, '#ffdfab', 'serif')
    t('K O W L O O N', 380, 683, 56, '#ffe1ab')
    g.fillStyle = '#d8c3925e'
    for (let j = 0; j < 450; j++) g.fillRect(r() * 768, r() * 768, 1 + r() * 12, r() * 2 + 1)
    g.fillRect(0, 382, 768, 3)
    g.fillRect(382, 0, 3, 768)
  })
  for (let d of [-1, 1])
    for (let k of [-1, 1])
      box(-2.376, 1.86 + d * 0.79, 2.69 + k * 0.598, 0.012, 0.069, 0.21, 'afa488', [0.74 * d * k, 0, 0])
  for (let i = 0; i < 2; i++) {
    pot(-2.376, 1.88 + i * 0.43, 3.69, 0.216, 0.216, 0.052, iron, [0, 0, Math.PI / 2])
    pot(-2.34, 1.88 + i * 0.43, 3.69, 0.067, 0.067, 0.04, i ? gold : 'ee6951', [0, 0, Math.PI / 2])
  }
  box(2.076, 1.18, 3.48, 0.644, 2.36, 1.211, 'e6ded3', undefined, 7)
  for (let j = 0; j < 2; j++) {
    box(1.738, 1.225, 3.185 + 0.591 * j, 0.04, 2.13, 0.562, 'dfc7ac', undefined, 7)
    for (let i = 0; i < 9; i++) box(1.696, 1.809 + i * 0.047, 3.185 + 0.591 * j, 0.06, 0.024, 0.432, oak)
    box(1.674, 1.16, 3.414 + j * 0.128, 0.075, 0.185, 0.026, gold)
  }
  const keys = group(-1.04, 1.36, 4.87)
  use(keys)
  pot(0, 0.07, 0, 0.056, 0.056, 0.022, gold, [Math.PI / 2, 0, 0])
  box(0, -0.017, 0, 0.038, 0.162, 0.029, gold)
  box(0.036, -0.065, 0, 0.062, 0.044, 0.027, gold)
  box(-0.096, -0.025, 0, 0.094, 0.199, 0.025, 'da332a')
  tag(-0.096, -0.032, -0.014, 0.082, 0.127, [0, Math.PI, 0], '507', '#b3261b', '#ffdda4', true)
  use()
  return keys
}
