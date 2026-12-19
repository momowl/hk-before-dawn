import * as T from 'three'
import { builder } from '../geometry.js'

// The two projecting bays of Kam Tao Court face +X, at x = -18.6 m.
// Keep the light just outside the glazing, parallel to both bays. Only the
// local roll changes. Awnings and air conditioners can occlude the light.
export const period = 12
export const centre = [-18.18, 19.7, 137.38]
export function pose(obj, seconds) {
  obj.position.set(...centre)
  obj.scale.set(1, 1, 0.16)
  obj.rotation.set(0, Math.PI / 2, 0.19 - (seconds / period) * 2 * Math.PI, 'YXZ')
}
function clip(mesh) {
  const times = [],
    rotations = []
  const sample = new T.Object3D()
  for (let i = 0; i <= period * 12; i++) {
    const t = i / 12
    pose(sample, t)
    times.push(t)
    rotations.push(...sample.quaternion.toArray())
  }
  return new T.AnimationClip('雙魚 · Tidal orbit', period, [
    new T.QuaternionKeyframeTrack(mesh.uuid + '.quaternion', times, rotations),
  ])
}

const rose = 'ff236e',
  aqua = '31ceff',
  lemon = 'ffd883',
  pearl = 'ffadca'
export function neon(rects) {
  const pen = builder(rects)
  pen.layer('潮汐祭 · 雙魚')
  const { box } = pen.frame(0, 0)
  const lines = []
  function tube(points, color, r = 0.045, z = 0, power = 1.66) {
    for (let i = 1; i < points.length; i++) {
      pen.cable([...points[i - 1], z], [...points[i], z], r, 0, color, 1, 6, power * 0.73)
    }
    lines.push({ points, color, r })
  }
  // An open cage with ceramic separators, narrow returns and a different colour on each rim.
  for (const sign of [-1, 1]) {
    for (const vertical of [false, true]) {
      const span = vertical ? 6.96 : 6.12
      const edge = vertical ? 6.12 : 6.96
      const xy = (t, d) => (vertical ? [sign * (edge - d), t] : [t, sign * (edge - d)])
      const rail = (t, d, z, len, width, depth, col, glow = 0) =>
        box(...xy(t, d), z, vertical ? width : len, vertical ? len : width, depth, col, glow)
      for (const back of [-1, 1]) {
        for (const d of [0, 0.79]) {
          rail(0, d, back * 0.28, 2 * (span - d), 0.078, 0.09, '573856')
          tube([xy(-span + d, d), xy(span - d, d)], back === 1 ? pearl : aqua, 0.035, back * 0.35, 1.45)
        }
        rail(0, 0.39, back * 0.3, 2 * (span - 0.39), 0.035, 0.045, 'c988ae', 0.76)
      }
      const n = vertical ? 16 : 12
      const step = (2 * (span - 0.81)) / n
      for (let i = 0; i <= n; i++) {
        const t = -span + 0.81 + i * step
        rail(t, 0.39, 0, 0.062, 0.89, 0.67, '503450')
        rail(t, 0.39, 0.36, 0.041, 0.86, 0.04, 'ffc0dc', 1.49)
        if (i === n) continue
        const col = [aqua, '769bff', rose, lemon][(i + (vertical ? 0 : 2)) % 4]
        for (const d of [0.13, 0.64]) {
          rail(t + step * 0.5, d, 0, step * 0.84, 0.09, 0.4, col, 1.11)
        }
        for (let k = 1; k < 4; k++) rail(t + (k * step) / 4, 0.39, 0.26, 0.028, 0.75, 0.055, col, 1.15)
        if ((i + sign) % 4 !== 1) rail(t + step * 0.5, 0.39, -0.28, step * 0.77, 0.49, 0.033, col, 0.87)
      }
      for (const [d, z, c, r] of [
        [1.04, -0.23, rose, 0.082],
        [1.18, 0.22, aqua, 0.051],
        [1.32, 0.09, rose, 0.034],
      ]) {
        tube([xy(-span + d, d), xy(span - d, d)], c, r, z)
      }
    }
    for (const s of [-1, 1]) {
      box(sign * 5.72, s * 6.56, 0, 0.76, 0.76, 0.48, '423354')
      for (const k of [-1, 1]) box(sign * 5.72 + k * 0.15, s * 6.56, 0, 0.1, 0.61, 0.83, lemon, 1.65)
    }
  }
  // A pair of carp chase each other's tails. Every contour is a bent tube,
  // with separate whiskers, fins and broken trails at different depths.
  for (const s of [1, -1]) {
    const main = s > 0 ? rose : aqua,
      accent = s > 0 ? lemon : pearl
    function bend(points, c = main, r = 0.063, z = 0.08) {
      const curve = new T.SplineCurve(points.map(([x, y]) => new T.Vector2(x * s, y * s)))
      tube(
        curve.getPoints((points.length - 1) * 5).map((v) => v.toArray()),
        c,
        r,
        s * z,
      )
    }
    bend(
      [
        [-3.12, -0.64],
        [-3.1, 1.36],
        [-2.18, 2.93],
        [-0.53, 3.64],
        [1.34, 3.25],
        [2.55, 2.06],
        [2.86, 1.03],
        [1.76, 0.53],
        [0.61, 0.74],
        [-0.69, 1.6],
        [-1.8, 1.61],
        [-2.55, 0.9],
        [-3.12, -0.64],
      ],
      main,
      0.092,
    )
    bend([
      [-3.12, -0.64],
      [-2.55, -1.08],
      [-1.91, -2.31],
      [-1.54, -2.72],
      [-2.77, -2.25],
      [-3.46, -1.25],
      [-3.12, -0.64],
    ])
    bend(
      [
        [-3.39, -1.17],
        [-4.13, -1.79],
        [-4.09, -0.32],
        [-3.51, 0.56],
        [-3.1, 0.83],
      ],
      accent,
      0.05,
    )
    bend(
      [
        [-2.16, 2.91],
        [-1.46, 3.76],
        [-0.64, 4.07],
        [0.18, 3.99],
        [0.35, 3.57],
      ],
      accent,
      0.048,
    )
    bend(
      [
        [0.69, 0.79],
        [-0.23, 0.26],
        [-1.27, 0.47],
        [-0.69, 1.56],
      ],
      accent,
      0.057,
    )
    bend(
      [
        [1.53, 0.57],
        [1.22, 1.17],
        [1.24, 1.97],
        [1.73, 2.94],
      ],
      accent,
      0.056,
    )
    bend(
      [
        [-2.94, 0.69],
        [-2.02, 2.19],
        [-0.41, 2.79],
        [1.14, 2.51],
      ],
      accent,
      0.037,
    )
    bend(
      [
        [2.67, 0.87],
        [3.34, 1.2],
        [3.88, 2.15],
        [3.74, 2.69],
      ],
      main,
      0.042,
    )
    for (let k = 0; k < 3; k++)
      bend(
        [
          [-0.9 + k * 0.64, 2.69],
          [-0.77 + k * 0.64, 2.28],
          [-1.1 + k * 0.64, 1.92],
        ],
        main,
        0.034,
      )
    const eye = Array.from({ length: 21 }, (_, i) => [
      s * (2.12 + 0.21 * Math.cos((i * Math.PI) / 10)),
      s * (1.61 + 0.21 * Math.sin((i * Math.PI) / 10)),
    ])
    tube(eye, 'fff1c6', 0.071, s * 0.18)
    for (let j = 0; j < 2; j++)
      bend(
        [
          [-4.25, 1.33 + j * 0.45],
          [-3.73, 2.62 + j * 0.37],
          [-2.5, 3.84 + j * 0.38],
          [-1, 4.53 + j * 0.38],
          [1.29, 4.51 + j * 0.37],
          [2.96, 3.69 + j * 0.32],
        ],
        j ? main : accent,
        0.034,
        -0.19,
      )
  }
  return { geometry: pen.finish()[0], pose, clip, glow: () => halo(lines), period }
}

// Only the soft scattered light is a sprite in the frame's local plane.
// Baking it once from the tube paths avoids extra full-screen blur passes.
function halo(lines) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 768
  const ctx = canvas.getContext('2d')
  ctx.translate(384, 384)
  ctx.scale(40, -40)
  ctx.lineJoin = ctx.lineCap = 'round'
  for (const { points, color, r } of lines) {
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.lineWidth = r * 3
    ctx.strokeStyle = '#' + color
    ctx.stroke()
  }
  const blur = document.createElement('canvas')
  blur.width = blur.height = 768
  const g = blur.getContext('2d')
  for (const radius of [30, 8]) {
    g.filter = 'blur(' + radius + 'px)'
    g.drawImage(canvas, 0, 0)
  }
  const mesh = new T.Mesh(
    new T.PlaneGeometry(19.2, 19.2),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(blur),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      opacity: 0.24,
      forceSinglePass: true,
    }),
  )
  mesh.position.z = 0.45
  return mesh
}
