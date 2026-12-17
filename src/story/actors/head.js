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
        [0.051, 6.563],
        [0.096, 6.585],
        [0.126, 6.591],
        [0.144, 6.578],
      ],
      [0.001, 0.013, 0.01, 0.001],
      '54272b',
    )
    half(
      [
        [0.149, 6.555],
        [0.177, 6.595],
        [0.16, 6.654],
      ],
      [0.001, 0.006, 0.001],
      '8e4c41',
    )
  }
  stroke(
    [
      [-0.222, 6.275, 1.347],
      [-0.156, 6.279, 1.387],
      [-0.081, 6.281, 1.421],
      [0, 6.28, 1.433],
      [0.084, 6.292, 1.423],
      [0.15, 6.301, 1.392],
      [0.222, 6.303, 1.348],
    ],
    [0.001, 0.009, 0.01, 0.009, 0.01, 0.009, 0.001],
    '512832',
    0.78,
  )
  mark(
    [
      [-0.09, 6.239],
      [-0.024, 6.233],
      [0.014, 6.235],
      [0.068, 6.244],
    ],
    [0.001, 0.007, 0.005, 0.001],
    'f4ad88',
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
  mesh.material.dispose()
  return eyes
}
export function head(data, parent, material) {
  const joint = new T.Group(),
    node = new T.Group()
  parent.add(joint)
  joint.position.set(0, 14.54, 0.08)
  joint.add(node)
  node.scale.set(0.917, 1.072, 1.018)
  node.position.set(0, -6.104, -0.22)
  const kit = paint(node, material)
  const g = data.mesh()
  const colour = Float32Array.from(data.info, (n) => n / 255)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    // Keep the bottom of the neck inside the collar as the head turns.
    const neck = 1 - T.MathUtils.smoothstep(y, 5.45, 5.94)
    const front = T.MathUtils.smoothstep(z, 1.16, 1.383)
    const bridge = 0.119 * Math.exp(-((x / 0.103) ** 2) - ((y - 6.841) / 0.259) ** 2) * front
    const jaw =
      0.192 * Math.exp(-(((y - 6.09) / 0.204) ** 2)) * T.MathUtils.smoothstep(Math.abs(x), 0.071, 0.445)
    const lip = front * (1 - T.MathUtils.smoothstep(Math.abs(y - 6.29 - 0.062 * x), 0.008, 0.046))
    const zLip = z + Math.max(0, 1.425 - 1.673 * x * x - z) * lip
    pos.setXYZ(
      i,
      x * (1 - 0.39 * neck - jaw),
      y + 0.013 * front * Math.exp(-((x / 0.126) ** 2) - ((y - 5.938) / 0.071) ** 2),
      zLip * (1 - 0.265 * neck) + neck * 0.052 + bridge,
    )
    const cut = 7.526 - 0.11 * Math.cos(12 * x + 0.84) - 0.061 * Math.sin(17 * x)
    const fringe = T.MathUtils.smoothstep(y - cut, -0.046, 0.076) * T.MathUtils.smoothstep(z, 0.84, 1.21)
    const shade = Math.max(fringe, 1 - T.MathUtils.smoothstep(y, 5.82, 6.38))
    colour[3 * i] *= 0.965 - 0.302 * shade
    colour[3 * i + 1] *= 0.984 - 0.39 * shade
    colour[3 * i + 2] *= 1 - 0.226 * shade
  }
  g.computeVertexNormals()
  g.setAttribute('dye', new T.BufferAttribute(colour, 3))
  kit.add(g)
  const eyes = features(g, kit)
  const endOfSkin = kit.count()
  curls(kit)
  spectacles(node, kit)
  const face = kit.finish()
  // Widen the eyes along the cheek and flatten the eyelids in the side
  // profile. The sockets, eyeballs, brows and accent lines all travel together.
  const coords = face.geometry.attributes.position
  for (let i = 0; i < coords.count; i++) {
    const x = coords.getX(i),
      y = coords.getY(i),
      z = coords.getZ(i)
    const eye =
      (1 - T.MathUtils.smoothstep(Math.abs(y - 7.016), 0.064, 0.158)) *
      (1 - T.MathUtils.smoothstep(Math.abs(Math.abs(x) - 0.303), 0.139, 0.25)) *
      T.MathUtils.smoothstep(z, 1.06, 1.19) *
      (1 - T.MathUtils.smoothstep(z, 1.379, 1.415))
    coords.setXYZ(i, x + (x - 0.295 * Math.sign(x)) * 0.112 * eye, y - (y - 7.016) * 0.184 * eye, z)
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
  return { joint, look }
}
