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

// Capture different beats of the same idle. The toe and heel positions are
// invariant even when the actor shifts between the supporting legs.
{
  const { stance, beat, support } = await import('../src/story/actors/idle.js')
  const makeSample = () => {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          -1.1, 0.03, 0.4, -1, 0.03, -0.64, 1, 0.03, 1.1, 1, 0.03, -0.17, 0.92, 4.3, 0.4, 0, 8.89, 0.7,
          1.37, 13.452, 0.31,
        ],
        3,
      ),
    )
    geometry.setIndex([0, 1, 4, 2, 3, 4, 4, 5, 6])
    return new T.Mesh(geometry)
  }
  const legs = makeSample(),
    shirt = makeSample(),
    joint = new T.Group()
  const act = stance(legs, shirt, { joint, look() {} })
  act(0)
  const { position } = legs.geometry.attributes
  const planted = position.array.slice(0, 12)
  const left = position.getX(5)
  let range = 0
  for (let tick = 0; tick < 480; tick++) {
    act(tick / 24)
    assert.deepEqual(position.array.slice(0, 12), planted)
    assert(
      [
        ...joint.position.toArray(),
        ...position.array,
        ...shirt.geometry.attributes.position.array,
      ].every(Number.isFinite),
    )
    range = Math.max(range, position.getX(5) - left)
  }
  assert(range > 1)
  const { measure } = await import('./balance.mjs')
  const balance = measure()
  // These are staging tolerances for this character in this specific pose.
  // A supported stance should not pitch forward as he shifts to the other shoe.
  const ahead = []
  const base = support()
  for (let i = 0; i < 480; i++) {
    base.place(beat(i / 24))
    const projection = balance(i / 24)
    assert(projection.f > 0 && projection.f < 1)
    assert(projection.ahead > 1.5 && projection.ahead < 5)
    ahead.push(projection.ahead)
    for (const leg of base.legs) {
      assert(Math.abs(leg.knee.distanceTo(leg.ankle) - 3.56) < 1e-6)
      assert(Math.abs(leg.knee.distanceTo(leg.hip) - 3.86) < 1e-6)
    }
  }
  assert(Math.max(...ahead) - Math.min(...ahead) < 1)
  console.log(
    'Projected COM ahead of ankle line (cm)',
    Math.min(...ahead).toFixed(2),
    Math.max(...ahead).toFixed(2),
  )
  for (const t of [0, 6, 9.4]) {
    const b = beat(t)
    base.place(b)
    const [left, right] = base.legs.map((leg) => leg.ankle.distanceTo(leg.hip))
    assert((right - left) * b.weight > 0.01)
  }
  // The two peaks, centre notch and uneven corners belong to the mesh.
  const { mouthLift } = await import('../src/story/actors/head.js')
  const lip = (x) => 6.282 + 0.038 * x + mouthLift(x, 6.282 + 0.038 * x, 1.43)
  for (const x of [-0.061, 0.059]) assert(lip(x) > lip(0) + 0.015)
  assert(lip(-0.213) < lip(0) && lip(0.213) < lip(0))
  assert(lip(-0.213) < lip(0.213))
  assert(beat(2.66).glance > 0 && beat(2.66).turn === 0)
  assert(beat(3.06).turn > 0 && beat(3.06).follow === 0)
  assert(beat(1.65).blink > 0.98)
  for (const [name, shapes] of [
    ['palm', 3],
    ['face', 1],
    ['artist', 1],
  ]) {
    const mesh = fs.readFileSync('src/story/actors/' + name + '.bin')
    const n = mesh.readUInt32LE(0),
      length = mesh.readUInt32LE(4)
    assert.equal(mesh.readUInt32LE(8), shapes)
    assert.equal(mesh.byteLength, 12 + n * 6 * shapes + length * 2 + n * 3)
    for (let i = 0; i < length; i++) assert(mesh.readUInt16LE(12 + n * 6 * shapes + i * 2) < n)
  }
  console.log('Cast meshes, foot contacts, gaze timing and weight shift OK')
}

await import('./check-neck.mjs')

await import('./check-whampoa.mjs')
