// Both stations are attached to measured street-facing segments, not to camera poses.
import * as T from 'three'
import { random } from './art.js'

export function focusBay(name, p, a, level) {
  if (level !== 4) return
  const [x, , z] = p(a, 0, 0)
  if (name === '中英樓' && Math.abs(x + 10.13) < 0.2 && Math.abs(z + 7.08) < 0.2) return 'north'
  if (name === '中美樓' && Math.abs(x + 1.23) < 0.2 && Math.abs(z - 5.35) < 0.2) return 'south'
}

// A shallow bay window, open shutters and a sill. No accessible interior.
export function opposite(pen, F, side, a, y, w, h) {
  const { p, box, panel } = F,
    { quad, cable } = pen
  const warm = side === 'south',
    rand = random(warm ? 957 : 615)
  const frame = warm ? '215057' : '6b3439',
    trim = warm ? '69aba6' : 'bc8268',
    dark = '211c32'
  const q = (x, t, d) => p(a + x, y + t, d)
  const part = (x, t, d, width, height, depth, ...style) =>
    box(a + x, y + t, d, width, height, depth, ...style)
  const rod = (A, B, r = 0.014, col = dark) => cable(q(...A), q(...B), r, 0, col, 1, 6)
  const W = w / 2
  pen.layer(warm ? '中美樓 · 金窗' : '中英樓 · 青窗')
  part(0, h / 2, 0.06, w + 0.17, h + 0.22, 0.12, dark)
  panel(a, y + h / 2, 0.125, w, h, 'ffffff', warm ? 'amber' : 'cyan', 1.08)
  for (let s of [-1, 1]) {
    part(s * W, h / 2, 0.275, 0.09, h + 0.1, 0.32, frame)
    part(s * W, h / 2, 0.451, 0.031, h, 0.029, trim)
    part(s * 0.51, h / 2, 0.18, 0.037, h, 0.067, dark)
    part(0, s < 0 ? -0.06 : h + 0.08, 0.29, w + 0.26, 0.13, 0.64, trim)
    // A pair of narrow outward hinged casements.
    const outer = s * W,
      inner = s * (W - 0.23)
    for (let t of [0.09, 0.68, h - 0.31]) rod([outer, t, 0.46], [inner, t, 0.95], 0.026, frame)
    rod([inner, 0.09, 0.95], [inner, h - 0.31, 0.95], 0.024, trim)
    quad(
      q(outer, 0.09, 0.46),
      q(inner, 0.09, 0.95),
      q(inner, h - 0.31, 0.95),
      q(outer, h - 0.31, 0.46),
      warm ? '487471' : '60516d',
      'w2',
      0.14,
    )
    rod([outer, h + 0.12, 0.1], [outer, h + 0.48, 0.95], 0.018)
  }
  for (let i = 0; i < 5; i++) part(0, h - 0.04 - 0.059 * i, 0.33, w, 0.031, 0.15, trim)
  part(0, h - 0.33, 0.3, w, 0.052, 0.22, dark)
  const cloth = warm ? ['d26839', 'a43333'] : ['327881', '23515d']
  for (let k = 0; k < 22; k++) {
    const u = (w + 0.26) / 22,
      x = -W - 0.13 + k * u
    const point = (x, d) => q(x, h + 0.25 - 0.23 * d, d)
    quad(point(x, 1.13), point(x + u, 1.13), point(x + u, 0.07), point(x, 0.07), cloth[k % 2])
    part(x + u / 2, h - 0.06, 1.13, u, 0.1, 0.027, cloth[k % 2])
  }
  part(0, -0.107, 0.67, w + 0.32, 0.09, 0.79, frame)
  for (const t of [0.03, 0.31]) part(0, t, 1.03, w + 0.24, 0.026, 0.029, dark)
  for (let k = 0; k <= 13; k++) part((w + 0.18) * (k / 13 - 0.5), 0.11, 1.03, 0.018, 0.43, 0.018, dark)
  // Two clusters of leaves built from angled, folded pairs of triangles.
  for (let i = 0; i < 3; i++) {
    const x = (warm ? 1 : -1) * (-0.79 + i * 0.253),
      z = 0.65 + 0.05 * i
    const height = 0.14 + rand() * 0.13
    part(x, height / 2, z, 0.205, height, 0.21, i % 2 ? 'c68159' : '714034')
    part(x, height, z, 0.229, 0.047, 0.23, 'e39c69')
    for (let j = 0; j < 13; j++) {
      const az = rand() * Math.PI * 2,
        l = 0.17 + rand() * 0.45
      const dx = Math.cos(az),
        dz = Math.sin(az)
      const leaf = (v, b, t) => q(x + l * (v * dx + b * dz), height + l * t, z + l * (v * dz - b * dx))
      const bottom = leaf(0, 0, 0),
        tip = leaf(0.49, 0, 0.12 + rand() * 0.97)
      const ridge = leaf(0.21, 0, 0.51)
      quad(bottom, leaf(0.19, 0.09, 0.45), tip, ridge, ['15403c', '316151', '699955'][j % 3])
      quad(bottom, ridge, tip, leaf(0.24, -0.08, 0.38), '193c3d')
    }
  }
  // Folded red paper birds hang from the outer corners.
  const s = warm ? 0.64 : -0.64
  rod([s, h, 0.94], [s, 1.05, 0.94], 0.008, 'f7d5a4')
  const bird = (x, t, d) => q(s + x, 1 + t, 0.94 + d)
  for (let k of [-1, 1]) {
    quad(
      bird(-0.15, 0.07, 0),
      bird(0.01, -0.12, 0.027),
      bird(0.17, 0.04, 0),
      bird(0.05, 0.096, 0),
      'ff4525',
      'white',
      0.82,
    )
    const A = bird(-0.07, 0.008, 0.018 * k)
    quad(
      A,
      bird(0.22, 0.19, 0.205 * k),
      bird(0.059, -0.05, 0.023 * k),
      A,
      k === 1 ? 'ff762c' : 'bc152d',
      'white',
      0.9,
    )
  }
  const base = bird(-0.07, 0.012, 0.021)
  quad(base, bird(-0.205, 0.18, 0.021), bird(-0.21, 0.075, 0.021), base, 'ff4124', 'white', 0.96)
  rod([s, 0.95, 0.94], [s, 0.66, 0.94], 0.007, 'dd4432')
  part(s, 0.602, 0.94, 0.055, 0.15, 0.013, 'fa2c24', 0.89)
  const eye = q(0, 0.83, 0.98)
  return { eye, side }
}

// Exercise nine parallel lines across the central aperture, including at eye height.
export function checkViews(geo, windows) {
  const { north, south } = windows
  const meshes = geo.map((g) => new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })))
  const delta = new T.Vector3(...south.eye).sub(new T.Vector3(...north.eye))
  const distance = delta.length()
  delta.normalize()
  let clear = 0
  for (const x of [-0.16, 0, 0.16])
    for (const y of [-0.15, 0, 0.15]) {
      const from = new T.Vector3(...north.eye).add(new T.Vector3(x, y, 0))
      const hit = new T.Raycaster(from, delta, 0.01, distance - 0.01).intersectObjects(meshes, false)[0]
      if (hit) console.warn('Obstruction', x, y, hit.object.geometry.name, hit.point.toArray())
      else clear++
    }
  for (const mesh of meshes) mesh.material.dispose()
  return { north: north.eye, south: south.eye, distance, clear }
}
