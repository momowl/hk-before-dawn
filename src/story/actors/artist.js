import * as T from 'three'
import { paint, tau } from './paint.js'
const dark = '191427',
  plum = '362138',
  aubergine = '512940',
  pink = 'b94d60',
  teal = '48c9c3'

// A swept cornea spans the original rim, rising under the upper lid.
// Radii, lashes and liner follow the upturned shape of the drawing.
function eyes({ add, stroke, oval }, s) {
  const ink = '1b1120'
  const centre = 0.313
  const zAt = (x, y) => 1.398 - 0.28 * (x - centre) - 1.42 * (x - centre) ** 2 - 1.94 * (y - 7.025) ** 2
  const point = (u, t, d = 0) => {
    const x = 0.116 + 0.418 * u,
      arch = Math.sin(Math.PI * u)
    const y = 6.951 + 0.135 * u + arch * (0.106 * t - 0.083 * (1 - t))
    return [s * x, y, zAt(x, y) + d]
  }
  const arc = (t, d) => Array.from({ length: 14 }, (_, j) => point(j / 13, t, d))
  const strokeArc = (t, d, w, c) => stroke(arc(t, d), w, c, 0.68)
  const grid = [],
    index = [],
    n = 34,
    m = 12
  for (let j = 0; j <= m; j++)
    for (let k = 0; k <= n; k++) {
      grid.push(...point(k / n, j / m))
      const a = j * (n + 1) + k
      if (j < m && k < n) {
        const tri = [a, a + 1, a + n + 2, a, a + n + 2, a + n + 1]
        index.push(...(s > 0 ? tri : tri.reverse()))
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(grid, 3))
  geo.setIndex(index)
  add(geo, 'ffebdb')
  for (const [r, hue, d] of [
    [0.097, ink, 0.004],
    [0.082, '296270', 0.008],
    [0.063, '50858a', 0.012],
    [0.049, ink, 0.015],
  ]) {
    const verts = [],
      idx = []
    for (let j = 0; j < 40; j++) {
      const x = 0.31 + Math.cos((tau * j) / 40) * r,
        y = 7.025 + Math.sin((tau * j) / 40) * r
      verts.push(s * x, y, zAt(x, y) + d)
      idx.push(40, ...(s > 0 ? [j, (j + 1) % 40] : [(j + 1) % 40, j]))
    }
    verts.push(s * 0.31, 7.025, zAt(0.31, 7.025) + d + 0.007)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    g.setIndex(idx)
    add(g, hue)
  }
  strokeArc(1, 0.001, [0.002, 0.032, 0.046, 0.064, 0.026], '7e3c50')
  strokeArc(1, 0.032, [0.009, 0.014, 0.026, 0.039, 0.009], ink)
  strokeArc(0, 0.009, [0.003, 0.011, 0.022, 0.023, 0.007], ink)
  strokeArc(-0.18, 0, [0.002, 0.013, 0.009, 0.001], 'ae575d')
  for (let i = 0; i < 5; i++) {
    const p = point(0.62 + i * 0.069, 1, 0.029)
    stroke(
      [
        p,
        [p[0] + s * 0.062, p[1] + 0.045, p[2]],
        [p[0] + s * (0.095 + i * 0.006), p[1] + 0.091 - i * 0.007, p[2] - 0.029],
      ],
      [0.021, 0.016, 0.001],
      ink,
      0.4,
    )
  }
  oval([s * 0.31 - 0.024, 7.069, zAt(0.31 - s * 0.024, 7.069) + 0.03], [0.023, 0.019, 0.008], 'ffefcd')
  oval([s * 0.31 + 0.021, 6.992, zAt(0.31 + s * 0.021, 6.992) + 0.025], [0.01, 0.008, 0.004], '94f6de')
  stroke(
    [
      [s * 0.097, 7.167, 1.406],
      [s * 0.23, 7.227, 1.405],
      [s * 0.381, 7.253, 1.343],
      [s * 0.557, 7.201, 1.158],
    ],
    [0.006, 0.027, 0.025, 0.003],
    plum,
    0.46,
  )
}

function doubleBuns({ surface, stroke, oval }) {
  surface(
    54,
    21,
    (u, v) => {
      const a = tau * u,
        c = Math.cos(a),
        t = 0.002 + (1.694 - 0.683 * c + 0.045 * Math.sin(a * 7)) * (1 - v)
      return [
        0.787 * Math.sin(a) * Math.sin(t),
        7.02 + 1.211 * Math.cos(t),
        0.507 + 1.054 * c * Math.sin(t),
      ]
    },
    dark,
  )
  for (const s of [-1, 1]) {
    const side = (path) => path.map(([x, y, z]) => [s * x, y, z])
    const sweep = (path, r, c, f = 0.6) => stroke(side(path), r, c, f)
    const x0 = 0.83 * s,
      y0 = 7.845 - 0.042 * s,
      z0 = 0.314
    oval([x0, y0, z0], [0.415, 0.457, 0.51], plum, [0.04, 0, -s * 0.35], 28)
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * tau
      const lock = []
      for (let j = 0; j <= 12; j++) {
        const t = j / 12,
          theta = a + 0.93 * t
        lock.push([
          x0 + s * 0.424 * Math.sin(Math.PI * t) * Math.cos(theta),
          y0 + 0.493 * Math.sin(Math.PI * t) * Math.sin(theta),
          z0 + 0.476 * Math.cos(Math.PI * t),
        ])
      }
      stroke(lock, [0.048, 0.083, 0.087, 0.038], k % 2 ? dark : aubergine, 0.61, [1, 0, 0])
    }
    sweep(
      [
        [0.635, 8.129, 0.692],
        [0.773, 7.951, 0.82],
        [0.858, 7.721, 0.874],
        [0.896, 7.503, 0.651],
      ],
      [0.024, 0.045, 0.042, 0.013],
      s < 0 ? teal : pink,
    )
    sweep(
      [
        [0.457, 8.014, 0.312],
        [0.677, 8.381, 0.396],
        [1.026, 8.377, 0.633],
        [1.268, 7.938, 0.492],
        [1.152, 7.621, 0.698],
      ],
      [0.015, 0.029, 0.013, 0.016, 0.001],
      dark,
    )
    sweep(
      [
        [0.531, 7.831, 1.094],
        [0.689, 7.544, 0.972],
        [0.724, 7.18, 0.911],
        [0.692, 6.854, 0.855],
      ],
      [0.134, 0.119, 0.091, 0.006],
      plum,
    )
    sweep(
      [
        [0.69, 7.356, 0.812],
        [0.739, 6.871, 0.886],
        [0.717, 6.439, 0.94],
        [0.842, 6.092, 0.894],
        [0.618, 5.779, 1.016],
        [0.73, 5.659, 1.118],
      ],
      [0.061, 0.039, 0.037, 0.043, 0.019, 0.001],
      dark,
    )
    sweep(
      [
        [0.707, 6.822, 0.904],
        [0.768, 6.353, 0.973],
        [0.909, 6.104, 0.716],
        [0.831, 5.92, 0.81],
      ],
      [0.009, 0.018, 0.009, 0.001],
      aubergine,
    )
    oval([s * 0.742, 6.484, 0.5], [0.054, 0.061, 0.052], s < 0 ? pink : teal)
    sweep(
      [
        [0.755, 6.48, 0.488],
        [0.817, 6.352, 0.536],
        [0.762, 6.22, 0.568],
        [0.697, 6.336, 0.579],
        [0.755, 6.48, 0.488],
      ],
      0.019,
      'f0b076',
    )
    for (let i = 0; i < 4; i++) {
      const x = 0.169 * i,
        d = i * 0.096,
        offset = 0.082 * Math.sin(i * 3.65 + s * 1.41)
      const path = [
        [0.021 + s * 0.033, 8.153, 0.712],
        [0.092 + x * 0.57, 7.985, 1.246 - d],
        [0.185 + x * 0.72, 7.686, 1.426 - d * 0.69],
        [0.145 + x * 0.864, 7.469 + offset, 1.498 - d * 0.782],
        [0.078 + x, 7.286 + 0.023 * i + offset, 1.455 - d],
      ]
      sweep(path, [0.084, 0.183, 0.151, 0.103, 0.002], i % 2 ? plum : aubergine, 0.654)
      sweep(
        path.map(([a, b, c], j) => [a + 0.009, b, c + [0.041, 0.118, 0.102, 0.068, 0.004][j]]),
        [0.001, 0.014, 0.018, 0.001, 0.001],
        i === 1 ? pink : '834058',
      )
    }
  }
  stroke(
    [
      [-0.196, 7.989, 1.23],
      [-0.118, 7.762, 1.443],
      [-0.065, 7.534, 1.54],
      [0.048, 7.149, 1.511],
    ],
    [0.06, 0.168, 0.136, 0.003],
    plum,
    0.62,
  )
  stroke(
    [
      [-0.127, 7.775, 1.536],
      [-0.077, 7.491, 1.611],
      [0.048, 7.149, 1.511],
    ],
    [0.004, 0.012, 0.002],
    pink,
    0.55,
  )
}

export function artist(data, parent, material) {
  const node = new T.Group()
  parent.add(node)
  node.scale.set(0.103, 0.095, 0.098)
  node.position.set(0.36, 1.653, 0.76)
  const model = new T.Group()
  node.add(model)
  model.position.set(0, -7.02, -0.32)
  const kit = paint(model, material)
  const { rings, add, stroke, oval } = kit
  const g = data.mesh(),
    p = g.attributes.position
  const dye = Float32Array.from(data.info, (x) => x / 255)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      ax = Math.abs(x)
    const neck = 1 - T.MathUtils.smoothstep(y, 5.4, 5.976)
    const temple = T.MathUtils.smoothstep(z, 0.94, 1.32)
    const eye = Math.exp(-(((ax - 0.317) / 0.218) ** 2) - ((y - 7.021) / 0.151) ** 2) * temple
    const fringe = T.MathUtils.smoothstep(y + 0.081 * Math.cos(x * 25), 7.175, 7.332) * temple
    const shade = Math.max(1 - T.MathUtils.smoothstep(y, 5.86, 6.34), fringe)
    const rouge = temple * Math.exp(-(((ax - 0.411) / 0.201) ** 2) - ((y - 6.76) / 0.117) ** 2)
    p.setXYZ(
      i,
      x * (1 - 0.508 * neck - 0.119 * Math.exp(-(((y - 6.071) / 0.185) ** 2)) * temple),
      y,
      z * (1 - 0.35 * neck) - 0.018 * eye,
    )
    dye[i * 3] *= 1 - 0.251 * shade - 0.24 * eye
    dye[i * 3 + 1] *= 1 - 0.462 * shade - 0.5 * eye - 0.122 * rouge
    dye[i * 3 + 2] *= 1 - 0.262 * shade - 0.16 * eye - 0.052 * rouge
  }
  g.computeVertexNormals()
  g.setAttribute('dye', new T.BufferAttribute(dye, 3))
  add(g)
  for (const s of [-1, 1]) {
    eyes(kit, s)
    stroke(
      [
        [0.031 * s, 6.544, 1.49],
        [0.082 * s, 6.573, 1.464],
        [0.129 * s, 6.578, 1.422],
      ],
      [0.003, 0.009, 0.002],
      '652739',
      0.42,
    )
  }
  oval([-0.419, 6.776, 1.274], [0.014, 0.015, 0.014], plum)
  stroke(
    [
      [-0.181, 6.28, 1.348],
      [-0.072, 6.281, 1.411],
      [0, 6.263, 1.42],
      [0.084, 6.292, 1.405],
      [0.176, 6.304, 1.354],
    ],
    [0.003, 0.01, 0.013, 0.011, 0.003],
    '772239',
    0.51,
  )
  stroke(
    [
      [-0.069, 6.197, 1.419],
      [0.003, 6.189, 1.426],
      [0.067, 6.217, 1.41],
    ],
    [0.001, 0.009, 0.001],
    'ffbeb1',
  )
  doubleBuns(kit)
  rings(
    [
      [3.016, 1.72, 0.923],
      [4.391, 1.749, 0.924],
      [4.82, 1.45, 0.754],
      [5.205, 0.7, 0.622],
      [5.561, 0.588, 0.559],
      [5.622, 0.534, 0.512],
      [5.59, 0.294, 0.303],
    ],
    '224558',
    0.039,
  )
  rings(
    [
      [5.45, 0.634, 0.578],
      [5.5, 0.64, 0.593],
    ],
    teal,
  )
  rings(
    [
      [5.268, 0.691, 0.623],
      [5.348, 0.685, 0.609],
    ],
    plum,
  )
  stroke(
    [
      [0, 3.57, 1.019],
      [0.047, 4.51, 0.926],
      [0, 5.586, 0.618],
    ],
    0.062,
    dark,
  )
  kit.finish()
  node.visible = false
  return (visible, angle, time) => {
    node.visible = visible
    node.rotation.set(0.035 + 0.017 * Math.sin(1.74 * time), angle + 0.037 * Math.sin(time), 0.024)
  }
}
