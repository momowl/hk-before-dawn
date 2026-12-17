import { stance } from './idle.js'
import * as T from 'three'
import { paint } from './paint.js'
import { head } from './head.js'
const ink = '151628',
  base = '28334b',
  top = '3e5863',
  seam = 'aab9c9',
  red = '823040',
  amber = 'ccb291'
// Open strips, in contrast to the closed waist and sleeve rings. The two
// boundaries are independent, so the facing can turn out over the collar
// stand and come to a point without ever spanning the throat.
function cloth(add, side, inner, outer, colour, bow = 0) {
  const curve = (points) => new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
  const top = curve(inner),
    hem = curve(outer)
  const rows = 5,
    cols = 28,
    points = [],
    index = []
  for (let i = 0; i <= cols; i++) {
    const u = i / cols,
      a = top.getPoint(u),
      b = hem.getPoint(u)
    for (let j = 0; j <= rows; j++) {
      const v = j / rows
      const p = a.clone().lerp(b, v)
      const lift = bow * Math.sin(Math.PI * v)
      points.push(side * (p.x + lift * Math.sin(Math.PI * u)), p.y, p.z + lift * Math.cos(Math.PI * u))
      if (i === cols || j === rows) continue
      const l = i * (rows + 1) + j,
        r = l + rows + 1
      index.push(l, l + 1, r, l + 1, r + 1, r)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(side < 0 ? index.reverse() : index)
  add(g, colour)
}
function collar({ add, stroke }, s) {
  const front = s === 1
  const roll = [
    [0.284, 14.154, 0.698],
    [0.496, 14.234, 0.468],
    [0.571, 14.283, 0.136],
    [0.595, 14.318, -0.22],
    [0.405, 14.341, -0.494],
    [0, 14.348, -0.606],
  ]
  const bottom = [
    [0.114, 13.547, 0.972],
    [0.444, 13.836, 0.607],
    [0.736, 13.961, 0.155],
    [0.698, 13.966, -0.259],
    [0.433, 13.951, -0.531],
    [0, 13.943, -0.637],
  ]
  const tip = [0.429, front ? 13.356 : 13.419, 1.104]
  const leaf = [
    tip,
    [0.726, 13.661, 0.842],
    [0.877, 13.834, 0.438],
    [0.825, 13.883, -0.246],
    [0.531, 13.857, -0.572],
    [0, 13.86, -0.726],
  ]
  const mirror = (points) => points.map(([x, y, z]) => [s * x, y, z])
  cloth(add, s, roll, bottom, '586180', -0.026)
  // Narrow band visible below the roll, and silk coming up behind the knot.
  stroke(mirror([bottom[0], [0.192, 13.766, 0.86], roll[0]]), [0.029, 0.033, 0.011], '798597', 0.6)
  stroke(
    mirror([
      [0.061, 13.497, 1.046],
      [0.206, 13.647, 0.986],
      [0.339, 13.799, 0.811],
      [0.474, 13.945, 0.591],
    ]),
    [0.107, 0.092, 0.075, 0.045],
    '65223a',
    0.38,
  )
  cloth(add, s, roll, leaf, front ? 'd0d7da' : 'bcceda', 0.058)
  const inner = leaf.map(([x, y, z], i) => [x * 0.967, y - 0.016, z * 0.958])
  cloth(add, s, leaf, inner, '475272')
  const edge = [roll[0], [0.328, 13.971, 0.841], [0.375, 13.701, 0.993], tip]
  stroke(mirror(edge), [0.012, 0.015, 0.012, 0.007], '52617b')
  stroke(mirror(roll), 0.012, 'd6dedc')
  stroke(mirror(leaf.slice(0, 4)), [0.011, 0.009, 0.006, 0.002], '454768')
  const seam = leaf.map(([x, y, z], i) => [x * 0.945 + roll[i][0] * 0.055, y + 0.032, z * 0.98 + 0.021])
  stroke(mirror(seam), [0.003, 0.006, 0.005, 0.003], '91a3b5', 0.54)
}

function shirt(kit) {
  const { rings, stroke, oval, block, add } = kit
  const blue = '9fb6c7',
    fold = '657793',
    lit = 'd6d9dc',
    shadow = '404861'
  // Pressed cotton, tapered from shoulder to tucked waist.
  const cotton = rings(
    [
      [8.585, 1.361, 0.839],
      [8.999, 1.441, 0.902],
      [9.102, 1.544, 0.951],
      [9.352, 1.595, 0.994],
      [9.499, 1.427, 0.937],
      [9.713, 1.505, 0.973],
      [10.37, 1.412, 0.893],
      [11.4, 1.492, 0.932],
      [12.49, 1.764, 1.06],
      [13.18, 1.812, 0.987],
      [13.52, 1.746, 0.871],
      [13.788, 1.392, 0.745],
      [14.109, 0.641, 0.571],
    ],
    blue,
    0.026,
  )
  rings(
    [
      [8.833, 1.484, 0.948],
      [8.907, 1.497, 0.964],
      [9.102, 1.498, 0.94],
      [9.143, 1.467, 0.931],
    ],
    '31212a',
  )
  block([0, 8.991, 0.985], [0.468, 0.313, 0.093], amber)
  block([0, 8.991, 1.038], [0.386, 0.223, 0.039], '332732')
  block([0.109, 8.992, 1.064], [0.217, 0.042, 0.029], amber)
  // Separate the last three rows at centre front. The cut continues
  // through the shirt so the neck is visible between the open leaves.
  const vertices = cotton.attributes.position
  const index = Array.from(cotton.index.array)
  cotton.setIndex(
    index.filter((_, i) => {
      const quad = Math.floor(i / 6)
      return quad < 9 * 36 || (quad % 36 !== 0 && quad % 36 !== 35)
    }),
  )
  for (const s of [-1, 1]) {
    const at = (row) => 36 * row + (s > 0 ? 1 : 35)
    vertices.setXYZ(at(10), s * 0.061, 13.52, 0.875)
    vertices.setXYZ(at(11), s * 0.184, 13.788, 0.796)
    vertices.setXYZ(at(12), s * 0.293, 14.109, 0.596)
    const a = 36 * 9,
      b = at(9),
      c = at(10)
    const fill = s > 0 ? [a, b, c] : [a, c, b]
    const indices = cotton.index.array
    cotton.setIndex([...indices, ...fill])
    collar(kit, s)
  }
  cotton.computeVertexNormals()
  function panel(points, colour) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
    g.setIndex([0, 1, 2, 0, 2, 3])
    add(g, colour)
  }
  const placket = [
    [0, 9.106, 0.971],
    [0, 9.356, 1.048],
    [0, 9.632, 0.998],
    [0, 10.428, 0.932],
    [0, 11.459, 0.994],
    [0, 12.53, 1.084],
    [0, 13.42, 0.961],
  ]
  stroke(placket, 0.126, seam, 0.29)
  stroke(
    placket.map(([x, y, z]) => [x + 0.127, y, z + 0.014]),
    0.011,
    fold,
  )
  for (const y of [9.624, 10.594, 11.614, 12.594])
    oval([0.011, y, y < 11 ? 0.999 : 1.07], [0.051, 0.052, 0.019], lit)
  for (const s of [-1, 1]) {
    const side = (path) => path.map(([x, y, z]) => [s * x, y, z])
    const line = (path, ...args) => stroke(side(path), ...args)
    line(
      [
        [0.829, 13.824, 0.459],
        [1.431, 13.716, 0.522],
        [1.896, 13.35, 0.395],
      ],
      0.022,
      fold,
    )
    line(
      [
        [1.459, 13.635, 0.544],
        [1.452, 12.932, 0.689],
        [1.615, 12.052, 0.423],
      ],
      [0.019, 0.022, 0.007],
      shadow,
    )
    line(
      [
        [1.424, 12.476, 0.664],
        [1.336, 11.89, 0.502],
        [1.412, 11.426, 0.448],
      ],
      [0.024, 0.072, 0.005],
      fold,
      0.32,
    )
    line(
      [
        [0.919, 9.232, 0.819],
        [1.069, 9.823, 0.716],
        [1.38, 10.637, 0.43],
      ],
      [0.006, 0.067, 0.008],
      fold,
      0.48,
    )
    line(
      [
        [0.167, 9.225, 0.988],
        [0.723, 9.48, 0.903],
        [1.269, 10.193, 0.499],
      ],
      [0.011, 0.079, 0.001],
      fold,
      0.4,
    )
    line(
      [
        [0.184, 9.65, 1.008],
        [0.742, 9.894, 0.869],
        [1.342, 10.372, 0.426],
      ],
      [0.001, 0.044, 0.009],
      lit,
      0.35,
    )
    line(
      [
        [0.21, 10.29, 0.96],
        [1.04, 10.581, 0.733],
        [1.431, 11.038, 0.337],
      ],
      [0.001, 0.079, 0.001],
      fold,
      0.26,
    )
    line(
      [
        [0.92, 8.92, 0.792],
        [1.347, 9.386, 0.586],
        [1.53, 9.72, 0.323],
      ],
      0.055,
      ink,
    )
    panel(
      side([
        [0.936, 8.444, 1.041],
        [1.488, 8.926, 1.035],
        [1.479, 8.028, 0.429],
        [0.893, 7.771, 0.683],
      ]),
      '27293f',
    )
    line(
      [
        [0.932, 8.444, 1.045],
        [1.244, 8.657, 1.051],
        [1.469, 8.922, 1.018],
      ],
      0.045,
      ink,
    )
    panel(
      side([
        [1.488, 8.926, 1.035],
        [1.576, 8.962, 0.305],
        [1.533, 8.233, 0.19],
        [1.479, 8.028, 0.429],
      ]),
      '23273d',
    )
    line(
      [
        [1.48, 8.921, 1.027],
        [1.551, 8.958, 0.71],
        [1.576, 8.962, 0.305],
      ],
      0.034,
      ink,
    )
    // Rolled sleeves, tucked hands, asymmetric elbows.
    const elbow = s > 0 ? -0.617 : -0.526
    const row = (rows, c, wrinkle = 0.024) =>
      rings(
        rows.map(([y, w, d, x, z]) => [y, w, d, x * s, z]),
        c,
        wrinkle,
      )
    row(
      [
        [8.265, 0.189, 0.146, 1.036, 0.41],
        [8.667, 0.279, 0.228, 1.22, 0.596],
        [8.95, 0.321, 0.327, 1.428, 0.723],
        [9.533, 0.373, 0.391, 1.723, 0.511],
        [10.177, 0.438, 0.426, 1.915, 0.025],
        [10.64, 0.448, 0.507, 1.998, elbow + 0.193],
        [10.959, 0.474, 0.51, 2.016, elbow],
        [11.453, 0.408, 0.39, 1.976, elbow],
      ],
      'cd8669',
      0.004,
    )
    row(
      [
        [10.899, 0.531, 0.521, 2.061, elbow],
        [11.134, 0.569, 0.596, 2.04, elbow],
        [11.232, 0.485, 0.572, 2.022, elbow],
        [11.357, 0.59, 0.604, 2.064, elbow],
        [11.516, 0.521, 0.565, 2.052, elbow],
        [11.84, 0.578, 0.672, 2.001, elbow * 0.744],
        [12.5, 0.587, 0.718, 1.918, -0.181],
        [13.157, 0.527, 0.618, 1.837, 0],
        [13.511, 0.404, 0.492, 1.738, 0],
        [13.718, 0.16, 0.192, 1.493, 0],
        [13.76, 0.01, 0.01, 1.437, 0],
      ],
      blue,
      0.051,
    )
    row(
      [
        [10.829, 0.448, 0.468, 2.056, elbow],
        [10.862, 0.592, 0.612, 2.062, elbow],
        [11.181, 0.624, 0.635, 2.034, elbow],
        [11.218, 0.589, 0.579, 2.042, elbow],
      ],
      lit,
    )
    row(
      [
        [11.159, 0.627, 0.651, 2.038, elbow],
        [11.221, 0.604, 0.63, 2.039, elbow],
      ],
      fold,
    )
    line(
      [
        [1.72, 11.311, 0.514 + elbow],
        [2.072, 11.65, 0.615 + elbow],
        [2.453, 11.842, 0.481 + elbow],
      ],
      [0.001, 0.087, 0.004],
      fold,
      0.34,
    )
    line(
      [
        [1.784, 11.951, 0.536 + elbow],
        [2.149, 12.169, 0.674],
        [2.394, 12.798, 0.344],
      ],
      [0.01, 0.043, 0.003],
      seam,
      0.41,
    )
    line(
      [
        [1.538, 9.677, 0.865],
        [1.835, 10.092, 0.567],
        [1.942, 10.351, 0.468],
      ],
      [0.005, 0.02, 0.002],
      '9e5846',
    )
    if (s === 1) {
      row(
        [
          [9.116, 0.376, 0.383, 1.509, 0.702],
          [9.36, 0.394, 0.43, 1.646, 0.613],
        ],
        ink,
        0.003,
      )
      oval([1.624, 9.208, 1.093], [0.218, 0.225, 0.068], amber, [-0.19, 0, -0.37])
      oval([1.63, 9.224, 1.135], [0.19, 0.19, 0.058], base, [-0.19, 0, -0.37])
      line(
        [
          [1.541, 9.259, 1.191],
          [1.631, 9.23, 1.192],
          [1.684, 9.37, 1.169],
        ],
        0.012,
        lit,
      )
    }
  }
  // A loosened silk tie, narrow at the neck, tipped over the belt.
  const tie = [
    [0.012, 9.448, 1.069],
    [-0.113, 9.744, 1.08],
    [-0.116, 10.514, 1.06],
    [-0.04, 11.618, 1.117],
    [-0.02, 12.539, 1.188],
    [-0.05, 13.241, 1.097],
    [-0.047, 13.511, 1.079],
  ]
  stroke(tie, [0.012, 0.312, 0.276, 0.222, 0.189, 0.145, 0.131], red, 0.233, [0, 0, 1], 8)
  stroke(
    [
      [-0.043, 13.181, 1.102],
      [-0.049, 13.556, 1.093],
      [-0.05, 13.608, 1.06],
    ],
    [0.133, 0.252, 0.204],
    red,
    0.69,
    [0, 0, 1],
    7,
  )
  stroke(
    [
      [-0.05, 13.311, 1.217],
      [-0.09, 13.045, 1.162],
      [-0.079, 12.838, 1.147],
    ],
    [0.007, 0.023, 0.001],
    '501e39',
  )
  for (let i = 0; i < 5; i++) {
    const y = 9.847 + i * 0.67,
      w = 0.241 - 0.019 * i,
      x = i < 2 ? -0.113 : -0.044,
      z = [1.143, 1.125, 1.142, 1.207, 1.23][i]
    stroke(
      [
        [x - w, y - 0.104, z - 0.027],
        [x, y, z],
        [x + w, y + 0.109, z - 0.024],
      ],
      0.016,
      'c18879',
    )
  }
  // Chest pocket and pen.
  panel(
    [
      [0.495, 12.134, 1.038],
      [1.333, 12.122, 0.713],
      [1.259, 11.45, 0.615],
      [0.494, 11.387, 0.923],
    ],
    seam,
  )
  stroke(
    [
      [0.504, 12.126, 1.052],
      [0.928, 12.149, 0.93],
      [1.33, 12.117, 0.738],
    ],
    0.022,
    fold,
  )
  stroke(
    [
      [0.702, 12.101, 1.001],
      [0.701, 12.454, 1.032],
    ],
    0.048,
    ink,
  )
  stroke(
    [
      [0.706, 11.92, 1.039],
      [0.706, 12.318, 1.087],
    ],
    0.019,
    amber,
  )
}
function trousers({ rings, oval, stroke, block }) {
  rings(
    [
      [7.466, 0.425, 0.665, 0, -0.09],
      [7.783, 1.285, 0.921, 0, -0.111],
      [8.114, 1.472, 1.069, 0, -0.117],
      [8.522, 1.454, 0.991, 0, -0.073],
      [9.043, 1.39, 0.864],
    ],
    '27293f',
  )
  for (const s of [-1, 1]) {
    const a = s === 1 ? 0.31 : -0.37
    const row = (rows, c) =>
      rings(
        rows.map(([y, w, d, x, z]) => [y, w, d, s * x, z]),
        c,
        0.054,
      )
    row(
      [
        [0.889, 0.414, 0.492, 1.04, a],
        [1.322, 0.532, 0.552, 1.039, a],
        [1.479, 0.497, 0.53, 1.06, a],
        [1.657, 0.568, 0.607, 1.02, a],
        [2.206, 0.56, 0.602, 1.005, a - 0.039],
        [3.157, 0.614, 0.714, 0.969, a - 0.035],
        [3.702, 0.571, 0.615, 0.944, a + 0.085],
        [4.173, 0.578, 0.615, 0.921, a + 0.185],
        [4.394, 0.546, 0.593, 0.934, a + 0.202],
        [4.673, 0.616, 0.634, 0.916, a + 0.179],
        [5.76, 0.663, 0.779, 0.842, a * 0.78 + 0.124],
        [6.736, 0.732, 0.864, 0.795, a * 0.46 + 0.052],
        [7.451, 0.787, 0.967, 0.749, a * 0.15 - 0.086],
        [7.946, 0.796, 1.035, 0.699, -0.116],
        [8.981, 0.729, 0.892, 0.687, 0],
      ],
      '27293f',
    )
    row(
      [
        [0.002, 0.513, 1.063, 1.081, a + 0.433],
        [0.179, 0.537, 1.108, 1.082, a + 0.461],
        [0.301, 0.532, 1.099, 1.081, a + 0.45],
      ],
      '887169',
    )
    row(
      [
        [0.25, 0.528, 1.098, 1.081, a + 0.456],
        [0.476, 0.531, 1.031, 1.081, a + 0.41],
        [0.616, 0.501, 0.808, 1.06, a + 0.256],
        [0.89, 0.456, 0.565, 1.051, a],
        [1.311, 0.47, 0.53, 1.037, a],
      ],
      ink,
    )
    for (let k = 0; k < 4; k++)
      stroke(
        [
          [0.752 * s, 0.67 + k * 0.102, a + 0.834 - k * 0.108],
          [1.06 * s, 0.71 + k * 0.103, a + 0.961 - k * 0.093],
          [1.375 * s, 0.686 + k * 0.102, a + 0.842 - k * 0.108],
        ],
        0.024,
        k === 0 ? red : top,
      )
    stroke(
      [
        [s * 1.331, 1.521, a + 0.446],
        [s * 1.382, 4.17, a + 0.683],
        [s * 1.292, 6.65, a * 0.741 + 0.565],
        [s * 1.156, 8.351, 0.685],
      ],
      0.021,
      ink,
    )
    stroke(
      [
        [s * 0.581, 3.89, a + 0.648],
        [s * 0.774, 4.169, a + 0.765],
        [s * 1.377, 4.392, a + 0.54],
      ],
      [0.014, 0.071, 0.004],
      ink,
    )
    oval([s * 1.063, 0.005, a + 0.359], [0.706, 0.008, 1.261], ink)
  }
}
export function figure(data, parent, material) {
  const actor = new T.Group(),
    chest = new T.Group()
  parent.add(actor)
  actor.position.set(0.36, 0, 0.76)
  actor.scale.setScalar(0.104)
  actor.add(chest)
  const legs = paint(actor, material)
  trousers(legs)
  const legsMesh = legs.finish()
  const jacket = paint(chest, material)
  shirt(jacket)
  const torso = jacket.finish()
  // A shallow lumbar hollow under the shoulder blades. Reshape the
  // entire cross-section, including seams, so the strokes remain attached.
  const surface = torso.geometry.attributes.position
  for (let i = 0; i < surface.count; i++) {
    const y = surface.getY(i),
      z = surface.getZ(i),
      x = surface.getX(i)
    const back =
      T.MathUtils.smoothstep(-z, 0.018, 0.87) * (1 - T.MathUtils.smoothstep(Math.abs(x), 1.15, 1.814))
    const chest =
      T.MathUtils.smoothstep(z, 0.014, 0.815) * (1 - T.MathUtils.smoothstep(Math.abs(x), 1.29, 1.724))
    const curve =
      0.132 * Math.exp(-(((y - 10.22) / 0.697) ** 2)) - 0.216 * Math.exp(-(((y - 12.836) / 1.066) ** 2))
    const front =
      0.132 * Math.exp(-(((y - 12.19) / 1.075) ** 2)) + 0.038 * Math.exp(-(((y - 10.27) / 0.73) ** 2))
    surface.setZ(i, z + back * curve + chest * front)
  }
  const skull = head(data, chest, material)
  const pose = stance(legsMesh, torso, skull)
  let lastTime
  const offset = new T.Vector3()
  return (angle, time, close) => {
    actor.rotation.y = angle
    if (lastTime !== time) pose(time)
    lastTime = time
    // The portrait turntable rotates around the head. Window and full
    // body views keep the feet fixed in their physical room coordinates.
    actor.position.set(0.36, 0, 0.76)
    if (close) {
      offset.set(0, 1.32, 0).applyQuaternion(skull.joint.quaternion).add(skull.joint.position)
      offset.y = 0
      offset.z -= 0.08
      actor.position.addScaledVector(offset.applyQuaternion(actor.quaternion), -0.104)
    }
  }
}
