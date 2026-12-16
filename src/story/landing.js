import { backLanding, floorLanding, stairRail } from './stairwell.js'
export const heights = [0, -2.955, -5.91, -8.865, -11.82, -15.8]
export const high = 0.36,
  low = -1.16,
  mid = (high + low) / 2
export const back = 11.2,
  front = 8.4
export function stairY(x, z) {
  const t = Math.max(0, Math.min(1, (z - front) / (back - front)))
  return x > mid ? t / 2 : 1 - t / 2
}
export function landing(s) {
  const { box, tag, line, group, use, print, r } = s
  const wall = 'd9b994',
    green = '326864',
    iron = '282133',
    trim = '945239',
    lamp = '!ffeeaf'
  const face = [0, Math.PI, 0]
  function opening(y, z, a, left, right, kind) {
    for (let [l, h] of [
      [left, a - 0.65],
      [a + 0.65, right],
    ]) {
      box((l + h) * 0.5, y + 1.44, z, h - l, 2.88, 0.13, wall)
      box((l + h) * 0.5, y + 0.53, z, h - l, 1.06, 0.146, green)
    }
    box(a, y + 2.574, z, 1.31, 0.61, 0.135, wall)
    for (let sign of [-1, 1]) box(a + sign * 0.635, y + 1.15, z, 0.097, 2.31, 0.211, iron)
    box(a, y + 2.27, z, 1.32, 0.09, 0.22, iron)
    const pivot = group(a - 0.59, y, z)
    use(pivot)
    const c = kind === 0 ? '77544a' : '185356'
    box(0.59, 1.12, 0, 1.18, 2.24, 0.084, c)
    for (let j of [0.45, 1.43]) {
      box(0.59, j, 0, 0.91, j === 0.45 ? 0.57 : 1.14, 0.103, kind ? '337778' : '9a7862')
    }
    for (let side of [1, -1]) {
      box(1.02, 1.01, side * 0.064, 0.13, 0.312, 0.035, iron)
      box(0.962, 1.042, side * 0.129, 0.211, 0.042, 0.092, 'e5ba72')
      if (!kind)
        tag(
          0.59,
          1.633,
          side * 0.061,
          0.409,
          0.189,
          side < 0 ? face : [0, 0, 0],
          '5 0 7',
          '#2b2030',
          '#fee3a4',
        )
      else
        for (let i = 0; i < 5; i++) box(0.59, 0.37 + i * 0.055, 0.065 * side, 0.56, 0.021, 0.041, iron)
    }
    if (kind) {
      box(0.59, 1.66, 0, 0.44, 0.495, 0.118, iron)
      box(0.59, 1.66, 0, 0.397, 0.451, 0.127, '699698')
      for (let i = -3; i <= 3; i++) {
        box(0.59 + i * 0.051, 1.66, -0.066, 0.005, 0.451, 0.005, iron)
        box(0.59, 1.66 + i * 0.055, -0.066, 0.397, 0.005, 0.005, iron)
      }
      tag(
        0.59,
        1.264,
        -0.065,
        0.52,
        0.142,
        face,
        kind === 1 ? '防煙門 常關' : '大堂  G/F',
        '#74372c',
        '#ffe2a2',
        true,
      )
      box(0.337, 2.135, -0.075, 0.426, 0.089, 0.075, iron)
      line([0.185, 2.166, -0.118], [0.468, 2.214, -0.178], 0.014, 'cab481')
      for (let j = 0; j < 21; j++) {
        const k = r()
        box(
          0.138 + r() * 0.91,
          0.167 + k * 0.13,
          -0.054,
          0.012 + r() * 0.048,
          0.009 + r() * 0.034,
          0.003,
          j % 2 ? '736351' : '937a5a',
        )
      }
    }
    use()
    return pivot
  }
  const bedroom = opening(0, 5, high, -2.44, 2.44, 0)
  box(-1.04, 1.396, 4.904, 0.58, 0.389, 0.061, trim)
  for (let i of [-1, 0, 1]) box(-1.04 + i * 0.168, 1.451, 4.852, 0.032, 0.04, 0.094, 'ce9268')
  tag(-1.05, 1.86, 4.91, 0.55, 0.201, face, '鎖 匙', '#543142', '#f1c799')
  box(0.35, 2.53, 4.831, 0.64, 0.103, 0.112, lamp)
  box(0.35, 2.628, 4.83, 0.82, 0.098, 0.26, iron)
  const stair = opening(0, 7, high, -3.1, 3.1, 1)
  const lobby = opening(heights[5], 7, low, -2.781, 1.94, 2)
  lobby.rotation.y = Math.PI
  // Swing the ground door outward from the opposite side.
  lobby.position.x = low + 0.59
  function tube(x, y, z, w) {
    box(x, y, z, w + 0.14, 0.12, 0.18, iron)
    box(x, y - 0.051, z, w, 0.074, 0.141, '!c4ffdc')
  }
  for (let s of [-1, 1]) {
    box(s * 3.1, 1.46, 6, 0.125, 2.93, 2, wall)
    box(s * 3.02, 0.589, 6, 0.042, 1.178, 2, green)
    box(s * 2.73, 1.451, 5, 0.63, 2.91, 0.11, green)
    for (let i = 0; i < 3; i++)
      line([s * 2.83, 0, 5.89 + i * 0.15], [s * 2.83, 2.96, 5.89 + i * 0.15], 0.052, trim)
  }
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 5; j++)
      box(
        -2.94 + i * 0.42,
        -0.048,
        5.21 + j * 0.4,
        0.412,
        0.096,
        0.397,
        (i + j) % 2 ? '767078' : 'cec0a7',
      )
  box(0, 2.94, 6, 6.25, 0.092, 2.06, green)
  tube(0.27, 2.78, 6, 1.46)
  tag(high, 2.573, 6.898, 0.98, 0.259, face, '出口  EXIT', '#14554f', '#d2fed9', true)
  tag(-1.46, 1.62, 6.912, 0.87, 0.42, face, '美 安 旅 館', '#e2c398', '#4a292f')
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      box(1.52 + i * 0.367, 1.02 + j * 0.29, 6.831, 0.359, 0.28, 0.23, i === 1 ? '8e392c' : 'a5422f')
      box(1.52 + i * 0.367, 1.08 + j * 0.29, 6.705, 0.254, 0.039, 0.031, iron)
    }
  // Worn notices and pipe brackets make the shared landing distinct from the flat.
  print(-1.46, 1.148, 6.91, 0.501, 0.439, face, (g, t) => {
    g.fillStyle = '#ebce9d'
    g.fillRect(0, 0, 768, 768)
    t('住 客 通 告', 384, 150, 111, '#b24736')
    g.fillStyle = '#6a4745'
    for (let j = 0; j < 9; j++) g.fillRect(67, 273 + j * 41, 560 + r() * 115, 18)
    t('美安旅館', 531, 694, 57, '#b24736')
  })
  for (let k = 0; k < 6; k++) {
    const y = heights[k],
      dy = k === 0 ? 2.96 : heights[k - 1] - y
    for (const x of [-1.94, 1.14]) {
      box(x, y + dy / 2, 9.81, 0.13, dy, 5.63, k % 2 ? 'f1d9b9' : 'dedccc', undefined, 4)
      box(x, y + 0.56, 9.81, 0.145, 1.12, 5.63, k % 2 ? '306363' : '4e7267')
      box(x, y + 1.142, 9.81, 0.169, 0.06, 5.63, iron)
    }
    box(mid, y + dy / 2, 12.612, 3.18, dy, 0.16, 'dad6bd', undefined, 4)
    box(mid, y + 0.52, 12.518, 3.18, 1.04, 0.05, green)
    box(mid, y - 0.085, 7.705, 3.1, 0.17, 1.42, '968487')
    if (k === 0) box(mid, y + 2.9, 9.74, 3.18, 0.109, 5.65, green)
    if (k > 0 && k < 5) {
      box(mid, y + dy / 2, 7, 3.16, dy, 0.13, green)
      floorLanding(s, k, y)
    }
    tag(
      k === 5 ? 0.38 : -1.15,
      y + 1.65,
      7.16,
      0.56,
      0.59,
      [0, 0, 0],
      k === 5 ? 'G' : String(5 - k),
      '#e9cba1',
      '#342735',
    )
    if (k === 5) {
      box(mid, y - 0.09, 10.41, 3.1, 0.18, 4.25, green)
      tag(low, y + 2.546, 7.104, 1.07, 0.26, [0, 0, 0], '美安街  出口', '#09483f', '#d6ffe2', true)
      break
    }
    const h = (y - heights[k + 1]) / 2
    box(mid, y - h - 0.082, 11.889, 3.04, 0.164, 1.4, 'ab9483')
    backLanding(s, k, y - h)
    for (let j = 0; j < 3; j++) {
      const yy = y - h + 2.671 + j * 0.055
      s.curve(
        [
          [-1.87, yy, 11.353],
          [-1.483, yy - 0.019, 11.372],
          [-0.472, yy - 0.103, 11.312],
          [0.68, yy - 0.021, 11.43],
          [1.078, yy, 11.41],
        ],
        0.011,
        j === 2 ? trim : iron,
      )
    }
    for (let j = 0; j < 3; j++) {
      const z = 8.02 - j * 0.238
      box(mid, y - 0.197, z, 3.044, 0.047, 0.056, iron)
    }
    for (let j = 0; j < 6; j++) {
      box(mid, y - h + 0.007, 11.27 + j * 0.213, 3, 0.008, 0.009, iron)
      box(mid, y + 0.007, 7.19 + j * 0.213, 3, 0.008, 0.009, iron)
    }
    tube(0.36, y - h + 2.64, 11.99, 1.13)
    tube(-1.07, y - 0.189, 7.56, 1.02)
    for (const sign of [-1, 1]) {
      const x = sign > 0 ? high : low,
        at = (t) => (sign > 0 ? y - t * h : y - 2 * h + t * h)
      for (let j = 0; j < 10; j++) {
        const z = front + (j + 0.5) * 0.28,
          level = at((j + 0.5) / 10)
        box(x + sign * 0.054, level - 0.113, z, 1.373, 0.226, 0.282, j % 2 ? '93877e' : '9e9485')
        box(x + sign * 0.054, level + 0.002, z - 0.115 * sign, 1.356, 0.009, 0.041, 'd9aa60')
        for (let n = 0; n < 2; n++)
          box(x + sign * 0.05, level + 0.002, z - sign * (0.08 - 0.016 * n), 1.207, 0.006, 0.006, iron)
        box(x + sign * 0.054, level - 0.037, z - 0.141 * sign, 1.36, 0.066, 0.008, '585a5b')
        for (let j = 0; j < 5; j++) {
          box(
            x - sign * 0.402 + r() * 0.908,
            level + 0.009,
            z - 0.112 * sign,
            0.02 + r() * 0.085,
            0.004,
            0.026,
            '796858',
          )
        }
      }
      stairRail(s, x, at, sign)
    }
  }
  const y = heights[5]
  box(low, y - 0.065, 3.5, 2.52, 0.13, 7.05, '957364')
  box(low, y + 2.96, 3.5, 2.56, 0.18, 7, green)
  for (let sign of [-1, 1]) {
    box(low + sign * 1.24, y + 1.47, 3.5, 0.13, 2.94, 7, wall)
    box(low + sign * 1.22, y + 0.61, 3.5, 0.143, 1.22, 7, green)
    for (let j = 0; j < 14; j++)
      box(low + sign * 1.109, y + 1.3, 0.21 + j * 0.484, 0.098, 2.6, 0.058, trim)
  }
  tube(low, y + 2.68, 4.94, 1.74)
  tag(low, y + 2.41, 0.131, 1.74, 0.31, [0, 0, 0], '美 安 街', '#182539', '#ffffbc', true)
  return { bedroom, stair, lobby }
}
