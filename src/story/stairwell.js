import { roomRange } from './floors.js'
// Guest floors use the same portal and signage, with individual service notices.
const steel = '252934',
  brass = 'c89663',
  rust = '964532'
const facing = [0, Math.PI, 0],
  flat = [-Math.PI / 2, 0, 0]
const floorColors = ['963b32', '4d705f', '8d673c', '325a6b', '8b463b']
const notices = ['月租續期', '更換床單', '房間清潔', '洗衣服務', '寄存行李']
const texts = ['請洽大堂', '逢星期三', '請掛門牌', '晚間送回', '憑票領取']
export function backLanding(s, k, y) {
  const { box, line, artPrint, print, pot, curve, r } = s
  const x = 0.289
  // Old fluted glazing, steel transom, opening vent and security grille.
  box(x, y + 1.417, 12.481, 1.329, 1.951, 0.085, steel)
  print(
    x,
    y + 1.413,
    12.431,
    1.221,
    1.839,
    facing,
    (g, t) => {
      const bg = g.createLinearGradient(0, 0, 0, 768)
      bg.addColorStop(0, '#e2f2ee')
      bg.addColorStop(0.54, k === 2 ? '#c0d0c8' : '#ffecd5')
      bg.addColorStop(1, '#9cb3b6')
      g.fillStyle = bg
      g.fillRect(0, 0, 768, 768)
      for (let j = 0; j < 12; j++) {
        const top = 285 + 220 * r()
        g.fillStyle = j % 2 ? '#7080915b' : '#6d889579'
        g.fillRect(j * 69, top, 79, 699)
        for (let i = 0; i < 5; i++) {
          g.fillStyle = '#ffe6c85a'
          g.fillRect(j * 69 + 16, top + i * 67 + 20, 29, 32)
        }
      }
      for (let j = 0; j < 112; j++) {
        g.fillStyle = j % 4 ? '#71868f35' : '#fff1d87a'
        g.fillRect(j * 7, 0, 3, 768)
      }
      for (let j = 0; j < 380; j++) {
        g.fillStyle = j % 3 ? '#3e4c511f' : '#ffecd42b'
        g.fillRect(r() * 768, r() * 768, r() * 6, r() * 78)
      }
    },
    true,
  )
  for (let i = -1; i <= 1; i++) {
    box(x + i * 0.477, y + 1.41, 12.404, 0.031, 1.86, 0.057, steel)
    box(x, y + 1.41 + i * 0.576, 12.402, 1.266, 0.035, 0.062, '384644')
  }
  for (let i = -3; i <= 3; i++) {
    const xx = x + i * 0.163
    line([xx, y + 0.503, 12.344], [xx, y + 2.318, 12.344], 0.009, steel)
    for (let j = 0; j < 3; j++) {
      const yy = y + 0.855 + j * 0.55
      curve(
        [
          [xx, yy - 0.172, 12.34],
          [xx - 0.056, yy, 12.34],
          [xx, yy + 0.157, 12.34],
          [xx + 0.056, yy, 12.34],
          [xx, yy - 0.172, 12.34],
        ],
        0.006,
        '484033',
      )
    }
  }
  box(x, y + 0.483, 12.304, 1.424, 0.085, 0.349, '9a8a79', undefined, 7)
  for (let j = 0; j < 3; j++)
    box(x, y + 2.062 + j * 0.099, 12.302, 1.242, 0.112, 0.018, '6c898a', [-0.74, 0, 0])
  for (let j = 0; j < 2; j++) {
    const xx = -0.572 + j * 0.111
    line(
      [xx, y - (k === 4 ? 2 : 0), 12.293],
      [xx, y + (k === 0 ? 4.41 : k === 4 ? 3.484 : 2.968), 12.293],
      0.043,
      j ? rust : '5e716d',
    )
    for (const dy of [0.47, 1.76, 2.54]) pot(xx, y + dy, 12.293, 0.053, 0.053, 0.056, brass)
  }
  box(-1.18, y + 1.47, 12.439, 0.915, 1.124, 0.105, steel)
  print(
    -1.18,
    y + 1.47,
    12.378,
    0.862,
    1.076,
    facing,
    (g, t) => {
      g.fillStyle = '#' + floorColors[k]
      g.fillRect(0, 0, 768, 768)
      g.strokeStyle = '#e9d4aa'
      g.lineWidth = 6
      g.strokeRect(18, 19, 732, 728)
      t('美 安 旅 館', 384, 99, 76, '#f6dba2', 'serif')
      t(5 - k + 'F', 380, 351, 381, '#f9ddab')
      t('↓   落 樓   →', 371, 642, 96, '#ffe8b2')
      for (let j = 0; j < 181; j++) {
        g.fillStyle = '#463f4377'
        g.fillRect(r() * 768, r() * 768, r() * 25, r() * 5)
      }
    },
    true,
  )
  for (const d of [-1, 1])
    for (const e of [-1, 1])
      box(-1.18 + d * 0.398, y + 1.47 + e * 0.504, 12.359, 0.016, 0.017, 0.017, steel)
  // Housekeeping slips and paper tape near the landing window.
  for (let i = 0; i < 3; i++) {
    const z = 11.471 + 0.319 * i
    print(
      1.054,
      y + 1.299 + i * 0.143,
      z,
      0.273,
      0.391,
      [0.109 - 0.081 * i, -Math.PI / 2, 0],
      (g, t) => {
        g.fillStyle = i === 0 ? '#cfc2a7' : i === 2 ? '#c68463' : '#b4bfb1'
        g.fillRect(0, 0, 768, 768)
        t([notices[k], '停 水 通 告', '美 安 旅 館'][i], 384, 105, 143, '#411f31', 'serif')
        for (let j = 0; j < 7; j++) {
          g.fillStyle = '#474049'
          g.fillRect(60, 221 + j * 46, 533 + r() * 134, 16)
        }
        t([texts[k], '星期四', '夜間請輕聲'][i], 384, 646, 103, '#843023')
      },
    )
    box(1.045, y + 1.476 + i * 0.143, z, 0.014, 0.051, 0.105, '9d865d')
  }
  if (k === 3) artPrint(0, -1.854, y + 1.472, 11.813, 0.794, 0.859, [0.041, Math.PI / 2, 0], '!a79584')
  for (let i = 0; i < 7; i++) {
    const z = 11.427 + r() * 0.624
    box(-0.8 + r() * 1.53, y + 0.005 + i * 0.001, z, 0.13, 0.003, 0.067, i % 2 ? '9e8c72' : '676154', [
      0,
      3 * r(),
      0,
    ])
  }
  // Objects confined to the ledges outside the running lane.
  for (let i = 0; i < (k % 3) + 1; i++) {
    const xx = 0.561 - i * 0.157
    pot(xx, y + 0.627, 12.259, 0.043, 0.049, 0.213, i % 2 ? '465953' : '724430')
    pot(xx, y + 0.759, 12.259, 0.019, 0.043, 0.051, brass)
    pot(xx, y + 0.807, 12.259, 0.02, 0.019, 0.046, steel)
  }
}
export function guestFloorSign(s, floor, x, y, z) {
  s.box(x, y + 1.677, z - 0.032, 0.917, 0.543, 0.052, steel)
  s.print(
    x,
    y + 1.677,
    z,
    0.878,
    0.501,
    [0, 0, 0],
    (g, t) => {
      g.fillStyle = '#193939'
      g.fillRect(0, 0, 768, 768)
      g.strokeStyle = '#dfba7c'
      g.lineWidth = 7
      g.strokeRect(15, 21, 738, 726)
      t('美 安 旅 館', 384, 139, 120, '#f0c888', 'serif')
      g.fillStyle = '#d9b77e'
      g.fillRect(61, 243, 646, 5)
      t(roomRange(floor), 384, 425, 225, '#fff2c7')
      t('客 房    /    ROOMS', 384, 638, 91, '#d7c7ac')
    },
    true,
  )
}
export function floorLanding(s, k, y) {
  const { box, tag, oval, line, curve, pot } = s
  const x = 0.36
  const c = '215756'
  for (let d of [-1, 1]) {
    box(x + d * 0.609, y + 1.13, 7.123, 0.085, 2.293, 0.126, steel)
    box(x + d * 0.538, y + 1.16, 7.163, 0.042, 2.131, 0.026, brass)
  }
  box(x, y + 2.254, 7.163, 1.231, 0.077, 0.147, steel)
  box(x, y + 1.073, 7.11, 1.102, 2.143, 0.108, c)
  guestFloorSign(s, 5 - k, x, y, 7.279)
  box(x, y + 2.056, 7.193, 0.83, 0.041, 0.138, '251f2d')
  box(x, y + 2.032, 7.23, 0.711, 0.018, 0.056, '!ffdfac')
  for (let j = 0; j < 14; j++) box(x, y + 0.303 + 0.054 * j, 7.185, 0.813, 0.027, 0.038, '433b39')
  for (const d of [-1, 1]) {
    box(x + d * 0.432, y + 1.126, 7.22, 0.022, 2.027, 0.036, steel)
    for (let j = 0; j < 6; j++)
      line(
        [x + d * 0.422, y + 0.144 + j * 0.322, 7.221],
        [x + d * 0.234, y + 0.445 + j * 0.322, 7.221],
        0.009,
        steel,
      )
  }
  box(x - 0.34, y + 1.144, 7.212, 0.142, 0.231, 0.059, '493629')
  oval(x - 0.337, y + 1.182, 7.26, 0.052, 0.052, 0.056, brass)
  tag(-1.151, y + 1.021, 7.104, 0.768, 0.208, [0, 0, 0], '←  出口  EXIT', '#185c53', '#e1ffca', true)
  for (let i = 0; i < 3; i++) {
    const xx = -0.658 - i * 0.16
    box(xx, y + 2.241, 7.169, 0.153, 0.278, 0.172, '53625e')
    box(xx, y + 2.282, 7.262, 0.118, 0.076, 0.011, steel)
    for (let j = 0; j < 3; j++)
      box(xx - 0.034 + j * 0.034, y + 2.287, 7.274, 0.014, 0.022, 0.017, j === 1 ? '!f88b57' : brass)
    curve(
      [
        [xx, y + 2.354, 7.189],
        [xx, y + 2.481, 7.16],
        [-0.463, y + 2.575, 7.18],
        [0.871, y + 2.561, 7.145],
      ],
      0.012,
      inkColor(i),
    )
  }
  if (k === 1 || k === 4) {
    for (let j = 0; j < (k % 3) + 1; j++) {
      const xx = 0.71 - 0.032 * j
      box(xx, y + 0.129 + j * 0.25, 7.402, 0.396, 0.247, 0.377, 'a17f57')
      box(xx, y + 0.129 + j * 0.25, 7.594, 0.093, 0.239, 0.008, 'c5a770')
      tag(xx + 0.101, y + 0.145 + j * 0.25, 7.608, 0.089, 0.092, [0, 0, 0], '↑↑', '#dec693', '#583128')
    }
  } else if (k === 2) {
    for (let i = 0; i < 4; i++) {
      pot(0.817, y + 0.124 + i * 0.229, 7.402, 0.136, 0.116, 0.212, i % 2 ? rust : '57666a')
      pot(0.817, y + 0.237 + i * 0.229, 7.402, 0.14, 0.14, 0.018, brass)
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const a = 0.621 + i * 0.091
      line([a, y + 0.009, 7.307], [a - 0.04, y + 1.173, 7.444], 0.009, brass)
      pot(a, y + 0.526, 7.377, 0.056, 0.01, 0.887, i % 2 ? '416768' : '813638', [0.12, 0, 0])
    }
  }
}
const inkColor = (i) => ['2d2130', '76352d', '52524c'][i]
export function stairRail(s, x, at, sign) {
  const { box, line, curve } = s
  const u = x - sign * 0.604
  for (let i = 0; i <= 10; i++) {
    const t = i / 10,
      z = 8.4 + t * 2.8,
      y = at(t)
    box(u, y + 0.426, z, 0.023, 0.931, 0.024, steel)
    box(u, y + 0.132, z, 0.043, 0.061, 0.041, brass)
    if (i % 2 === 0) {
      box(x + sign * 0.654, y + 0.716, z, 0.137, 0.041, 0.045, rust)
      line([x + sign * 0.644, y + 0.716, z], [x + sign * 0.644, y + 0.911, z], 0.018, steel)
    }
  }
  for (let h of [0.219, 0.802]) line([u, at(0) + h, 8.4], [u, at(1) + h, 11.2], 0.013, steel)
  for (let xx of [u, x + sign * 0.644]) {
    curve(
      [
        [xx, at(0) + 0.794, 8.296],
        [xx, at(0) + 0.908, 8.357],
        [xx, at(0.13) + 0.91, 8.764],
        [xx, at(0.88) + 0.91, 10.864],
        [xx, at(1) + 0.912, 11.234],
        [xx, at(1) + 0.765, 11.296],
      ],
      0.036,
      rust,
    )
    line([xx, at(0) + 0.941, 8.4], [xx, at(1) + 0.941, 11.2], 0.006, 'cf8a5e')
  }
}
