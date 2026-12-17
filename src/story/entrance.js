import { roomRange } from './floors.js'
import { gate } from '../hotel.js'
import { home } from './workshop.js'
import { heights, low } from './landing.js'

// The street-facing side of the same hallway, in 507's local coordinates.
export const threshold = home[2] - gate.z
export function entrance(s) {
  const { box, tag, print, line, use, group } = s
  const Z = threshold,
    Y = heights[5],
    ink = '1d202a',
    teal = '265057',
    brass = 'd49b61',
    tube = '!ffbd6b'
  const out = [0, Math.PI, 0]
  // Worn terrazzo field with an inset border and a key return shelf.
  for (let side of [-1, 1]) {
    for (let x of [0.713, 0.764]) box(low + side * x, Y + 0.004, 3.5, 0.021, 0.005, 6.99, brass)
    box(low + side * 1.022, Y + 0.121, 3.5, 0.081, 0.228, 7.0, ink)
    box(low + side * 1.027, Y + 1.214, 3.5, 0.112, 0.075, 7, brass)
    box(low + side * 1.033, Y + 2.459, 3.5, 0.157, 0.153, 7, teal)
    for (let z of [1.28, 3.25, 5.22]) {
      box(low + side * 1.024, Y + 2.081, z, 0.148, 0.381, 0.168, ink)
      box(low + side * 0.961, Y + 2.081, z, 0.079, 0.296, 0.12, tube)
    }
  }
  const left = [0, Math.PI / 2, 0],
    right = [0, -Math.PI / 2, 0]
  box(low - 0.993, Y + 1.537, 2.47, 0.139, 1.204, 1.512, ink)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 4; j++) {
      const h = Y + 1.104 + i * 0.215,
        z = 2.47 + (j - 1.5) * 0.344
      box(low - 0.921, h, z, 0.074, 0.19, 0.325, (i + j) % 3 ? '864139' : '693e38')
      box(low - 0.882, h + 0.036, z, 0.014, 0.032, 0.245, ink)
      box(low - 0.878, h - 0.025, z, 0.014, 0.031, 0.058, brass)
      if ((i + 2 * j) % 5 === 1)
        box(low - 0.859, h + 0.041, z, 0.046, 0.014, 0.192, 'e1cbae', [0, 0, 0.36])
    }
  }
  box(low + 0.991, Y + 1.559, 3.847, 0.102, 1.265, 1.221, ink)
  print(low + 0.932, Y + 1.559, 3.847, 1.125, 1.173, right, (g, t) => {
    g.fillStyle = '#dcc498'
    g.fillRect(0, 0, 768, 768)
    g.fillStyle = '#622827'
    g.fillRect(22, 20, 724, 153)
    t('美 安 旅 館', 383, 94, 109, '#fff2ce', 'serif')
    for (let i = 0; i < 5; i++) {
      t(5 - i + '樓', 105, 248 + i * 94, 49, '#983d28')
      t(roomRange(5 - i), 455, 248 + i * 94, 51, '#352933')
      g.fillStyle = '#976344'
      g.fillRect(39, 288 + i * 94, 690, 3)
    }
    t('請 交 回 房 匙', 384, 712, 48, '#802a20')
  })
  tag(low - 0.92, Y + 2.262, 2.47, 1.397, 0.167, left, '住 客 信 箱   /   MAIL', '#26403d', '#f5da98')
  box(low, Y + 0.01, 1.025, 1.381, 0.018, 0.871, '582e34')
  for (let i = 0; i < 11; i++) box(low, Y + 0.02, 0.624 + i * 0.079, 1.26, 0.004, 0.015, 'bd775a')
  const shell = group(low, Y, Z)
  use(shell)
  // The arch and its two returns are part of the actual street facade.
  // Only the interior casing and the swinging leaf live on this side.
  for (const sign of [-1, 1]) {
    box(sign * 0.629, 1.157, 0, 0.093, 2.32, 0.168, ink)
    box(sign * 0.908, 1.304, 0.104, 0.496, 2.609, 0.084, teal)
    box(sign * 0.677, 1.135, 0.177, 0.034, 2.273, 0.027, brass)
  }
  box(0, 2.596, 0.104, 2.361, 0.67, 0.132, teal)
  tag(0, 2.501, 0.176, 1.321, 0.243, [0, 0, 0], '美 安 街   EXIT', '#183c3d', '#f4d996', true)
  // Bronze grille with open panes. The lobby is visible even with the leaf shut.
  const door = group(-0.58, 0, 0)
  use(door)
  for (const x of [0.062, 1.098]) box(x, 1.132, 0, 0.124, 2.264, 0.096, teal)
  box(0.58, 0.371, 0, 0.956, 0.742, 0.084, teal)
  box(0.58, 0.374, 0, 0.819, 0.561, 0.106, ink)
  for (let j = 0; j < 9; j++) box(0.228 + j * 0.088, 0.374, 0, 0.053, 0.514, 0.119, '604332')
  for (const y of [0.789, 1.307, 2.197]) box(0.58, y, 0, 0.984, 0.092, 0.095, teal)
  for (let i = 0; i < 5; i++) box(0.203 + i * 0.188, 1.48, 0, 0.018, 1.39, 0.034, brass)
  for (const d of [-1, 1]) {
    tag(
      0.58,
      1.275,
      0.056 * d,
      0.59,
      0.202,
      d < 0 ? out : [0, 0, 0],
      d < 0 ? '美安旅館' : '美安街',
      '#5b2627',
      '#ffe4a8',
      true,
    )
    const a = 0.121 * d
    line([1.047, 0.867, a], [1.047, 1.312, a], 0.022, brass)
    for (const h of [0.867, 1.312]) line([1.047, h, 0], [1.047, h, a], 0.022, brass)
  }
  use()
  s.finish()
  return door
}
