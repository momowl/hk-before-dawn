import { hall, neighbours } from './floors.js'
const steel = '2e2530',
  brass = 'ae814e',
  dark = '3b2d30',
  cream = 'ddc5a8',
  green = '30635e'
const front = [0, 0, 0],
  back = [0, Math.PI, 0],
  left = [0, Math.PI / 2, 0],
  right = [0, -Math.PI / 2, 0]
const floor = [-Math.PI / 2, 0, 0]

// Closed rooms have real jambs, raised panels, transoms, hardware and thresholds.
// Author in the door's own axes so both rows read correctly from the walkway.
function guestDoor(s, room) {
  const { box, tag, print, line, oval, pot, group, use } = s
  const { x, z, number, wood, side, detail } = room
  const portal = group(x, 0, z)
  portal.name = 'Room ' + number
  portal.rotation.y = side === 1 ? 0 : Math.PI
  use(portal)
  box(0, 1.2, 0.082, 1.18, 2.4, 0.036, steel)
  box(0, 1.103, 0.107, 1.026, 2.172, 0.042, wood, undefined, 5)
  for (const sign of [-1, 1]) {
    box(0.56 * sign, 1.192, 0.128, 0.094, 2.384, 0.143, dark)
    box(0.608 * sign, 1.206, 0.173, 0.024, 2.412, 0.048, brass)
    box(sign * 0.442, 1.091, 0.134, 0.019, 2.046, 0.017, '9f7552')
  }
  box(0, 2.38, 0.137, 1.243, 0.086, 0.145, dark)
  box(0, 2.266, 0.112, 1.02, 0.117, 0.034, number === 505 || number === 502 ? '!e29d5b' : '4a5956')
  for (let n = -4; n <= 4; n++) box(n * 0.107, 2.266, 0.14, 0.018, 0.126, 0.021, steel)
  for (const h of [0.098, 0.814, 2.093]) box(0, h, 0.134, 0.886, 0.021, 0.022, '966845')
  box(0, 1.447, 0.133, 0.806, 1.146, 0.014, wood, undefined, 5)
  box(0, 0.452, 0.134, 0.827, 0.493, 0.026, dark)
  for (let j = 0; j < 8; j++) box(0, 0.261 + j * 0.055, 0.156, 0.776, 0.031, 0.042, wood, [-0.26, 0, 0])
  box(0.379, 1.038, 0.161, 0.108, 0.234, 0.042, steel)
  line([0.363, 1.064, 0.172], [0.363, 1.064, 0.234], 0.026, brass)
  line([0.367, 1.064, 0.23], [0.219, 1.064, 0.23], 0.024, 'e2b677')
  oval(0, 1.455, 0.147, 0.022, 0.022, 0.012, brass)
  oval(0, 1.455, 0.156, 0.012, 0.012, 0.009, steel)
  box(0, 1.726, 0.168, 0.463, 0.227, 0.032, brass)
  tag(
    0,
    1.726,
    0.186,
    0.435,
    0.208,
    front,
    String(number).split('').join(' '),
    '#25222b',
    '#ffe1a3',
    true,
  )
  for (const h of [0.31, 1.161, 1.944]) box(-0.509, h, 0.175, 0.028, 0.102, 0.034, brass)
  box(0, 0.019, 0.128, 1.046, 0.035, 0.211, 'ad8056')
  box(0, 0.008, 0.405, 0.846, 0.016, 0.381, number % 2 ? '623b34' : '515954')
  for (let i = 0; i < 8; i++) box(0, 0.017, 0.259 + 0.041 * i, 0.783, 0.004, 0.011, '926849')
  if (detail === 'quiet') {
    line([0.304, 1.068, 0.243], [0.241, 0.937, 0.245], 0.006, cream)
    line([0.304, 1.068, 0.243], [0.366, 0.937, 0.245], 0.006, cream)
    tag(0.302, 0.849, 0.245, 0.154, 0.209, front, '請勿打擾', '#751e22', '#ffecb2', true)
  } else if (detail === 'newspaper') {
    print(-0.098, 0.025, 0.394, 0.321, 0.233, floor, (g, t) => {
      g.fillStyle = '#d7c59b'
      g.fillRect(0, 0, 768, 768)
      t('九 龍 早 報', 384, 127, 148, '#722f25', 'serif')
      g.fillStyle = '#372d2b'
      g.fillRect(41, 217, 686, 12)
      g.fillRect(43, 269, 293, 211)
      for (let i = 0; i < 12; i++) g.fillRect(i < 7 ? 377 : 43, 267 + i * 39, i < 7 ? 350 : 684, 12)
    })
  } else {
    box(-0.394, 0.046, 0.301, 0.355, 0.051, 0.202, '6b392c')
    for (const d of [-1, 1]) {
      pot(-0.401 + 0.078 * d, 0.123, 0.301, 0.052, 0.045, 0.113, cream)
      pot(-0.401 + 0.078 * d, 0.184, 0.301, 0.041, 0.041, 0.005, '522e22')
    }
  }
  use()
}

// One continuous L-shaped guest wing behind the light well, reached from the
// fifth floor foyer next to the protected stair core.
export function corridor(s) {
  const { box, line, tag, print } = s
  const { west, east, core, end, near, far, axis, elbow } = hall
  function slab(x0, x1, z0, z1) {
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0
    box(x, -0.055, z, w, 0.107, d, '968376')
    box(x, 2.941, z, w, 0.101, d, 'a39986', undefined, 4)
    const nx = Math.round(w / 0.428),
      nz = Math.round(d / 0.428)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        box(
          x0 + ((i + 0.5) * w) / nx,
          -0.022,
          z0 + ((j + 0.5) * d) / nz,
          w / nx - 0.008,
          0.044,
          d / nz - 0.008,
          (i + j) % 2 ? '746e6c' : 'bdb098',
        )
      }
  }
  slab(west, east, 5, 7)
  slab(core, east, 7, far)
  slab(east, end, near, far)
  function wall(x, z, width, vertical = false) {
    const pane = (y, h, d, c, tile) =>
      box(x, y, z, vertical ? d : width, h, vertical ? width : d, c, undefined, tile)
    pane(1.45, 2.91, 0.129, cream, 4)
    pane(0.555, 1.111, 0.143, green)
    pane(1.116, 0.042, 0.174, dark)
    pane(0.075, 0.15, 0.185, steel)
    pane(2.784, 0.123, 0.169, '735342')
  }
  for (const [a, b] of [
    [west, -2.44],
    [2.44, east],
  ])
    wall((a + b) / 2, 5, b - a)
  wall(west, 6, 2, true)
  wall(east, (5 + near) / 2, near - 5, true)
  wall(core, (7 + far) / 2, far - 7, true)
  wall((east + end) / 2, near, end - east)
  wall((core + end) / 2, far, end - core)
  wall(end, axis, far - near, true)
  for (const room of neighbours) guestDoor(s, room)

  // Fixed number beside the door remains visible when 507 swings out.
  tag(1.286, 1.624, 5.099, 0.39, 0.193, front, '5 0 7', '#2c2230', '#ffdda4', true)
  box(1.278, 1.344, 5.119, 0.111, 0.215, 0.093, steel)
  box(1.278, 1.342, 5.179, 0.052, 0.063, 0.034, brass)
  box(1.284, 1.185, 5.106, 0.198, 0.036, 0.056, '743533')
  tag(0.263, 2.637, 5.104, 1.289, 0.22, front, '美 安 旅 館    5 F', '#17413e', '#f4e0ac', true)
  tag(-1.495, 1.679, 6.895, 0.884, 0.405, back, '美 安 旅 館', '#dac49e', '#512d2b')
  tag(-1.443, 1.335, 6.892, 0.901, 0.188, back, '508   →', '#273e3c', '#ffe1ab', true)
  tag(elbow, 2.445, 7.067, 1.526, 0.267, back, '←  501 – 506', '#193b3b', '#ffe1a5', true)
  box(elbow, 2.446, 7.129, 1.61, 0.321, 0.104, dark)
  tag(elbow, 2.445, 7.188, 1.523, 0.269, front, '507 · 508    ←', '#193b3b', '#ffe1a5', true)
  tag(2.49, 1.644, far - 0.107, 1.347, 0.306, back, '←  501 – 506', '#193b3b', '#ffdf9e', true)
  tag(
    core + 0.109,
    1.685,
    11.544,
    1.519,
    0.287,
    left,
    '507 · 508    →   出口',
    '#193b3b',
    '#ffdf9e',
    true,
  )
  for (const x of [1.868, 2.862]) line([x, 2.586, 7.131], [x, 2.94, 7.131], 0.017, steel)

  // Brass-bordered runner and service conduit follow the turn.
  const runner = (x, z, w, d) => {
    box(x, 0.004, z, w, 0.007, d, '602f32')
    for (const sign of [-1, 1])
      for (const j of [0.051, 0.101]) {
        if (w > d) box(x, 0.009, z + sign * (d / 2 - j), w, 0.003, 0.014, 'b68c58')
        else box(x + sign * (w / 2 - j), 0.009, z, 0.014, 0.003, d, 'ba8f5c')
      }
  }
  runner(elbow, 8.55, 1.011, 4.87)
  runner(7.079, axis, 10.393, 1.032)
  for (const h of [2.503, 2.582]) {
    line([1.346, h, 7.113], [1.346, h, 12.49], 0.027, '724b40')
    line([1.346, h, 12.487], [end - 0.089, h, 12.487], 0.027, '724b40')
  }
  for (const x of [3.911, 6.322, 8.854, 11.354]) {
    box(x, 2.832, axis, 0.213, 0.116, 1.011, steel)
    box(x, 2.771, axis, 0.141, 0.058, 0.951, x === 8.854 ? '!e6bd84' : '!c6edda')
    if (x < 5) continue
    for (const z of [near + 0.136, far - 0.136]) {
      box(x - 0.986, 2.108, z, 0.171, 0.33, 0.141, steel)
      box(x - 0.986, 2.115, z + (z < axis ? 0.082 : -0.082), 0.111, 0.24, 0.073, '!ffcb78')
    }
  }
  for (const [x, z] of [
    [-0.26, 6.068],
    [elbow, 9.072],
    [elbow, 11.49],
  ]) {
    box(x, 2.78, z, 1.46, 0.132, 0.218, steel)
    box(x, 2.704, z, 1.349, 0.057, 0.123, '!c8eee3')
  }
  // Frosted louvres on the two short walls catch light from the air shafts.
  function screen(x, z, k) {
    box(x, 1.73, z, 0.135, 1.669, 1.416, dark)
    box(x + k * 0.082, 1.74, z, 0.068, 1.542, 1.275, k === 1 ? '!bfdbce' : '!ffcf91')
    for (let i = -3; i <= 3; i++) box(x + k * 0.145, 1.74, z + i * 0.183, 0.051, 1.591, 0.023, steel)
    for (let i = -5; i <= 5; i++)
      box(x + k * 0.153, 1.72 + i * 0.136, z, 0.069, 0.033, 1.319, '6c5542', [-0.165, 0, 0])
    box(x + k * 0.145, 0.929, z, 0.256, 0.087, 1.484, cream)
  }
  screen(west + 0.094, 6.02, 1)
  screen(end - 0.096, axis, -1)
  for (let j = 0; j < 3; j++) {
    const x = core + 0.137 + 0.069 * j
    line([x, 0.02, 7.63], [x, 2.9, 7.63], 0.029, j === 1 ? brass : '61483a')
  }
  print(east - 0.103, 1.612, 8.697, 0.92, 0.624, right, (g, t) => {
    g.fillStyle = '#e5cca0'
    g.fillRect(0, 0, 768, 768)
    t('美 安 旅 館    5 F', 384, 110, 97, '#652f2a')
    g.fillStyle = '#254b48'
    g.fillRect(64, 212, 640, 6)
    t('501  –  506   →', 384, 359, 125, '#254b48')
    t('←   507  ·  508', 384, 552, 125, '#254b48')
    t('客 房    /    G U E S T    R O O M S', 384, 693, 35, '#843426')
  })
}
