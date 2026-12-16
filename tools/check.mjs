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

// Detail cells can be removed only once their entire bounds lie beyond the
// transition. Zooming must recover the same original indices without a rebuild.
const { localDetail, viewScale } = await import('../src/distance.js')
const T = await import('three')
const sample = new T.BufferGeometry()
sample.setAttribute(
  'position',
  new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 60, 0, 0, 61, 0, 0, 61, 1, 0], 3),
)
sample.setIndex([0, 1, 2, 3, 4, 5])
sample.computeBoundingSphere()
const { draw, update } = localDetail(sample)
const eye = new T.Vector3()
update(eye, viewScale(66))
assert.equal(draw.drawRange.count, 3)
update(eye, viewScale(28))
assert.equal(draw.drawRange.count, 6)
update(eye.set(150, 0, 0), viewScale(66))
assert.equal(draw.drawRange.count, 0)
update(eye.set(60, 0, 0), viewScale(66))
assert.deepEqual(Array.from(draw.index.array.slice(0, 3)), [3, 4, 5])
assert.deepEqual(Array.from(sample.index.array), [0, 1, 2, 3, 4, 5])
console.log('Culling, zoom recovery and export geometry OK')
