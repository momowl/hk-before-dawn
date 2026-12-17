import assert from 'node:assert/strict'
import fs from 'node:fs'
import { Vector3 } from 'three'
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
