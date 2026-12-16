import fs from 'node:fs'
import assert from 'node:assert/strict'

const json = (name) => JSON.parse(fs.readFileSync('data/' + name + '.json'))
const buildings = json('buildings'),
  map = json('streets')
assert.equal(buildings.length, 156)
for (const [name, height] of [
  ['中英樓', 45.5],
  ['中美樓', 45.1],
  ['中原樓', 45.3],
]) {
  const b = buildings.find((b) => b.name === name)
  assert.equal(b.floors, 15)
  assert(Math.abs(b.top - b.base - height) < 0.01)
}
const line = map.roads.find((r) => r.name.startsWith('美安街')).path
assert.deepEqual(line, [
  [-41.73, 0],
  [41.73, 0],
])
const sky = fs.readFileSync('public/sky.bin')
assert.equal(sky.length, 144 * 96 * 36 * 3)
assert(sky[(35 * 96 * 144 + 48 * 144 + 72) * 3] > sky[(48 * 144 + 72) * 3])
console.log('Street, building heights and visibility grid OK')
if (process.argv[2]) {
  const glb = fs.readFileSync(process.argv[2])
  assert.equal(glb.toString('ascii', 0, 4), 'glTF')
  assert.equal(glb.readUInt32LE(4), 2)
  assert.equal(glb.readUInt32LE(8), glb.length)
  const g = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
  assert(g.images[0].bufferView != null)
  assert(g.nodes.some((n) => n.name?.includes('中美樓')))
  let triangles = 0
  for (const m of g.meshes)
    for (const p of m.primitives) {
      const pos = g.accessors[p.attributes.POSITION]
      assert([...pos.min, ...pos.max].every(Number.isFinite))
      triangles += (p.indices == null ? pos.count : g.accessors[p.indices].count) / 3
    }
  console.log(g.meshes.length, 'meshes,', triangles, 'triangles, embedded atlas OK')
}
