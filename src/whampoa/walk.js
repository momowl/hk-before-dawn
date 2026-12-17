import { stairs, bridges, cars, kerb, lamps } from './plan.js'
const { pavement, run, rise, start, x: cx, width } = stairs
const rail = width / 2 - 0.21
const head = 1.66
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const blocked = [
  [11.94, 109.7, 1.01, 4.33],
  ...[
    [-1, 81],
    [-1, 97],
    [1, 144],
    [-1, 153],
    [-1, 22],
    [1, 47],
  ].map(([s, z]) => [14.68 * s, z, 0.65, 1.8]),
  ...[
    [1, 180],
    [-1, 92],
    [-1, 173],
    [1, 76],
  ].map(([s, z]) => [14.98 * s, z, 0.8, 0.8]),
  [13.93, 167, 3.19, 8.21],
  [8.2, 110, 1.55, 6.17],
  ...cars.map(([x, z]) => [x, z, 1.28, 2.66]),
  ...bridges.flatMap((z) => [-1, 1].map((s) => [14.65 * s, z, 0.9, 1.93])),
  ...[155, 160, 178, 37, 21, 15].map((z) => [-11.71, z, 0.79, 0.82]),
  ...[80, 74, 27, 138].map((z) => [11.71, z, 0.79, 0.82]),
]
function ground(x, z) {
  const curb = kerb(Math.sign(x), z)
  const junction = z > 51 && z < 67
  return head + (!junction && Math.abs(x) > curb ? pavement : 0)
}
export function placeWalker(pos) {
  const bridge = bridges.find((z) => Math.abs(z - pos.z) < 1.72)
  if (bridge && Math.abs(pos.x) < 13.6 && pos.y > 5) {
    pos.y = head + rise + pavement
    return
  }
  pos.z = clamp(pos.z, 2, 195)
  pos.x = clamp(pos.x, -14.7, 14.7)
  if (!allowed(pos.x, pos.z)) pos.x = pos.x < 0 ? -1.9 : 1.9
  pos.y = ground(pos.x, pos.z)
}
function allowed(x, z) {
  if (Math.abs(x) > 14.79 || z < 2 || z > 195) return false
  for (const [px, pz, w, d] of blocked) if (Math.abs(px - x) < w && Math.abs(pz - z) < d) return false
  if (Math.abs(x) < 0.38 && lamps.some((p) => Math.abs(z - p) < 0.4)) return false
  for (const b of bridges)
    if (z > b + 1.8 && z < b + start + run && Math.abs(Math.abs(x) - cx) < width / 2 + 0.12) return false
  const side = Math.sign(x),
    curb = kerb(side, z)
  return (
    Math.abs(Math.abs(x) - curb - 0.32) > 0.24 ||
    z < 3 ||
    z > 193 ||
    (z > 48 && z < 70) ||
    (z > 102 && z < 118) ||
    (z > 138 && z < 148)
  )
}
// Substeps keep a sprint from crossing a rail in one frame. Ground and bridge paths
// overlap in plan, so a player under the deck cannot snap onto it.
export function moveWalker(pos, old) {
  const dx = pos.x - old.x,
    dz = pos.z - old.z,
    steps = Math.ceil(Math.hypot(dx, dz) / 0.1)
  pos.copy(old)
  for (let i = 0; i < steps; i++) {
    const x = pos.x + dx / steps,
      z = pos.z + dz / steps
    const b = bridges.find((v) => pos.z >= v - 2 && pos.z <= v + start + run + 0.16)
    const high = pos.y > head + pavement + 0.000001
    if (
      b &&
      (high ||
        (pos.z >= b + start + run - 0.00001 && z < b + start + run && Math.abs(Math.abs(x) - cx) < rail))
    ) {
      const onStairs = pos.z > b + start
      const aligned = Math.abs(Math.abs(x) - cx) <= rail
      if ((onStairs && z > b + start) || (z > b + 1.78 && aligned)) {
        pos.x = Math.sign(x) * clamp(Math.abs(x), cx - rail, cx + rail)
        pos.z = z
        pos.y = head + pavement + rise * clamp(1 - (z - b - start) / run, 0, 1)
      } else {
        pos.x = clamp(x, -13.52, 13.52)
        pos.z = clamp(z, b - 1.71, b + 1.78)
        pos.y = head + pavement + rise
      }
    } else {
      if (allowed(x, pos.z)) pos.x = x
      if (allowed(pos.x, z)) pos.z = z
      pos.y = ground(pos.x, pos.z)
    }
  }
}
