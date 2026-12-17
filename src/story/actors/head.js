import * as T from 'three'
import { paint } from './paint.js'
import { curls, spectacles } from './details.js'
const line = '241927',
  hair = '18192a'
function features(g, kit) {
  const { stroke, oval } = kit
  const eyes = []
  // Project calligraphic accents onto the sculpt, including each lip
  // corner. The strokes retain their depth on side views.
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }))
  const ray = new T.Raycaster()
  ray.ray.direction.set(0, 0, -1)
  const zAt = (x, y) => {
    ray.ray.origin.set(x, y, 2)
    return ray.intersectObject(mesh, false)[0]?.point.z ?? 1.3
  }
  function mark(points, size, tone, depth = 0.002) {
    stroke(
      points.map(([x, y]) => [x, y, zAt(x, y) + depth]),
      size,
      tone,
      0.45,
    )
  }
  for (const s of [-1, 1]) {
    const half = (pts, w, c = line, d) =>
      mark(
        pts.map(([x, y]) => [s * x, y]),
        w,
        c,
        d,
      )
    const delta = s * 0.004 + 0.035
    half(
      [
        [0.095, 7.155 + delta],
        [0.184, 7.16 + delta],
        [0.301, 7.188 + delta - 0.012 * s],
        [0.413, 7.191 + delta - 0.012 * s],
        [0.502, 7.186 + 0.031 * s],
        [0.573, 7.186 + 0.057 * s],
      ],
      [0.004, 0.026, 0.032, 0.023, 0.014, 0.001],
      line,
      0.009,
    )
    if (s < 0)
      half(
        [
          [0.14, 7.197 + delta],
          [0.27, 7.218 + delta],
          [0.393, 7.222 + delta],
          [0.498, 7.186],
        ],
        [0.002, 0.006, 0.005, 0.001],
        hair,
        0.006,
      )
    for (let i = 0; i < 4; i++)
      half(
        [
          [0.128 + i * 0.018, 7.146 + delta],
          [0.115 + i * 0.021, 7.184 + delta + i * 0.003],
        ],
        [0.005, 0.001],
        line,
      )
    const white = kit.count()
    // Cornea, dark limbus, iris, pupil and two tiny reflections.
    oval([0.299 * s, 7.013, 1.189], [0.16, 0.154, 0.164], 'fbe3c8', undefined, 36)
    const iris = kit.count()
    oval([0.295 * s, 7.017, 1.347], [0.058, 0.059, 0.012], '341e28', [0, -0.04 * s, 0], 28)
    oval([0.295 * s, 7.012, 1.356], [0.046, 0.047, 0.007], '995235')
    oval([0.295 * s, 7.019, 1.362], [0.03, 0.036, 0.006], '110f21')
    oval([0.295 * s - 0.016, 7.037, 1.369], [0.012, 0.011, 0.003], 'fff6c8', undefined, 10)
    oval([0.295 * s + 0.022, 6.995, 1.364], [0.005, 0.005, 0.003], 'efa366', undefined, 8)
    eyes.push({ white, iris, end: kit.count() })
    half(
      [
        [0.143, 6.981],
        [0.183, 7.016],
        [0.251, 7.045],
        [0.31, 7.055],
        [0.376, 7.047],
        [0.441, 7.024],
        [0.484, 7.032],
      ],
      [0.002, 0.006, 0.009, 0.012, 0.013, 0.011, 0.001],
      line,
      0.004,
    )
    half(
      [
        [0.161, 7.047],
        [0.222, 7.079],
        [0.315, 7.089],
        [0.381, 7.079],
        [0.474, 7.05],
      ],
      [0.001, 0.005, 0.006, 0.004, 0.001],
      '80443d',
    )
    half(
      [
        [0.149, 6.98],
        [0.203, 6.972],
        [0.275, 6.965],
        [0.359, 6.977],
        [0.444, 7.014],
      ],
      [0.001, 0.004, 0.004, 0.006, 0.002],
      '6c3433',
    )
    half(
      [
        [0.201, 6.922],
        [0.312, 6.902],
        [0.395, 6.916],
        [0.462, 6.953],
      ],
      [0.002, 0.006, 0.003, 0.001],
      '965145',
    )
    half(
      [
        [0.442, 6.918],
        [0.488, 6.937],
      ],
      [0.003, 0.001],
      '864940',
    )
    half(
      [
        [0.036, 6.55],
        [0.045, 6.581],
        [0.066, 6.603],
        [0.089, 6.593],
        [0.106, 6.561],
      ],
      [0.001, 0.008, 0.011, 0.009, 0.001],
      '482430',
      0.004,
    )
    half(
      [
        [0.105, 6.546],
        [0.122, 6.587],
        [0.112, 6.629],
      ],
      [0.001, 0.003, 0.001],
      '944d40',
    )
  }
  // Both the skin and the ink follow the same broken line. Keep a
  // tapered outer third on each side and a short, quiet lower lip.
  stroke(
    lipKnots.map(([x, dy]) => [x, mouthHeight + dy, lipDepth(x) + 0.01]),
    [0.001, 0.009, 0.012, 0.013, 0.011, 0.012, 0.013, 0.012, 0.01, 0.001],
    '351926',
    0.72,
  )
  mark(
    [
      [-0.065, 6.27],
      [-0.026, 6.268],
      [0.036, 6.269],
      [0.064, 6.272],
    ],
    [0.001, 0.0065, 0.005, 0.001],
    '894138',
    0.004,
  )
  mark(
    [
      [-0.371, 6.722],
      [-0.417, 6.695],
    ],
    [0.003, 0.001],
    '974639',
  )
  oval([-0.421, 6.829, zAt(-0.421, 6.829)], [0.012, 0.012, 0.009], '502938')
  // Project a tapering crease onto each side of the actual jaw.
  // The stroke shares the skull transform, just like the edge it traces.
  for (const s of [-1, 1]) {
    const path = []
    ray.ray.direction.set(-s, 0, 0)
    for (const [y, z] of [
      [6.515, 0.407],
      [6.443, 0.419],
      [6.389, 0.435],
      [6.347, 0.474],
      [6.297, 0.553],
      [6.239, 0.649],
      [6.144, 0.802],
      [6.057, 0.947],
      [5.989, 1.061],
    ]) {
      ray.ray.origin.set(1.3 * s, y, z)
      const hit = ray.intersectObject(mesh, false)[0]
      if (hit) path.push([hit.point.x + 0.003 * s, y, z])
    }
    if (path.length > 2)
      stroke(path, [0.001, 0.005, 0.009, 0.008, 0.006, 0.004, 0.001], '643640', 0.48, [s, 0, 0])
  }
  mesh.material.dispose()
  return eyes
}
// Keep the existing head topology down to the shirt. Taper the neck
// gradually under the jaw and widen it where the clavicles meet the collar.
function shapeNeck(p, x, y, z) {
  const h = T.MathUtils.clamp((5.72 - y) * 2.96, 0, 1.47)
  const angle = Math.atan2(x, z - 0.18),
    sn = Math.sin(angle),
    cs = Math.cos(angle)
  // Up to the back of the ear the nape runs straight. On the front
  // side it blends earlier, just beneath the jaw.
  const limit = 6.358 - 0.426 * T.MathUtils.smoothstep(z, 0.22, 0.947)
  const toBody = 1 - T.MathUtils.smoothstep(y, limit - 0.324, limit)
  const base = T.MathUtils.smoothstep(h, 0.06, 1.12)
  const throat = Math.max(0, cs) ** 4
  const neckWidth = 0.493 + 0.019 * base
  const neckDepth = 0.501 + 0.031 * base
  const lowerZ =
    0.007 +
    0.091 * (y - 5.65) -
    0.043 * base +
    neckDepth * cs +
    (0.022 + 0.424 * base) * throat -
    0.358 * T.MathUtils.smoothstep(h, 0.913, 1.244)
  // These collar dimensions are in body space. The upper mesh is in
  // the head's coordinate system with its eye line at y = 7.
  p.x = T.MathUtils.lerp(p.x, (sn * neckWidth) / skullScale.x, toBody)
  p.y -= h * 0.704
  p.z = T.MathUtils.lerp(p.z, (lowerZ + 0.146) / skullScale.z, toBody)
}

function neckRig(node, face, sample) {
  const inverse = new T.Matrix4(),
    pin = new T.Matrix4(),
    start = new T.Matrix4().makeTranslation(0, 14.54, 0.08)
  node.updateMatrix()
  start.multiply(node.matrix)
  const pos = face.geometry.attributes.position,
    normal = face.geometry.attributes.normal
  const base = sample.map(({ i, w }) => ({
    i,
    w,
    p: new T.Vector3().fromBufferAttribute(pos, i),
    n: new T.Vector3().fromBufferAttribute(normal, i),
  }))
  const v = new T.Vector3(),
    m = new T.Matrix3()
  return (spine) => {
    node.parent.updateMatrix()
    inverse.multiplyMatrices(node.parent.matrix, node.matrix).invert()
    pin.copy(inverse).multiply(spine).multiply(start)
    m.getNormalMatrix(pin)
    for (const { i, w, p, n } of base) {
      v.copy(p)
        .applyMatrix4(pin)
        .lerp(p, 1 - w)
        .toArray(pos.array, 3 * i)
      v.copy(n)
        .applyMatrix3(m)
        .lerp(n, 1 - w)
        .normalize()
        .toArray(normal.array, 3 * i)
    }
    pos.needsUpdate = normal.needsUpdate = true
  }
}

// Portrait landmarks in the common decimetre space. The hairline sits
// behind the fringe. A small asymmetry remains in the brows and mouth.
const skullScale = new T.Vector3(1.048, 0.952, 0.983)
const eyeWidth = 0.292
const mouthHeight = 6.347

// Landmarks taken along the eye line of the second portrait. The left
// corner sits lower and the right peak is a little higher. Coordinates
// are in the mesh's bind space, before the head tilt.
const lipKnots = [
  [-0.213, -0.038],
  [-0.155, -0.019],
  [-0.095, 0.004],
  [-0.061, 0.02],
  [-0.03, 0.011],
  [0, -0.002],
  [0.059, 0.026],
  [0.095, 0.022],
  [0.16, 0.01],
  [0.213, -0.008],
]
const lipDepth = (x) => 1.464 - 1.752 * x * x

function lipLine(x) {
  for (let i = 1; i < lipKnots.length; i++) {
    const [end, h] = lipKnots[i]
    if (x <= end) {
      const [start, low] = lipKnots[i - 1]
      return T.MathUtils.lerp(low, h, Math.max(0, (x - start) / (end - start)))
    }
  }
  return lipKnots.at(-1)[1]
}
export function mouthLift(x, y, z) {
  const influence =
    (1 - T.MathUtils.smoothstep(Math.abs(y - 6.286), 0.081, 0.238)) *
    (1 - T.MathUtils.smoothstep(Math.abs(x), 0.212, 0.392)) *
    T.MathUtils.smoothstep(z, 1.06, 1.32)
  const contour = 1 - T.MathUtils.smoothstep(Math.abs(y - 6.289), 0.03, 0.125)
  return (mouthHeight - 6.282 + (lipLine(x) - 0.038 * x) * contour) * influence
}

// Narrow the alae independently of the bridge. Preserve the eye sockets,
// temples and nasal root. In profile the tip has a crisp lower plane.
function noseWidth(x, y, z) {
  const wing =
    T.MathUtils.smoothstep(z, 1.238, 1.409) *
    (1 - T.MathUtils.smoothstep(Math.abs(x), 0.151, 0.326)) *
    (1 - T.MathUtils.smoothstep(Math.abs(y - 6.62), 0.074, 0.266))
  return 1 - 0.312 * wing
}
function jawWidth(x, y, z) {
  const mask = T.MathUtils.smoothstep(Math.abs(x), 0.04, 0.241) * T.MathUtils.smoothstep(z, 0.32, 0.829)
  const taper =
    0.087 * (1 - T.MathUtils.smoothstep(y, 6.323, 6.88)) +
    0.102 * (1 - T.MathUtils.smoothstep(y, 5.952, 6.336)) +
    0.093 * (1 - T.MathUtils.smoothstep(y, 5.873, 6.095))
  return 1 - mask * taper
}

// Relax the mandibular border after fitting the neck. Filter through
// shared triangle edges so the profile stays smooth in a three-quarter
// view as well. Keep the chin tip, mouth, nose, ears and sockets fixed.
function smoothJaw(geometry) {
  const { position } = geometry.attributes,
    index = geometry.index.array
  const band = new Map()
  const { smoothstep } = T.MathUtils
  for (let i = 0; i < position.count; i++) {
    const x = Math.abs(position.getX(i)),
      y = position.getY(i),
      z = position.getZ(i)
    const weight =
      smoothstep(y, 5.64, 5.89) *
      (1 - smoothstep(y, 6.49, 6.834)) *
      smoothstep(z, 0.18, 0.49) *
      (1 - smoothstep(x, 0.643, 0.727)) *
      smoothstep(x, 0.034, 0.144 + 0.257 * smoothstep(y, 5.988, 6.204))
    if (weight > 0) band.set(i, { weight, neighbours: [], next: new T.Vector3() })
  }
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2]
    band.get(a)?.neighbours.push(b, c)
    band.get(b)?.neighbours.push(c, a)
    band.get(c)?.neighbours.push(a, b)
  }
  const v = new T.Vector3()
  for (let j = 0; j < 10; j++) {
    for (const [i, { weight, neighbours, next }] of band) {
      next.set(0, 0, 0)
      for (const n of neighbours) next.add(v.fromBufferAttribute(position, n))
      next
        .multiplyScalar(1 / neighbours.length)
        .lerp(v.fromBufferAttribute(position, i), 1 - 0.57 * weight)
    }
    for (const [i, { next }] of band) next.toArray(position.array, i * 3)
  }
}

// Preserve the forward chin. Carve a hollow under it, at the transition
// to the throat. Across each cheek, turn the jaw up towards the ear.
function mandible(g, colour, sample) {
  const p = g.attributes.position
  const { smoothstep } = T.MathUtils
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    if (y < 5.32 || y > 6.56 || z < 0.12 || z > 1.29) continue
    const throat =
      smoothstep(y, 5.32, 5.716) *
      (1 - smoothstep(y, 5.815, 6.017)) *
      smoothstep(z, 0.195, 0.522) *
      (1 - smoothstep(z, 0.695, 1.113)) *
      (1 - smoothstep(Math.abs(x), 0.09, 0.355))
    const shelf = throat * smoothstep(z, 0.536, 0.804)
    // The ascending branch turns just beneath the lobe, then the lower
    // border descends diagonally towards the unchanged chin.
    const back = z - 0.43 + (y - 6.376) * 0.187
    const height = y - 6.376 + (z - 0.43) * 0.614
    const edge = Math.min(back, height)
    const side =
      smoothstep(Math.abs(x), 0.093, 0.312) *
      (1 - smoothstep(y, 6.389, 6.551)) *
      (1 - smoothstep(z, 0.738, 1.204))
    const plane = side * smoothstep(edge, -0.123, 0.02) * (1 - smoothstep(edge, 0.021, 0.238))
    p.setXYZ(i, x + Math.sign(x) * 0.023 * plane, y + 0.11 * shelf, z - 0.086 * throat)
    const shade =
      0.201 * side * smoothstep(edge, -0.173, -0.073) * (1 - smoothstep(edge, -0.035, 0.027)) +
      0.102 * shelf
    for (let k = 0; k < 3; k++) colour[3 * i + k] *= 1 - shade
  }
  // The ramus follows the skull. Only the neck blends to the collar.
  for (const point of sample) {
    const y = p.getY(point.i),
      z = p.getZ(point.i)
    point.w *= 1 - smoothstep(y + 0.614 * (z - 0.43), 6.097, 6.331) * smoothstep(z, 0.17, 0.376)
  }
}

export function head(data, parent, material) {
  const joint = new T.Group(),
    node = new T.Group()
  parent.add(joint)
  joint.position.set(0, 14.54, 0.08)
  joint.add(node)
  node.scale.copy(skullScale)
  node.position.set(0, 1.324 - 7 * skullScale.y, -0.146)
  const kit = paint(node, material)
  const g = data.mesh()
  const colour = Float32Array.from(data.info, (n) => n / 255)
  const pos = g.attributes.position
  const sample = [],
    v = new T.Vector3()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const front = T.MathUtils.smoothstep(z, 0.69, 1.18)
    const bridge =
      (0.084 + 0.032 * T.MathUtils.smoothstep(y, 6.7, 6.99)) *
      Math.exp(-((x / 0.106) ** 2) - ((y - 6.868) / 0.257) ** 2) *
      front
    // Soften the old smile crease first. Match the new seam even
    // where the corner crosses a fold in the original mesh.
    const lip =
      T.MathUtils.smoothstep(z, 1.16, 1.336) *
      (1 - T.MathUtils.smoothstep(Math.abs(x), 0.209, 0.291)) *
      (1 - T.MathUtils.smoothstep(Math.abs(y - 6.282 - 0.038 * x), 0.02, 0.065))
    const zLip = T.MathUtils.lerp(z, lipDepth(x), lip)
    const chin = front * Math.exp(-((x / 0.24) ** 2) - ((y - 5.886) / 0.123) ** 2)
    const cheek = front * Math.exp(-(((Math.abs(x) - 0.431) / 0.17) ** 2) - ((y - 6.39) / 0.268) ** 2)
    const tip = front * Math.exp(-((x / 0.102) ** 2) - ((y - 6.589) / 0.074) ** 2)
    v.set(
      x * jawWidth(x, y, z) * noseWidth(x, y, z),
      y + 0.019 * chin + mouthLift(x, y, z),
      zLip + bridge + 0.041 * tip - 0.032 * chin - 0.042 * cheek,
    )
    if (y < 6.36 && z < 1.16) shapeNeck(v, x, y, z)
    v.toArray(pos.array, 3 * i)
    const w =
      (1 - T.MathUtils.smoothstep(y, 5.78, 6.335)) * (1 - T.MathUtils.smoothstep(z, 0.792, 1.078))
    if (w > 0) sample.push({ i, w })
    const cut = 7.615 - 0.106 * Math.cos(12 * x + 0.84) - 0.047 * Math.sin(17 * x)
    const fringe = T.MathUtils.smoothstep(y - cut, -0.046, 0.076) * T.MathUtils.smoothstep(z, 0.84, 1.21)
    const underside =
      (1 - T.MathUtils.smoothstep(y, 5.82, 6.23)) * (1 - T.MathUtils.smoothstep(z, 0.84, 1.28))
    const shade = Math.max(fringe, underside * (0.64 + 0.24 * T.MathUtils.smoothstep(z, 0.287, 0.61)))
    colour[3 * i] *= 0.965 - 0.194 * shade
    colour[3 * i + 1] *= 0.984 - 0.241 * shade
    colour[3 * i + 2] *= 1 - 0.152 * shade
  }
  smoothJaw(g)
  mandible(g, colour, sample)
  g.computeVertexNormals()
  g.setAttribute('dye', new T.BufferAttribute(colour, 3))
  kit.add(g)
  const eyes = features(g, kit)
  const endOfSkin = kit.count()
  curls(kit)
  const endOfHair = kit.count()
  spectacles(node, kit)
  const face = kit.finish()
  // Eye corners at 0.146 and 0.438 set the five equal spans.
  const coords = face.geometry.attributes.position
  for (let i = 0; i < coords.count; i++) {
    const x = coords.getX(i),
      y = coords.getY(i),
      z = coords.getZ(i)
    if (i >= endOfSkin) {
      if (i < endOfHair) {
        const side =
          T.MathUtils.smoothstep(Math.abs(x), 0.395, 0.79) * T.MathUtils.smoothstep(y, 6.75, 7.34)
        const expand = side * (1 - T.MathUtils.smoothstep(y, 7.89, 8.42))
        coords.setXYZ(
          i,
          x + Math.sign(x) * 0.086 * expand,
          y + 0.059 * T.MathUtils.smoothstep(z, 0.98, 1.432),
          z,
        )
      }
      continue
    }
    const eye =
      (1 - T.MathUtils.smoothstep(Math.abs(y - 7.016), 0.064, 0.158)) *
      (1 - T.MathUtils.smoothstep(Math.abs(Math.abs(x) - 0.303), 0.139, 0.25)) *
      T.MathUtils.smoothstep(z, 1.06, 1.19)
    const newY = y - (y - 7.016) * 0.065 * eye
    coords.setXYZ(i, x + (x - 0.295 * Math.sign(x)) * (eyeWidth / 0.299 - 1) * eye, newY, z)
  }
  face.geometry.computeVertexNormals()
  // Keep the glass, frame and eyebrows out of the eyelid blend.
  const movable = []
  for (let i = 0; i < endOfSkin; i++) {
    const x = coords.getX(i),
      y = coords.getY(i),
      z = coords.getZ(i)
    const eye = eyes.find((range) => i >= range.white && i < range.end)
    if (eye) movable.push({ i, x, y, z, iris: i >= eye.iris, white: true })
    else if (z > 1.23 && Math.abs(y - 7.013) < 0.121 && Math.abs(Math.abs(x) - 0.3) < 0.206) {
      const lid =
        (1 - T.MathUtils.smoothstep(Math.abs(y - 7.013), 0.05, 0.12)) *
        (1 - T.MathUtils.smoothstep(Math.abs(Math.abs(x) - 0.3), 0.125, 0.203))
      movable.push({ i, x, y, z, lid })
    }
  }
  let last = ''
  function look(side, below, blink) {
    const key = [side, below, blink].join('/')
    if (key === last) return
    last = key
    for (const p of movable) {
      if (p.white) {
        const shift = p.iris ? 0.032 * side : 0
        coords.setXYZ(
          p.i,
          p.x + shift,
          p.y - (p.iris ? 0.014 * below : 0),
          p.z - 0.071 * blink - 0.003 * side * side,
        )
      } else {
        const target = 6.99 + 0.086 * (Math.abs(p.x) - 0.296)
        coords.setXYZ(p.i, p.x, p.y + (target - p.y) * blink * p.lid, p.z + 0.013 * blink * p.lid)
      }
    }
    coords.needsUpdate = true
  }
  return { joint, look, anchor: neckRig(node, face, sample) }
}
