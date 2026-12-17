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

// The range on each fire door comes from the same inventory as the directory.
const { roomRange, hall, inWing, moveInHall, neighbours, roomsOn } = await import(
  '../src/story/floors.js'
)
for (let floor = 1; floor <= 5; floor++) assert.equal(roomRange(floor), floor + '01 – ' + floor + '08')
assert.deepEqual([...neighbours.map((room) => room.number), 507].sort(), roomsOn(5))
const foyerX = 0.36
function walkFrom(x, z, dx, dz, room = false, fire = false) {
  for (let n = 0; n < 150; n++) {
    ;[x, z] = moveInHall(x, z, dx, dz, foyerX, room, fire)
    if (z < 5 || (z >= 7 && !inWing(x, z))) break
  }
  return [x, z]
}
for (const door of neighbours) {
  const [x, z] = walkFrom(door.x, door.number === 508 ? 6 : hall.axis, 0, -door.side * 0.07, true, true)
  assert(Math.abs(x - door.x) < 0.01)
  assert((z - door.z) * door.side >= 0.38, 'A locked guest door must block walking')
}
assert(walkFrom(foyerX, 6, 0, -0.1)[1] > 5)
assert(walkFrom(foyerX, 6, 0, 0.1)[1] < 7)
assert(walkFrom(foyerX, 6, 0, -0.1, true)[1] < 5)
assert(walkFrom(foyerX, 6, 0, 0.1, false, true)[1] >= 7)
assert(walkFrom(hall.elbow, 6, 0, 0.1)[1] > 12)
assert(walkFrom(hall.elbow, hall.axis, 0.1, 0)[0] > 12)
assert(walkFrom(12, hall.axis, -0.1, 0)[0] > hall.core)
assert(walkFrom(hall.elbow, 8.9, 0.1, 0)[0] < hall.east)
assert(walkFrom(hall.elbow, hall.axis, 0, -0.1)[1] < 6)
console.log('Hotel directory, locked rooms, guest corridor and stair thresholds OK')
