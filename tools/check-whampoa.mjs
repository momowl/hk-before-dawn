import assert from 'node:assert/strict'
import fs from 'node:fs'
import { Vector3, Object3D, Quaternion } from 'three'
import { frontages, tenants } from '../src/whampoa/tenants.js'
import { lettering } from '../src/whampoa/lettering.js'
import { neon, period } from '../src/whampoa/neon.js'
import { placeWalker, moveWalker } from '../src/whampoa/walk.js'
const file = JSON.parse(fs.readFileSync('data/whampoa.json'))
assert.equal(file.blocks.length, 142)
for (let b of file.blocks) {
  assert(b.top > b.base)
  assert(b.ring.length >= 3 && b.ring.flat().every(Number.isFinite))
}
assert(file.blocks.some((t) => t.name === '金柏苑第３座' && t.floors === 15))
assert(file.blocks.some((t) => t.name.includes('棕櫚苑') && t.floors === 16))
const vol = fs.readFileSync('public/whampoa.bin')
assert.equal(vol.length, 80 * 192 * 36 * 3)
const sample = (x, z, y) => vol[(80 * 192 * y + z * 80 + x) * 3]
assert(sample(40, 96, 35) > sample(40, 96, 0))
function step(p, x, z) {
  const old = p.clone()
  p.x += x
  p.z += z
  moveWalker(p, old)
  assert(p.toArray().every(Number.isFinite))
}
for (const b of [30, 121])
  for (const side of [-1, 1]) {
    const p = new Vector3(side * 12.64, 1.82, b + 16)
    placeWalker(p)
    for (let n = 0; n < 64; n++) {
      const old = p.y
      step(p, 0, -0.25)
      assert(p.y >= old - 0.001 && p.y < old + 0.16)
    }
    assert(Math.abs(p.y - 7.22) < 0.001)
    step(p, 0, -3)
    assert(p.z > b - 1.75)
    step(p, -side * 25.28, 0)
    assert(Math.abs(p.x + side * 12.64) < 0.001)
    step(p, 0, 17)
    assert(p.z >= b + 15 && Math.abs(p.y - 1.82) < 0.001)
    const under = new Vector3(2, 1.66, b + 5)
    step(under, 0, -10)
    assert(Math.abs(under.y - 1.66) < 0.001 && Math.abs(under.z - b + 5) < 0.01)
  }
const cab = new Vector3(-7.7, 1.66, 147)
step(cab, 0, -9)
assert(cab.z > 143)
const station = new Vector3(12.5, 1.82, 178)
step(station, 0, -9)
assert(station.z > 175)
console.log('Whampoa geometry, sky volume, both bridge crossings, underpasses and collision bounds OK')

const units = [...frontages()]
assert.equal(units.length, 66)
assert.equal(tenants.length, units.length)
assert.equal(new Set(tenants.map(([cn]) => cn)).size, units.length)
assert(new Set(tenants.map(([cn]) => cn.length)).size >= 6)
assert.equal(new Set(units.map((u) => u.kind)).size, 8)
const regions = []
lettering({
  tile(key, x, y, w, h) {
    assert(x >= 0 && y >= 0 && x + w <= 4096 && y + h <= 768, key)
    for (const a of regions)
      assert(
        x + w <= a.x || x >= a.x + a.w || y + h <= a.y || y >= a.y + a.h,
        key + ' overlaps ' + a.key,
      )
    regions.push({ key, x, y, w, h })
  },
})
const tiles = new Set(regions.map((t) => t.key))
for (const { id, w, kind } of units) {
  assert(tiles.has('shop' + id))
  assert(w > 3.6)
  if (kind === 'counter') assert(tiles.has('special' + id) && tiles.has('menu' + id))
}
for (const side of [-1, 1]) {
  const row = units.filter((u) => u.side === side)
  const total = row.reduce((length, u) => length + u.w, 0)
  assert(Math.abs(total - (56 + 75 + (side === 1 ? 22 : 49) + 43)) < 1e-7)
}

// Check the projected sign against the actual Kam Tao Court wall. It may
// roll in the wall plane, but never swing out into the street or drift.
const sign = neon({ white: [0, 0, 1, 1] })
const obj = new Object3D()
const animation = sign.clip(obj)
const [turn] = animation.tracks
assert.equal(animation.tracks.length, 1)
assert(turn.name.endsWith('.quaternion'))
const tower = file.blocks.find((b) => b.name === '黃埔花園錦桃苑第八座')
const xs = tower.ring.map((p) => p[0]),
  zs = tower.ring.map((p) => p[1])
const anchor = new Vector3()
sign.pose(obj, 0)
anchor.copy(obj.position)
const distance = anchor.x - Math.max(...xs)
assert(distance > 0.1 && distance < 0.6)
const { radius } = sign.geometry.boundingSphere
assert(anchor.y - radius > tower.base && anchor.y + radius < tower.top)
assert(anchor.z - radius > Math.min(...zs) && anchor.z + radius < Math.max(...zs))
const normal = new Vector3(1, 0, 0)
assert.equal(animation.duration, period)
const first = new Quaternion().fromArray(turn.values)
const last = new Quaternion().fromArray(turn.values, turn.values.length - 4)
assert(first.angleTo(last) < 0.001)
assert(
  first.angleTo(new Quaternion().fromArray(turn.values, Math.floor(turn.times.length / 2) * 4)) > 2.8,
)
for (const [i, t] of turn.times.entries()) {
  sign.pose(obj, t)
  assert(obj.position.equals(anchor))
  assert(new Vector3(0, 0, 1).applyQuaternion(obj.quaternion).distanceTo(normal) < 1e-6)
  assert(obj.quaternion.angleTo(new Quaternion().fromArray(turn.values, 4 * i).normalize()) < 0.0001)
}
console.log('Whampoa shopfronts, atlas bounds, wall registration and rotation loop OK')
