import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import { readMesh } from '../src/story/actors/paint.js'
import { head } from '../src/story/actors/head.js'
import { stance } from '../src/story/actors/idle.js'

// Measure the deformed skin in the shirt's frame. A correct joint angle
// alone does not preclude a bump between two joints.
const file = fs.readFileSync('src/story/actors/face.bin')
const data = await readMesh('data:application/octet-stream;base64,' + file.toString('base64'))
const actor = head(data, new T.Group(), new T.MeshBasicMaterial())
const shell = actor.joint.children[0].children.find(
  (m) => m.geometry.attributes.position.count >= data.count,
)
const p = shell.geometry.attributes.position
const spine = new T.Matrix4()
const proxy = new T.Mesh(
  new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([], 3)),
)
const pose = stance(proxy, proxy, {
  ...actor,
  anchor(matrix, frames) {
    spine.copy(matrix)
    actor.anchor(matrix, frames)
  },
})

// Slice the rear of the mesh every half-centimetre, starting above
// the shirt. A chord between endpoints accounts for the forward lean.
const edges = []
const index = data.mesh().index.array
for (let i = 0; i < index.length; i += 3) {
  for (let j = 0; j < 3; j++) {
    const a = index[i + j],
      b = index[i + ((j + 1) % 3)]
    if (a < b && p.getZ(a) < 0.3 && p.getY(a) < 7 && p.getY(a) > 4.85) edges.push([a, b])
  }
}
const points = new Map(edges.flat().map((i) => [i, new T.Vector3()]))
const mat = new T.Matrix4()
const profile = new Float64Array(21)
function deviation(t) {
  pose(t)
  shell.updateWorldMatrix(true, false)
  mat.copy(spine).invert().multiply(shell.matrixWorld)
  for (const [i, v] of points) v.fromBufferAttribute(p, i).applyMatrix4(mat)
  profile.fill(Infinity)
  for (const [i, j] of edges) {
    const a = points.get(i),
      b = points.get(j)
    if (a.y === b.y) continue
    const start = Math.max(0, Math.ceil((Math.min(a.y, b.y) - 14.4) * 20))
    const end = Math.min(20, Math.floor((Math.max(a.y, b.y) - 14.4) * 20))
    for (let k = start; k <= end; k++) {
      const f = (14.4 + k / 20 - a.y) / (b.y - a.y)
      profile[k] = Math.min(profile[k], T.MathUtils.lerp(a.z, b.z, f))
    }
  }
  let peak = 0
  for (let k = 0; k < profile.length; k++) {
    const chord = T.MathUtils.lerp(profile[0], profile[20], k / 20)
    peak = Math.max(peak, Math.abs(chord - profile[k]))
  }
  return peak * 104 // millimetres in the game world
}
let worst = 0
for (let i = 0; i < 480; i++) {
  const mm = deviation(i / 24)
  if (!i) assert(Math.abs(actor.joint.rotation.z) < 0.09, 'Opening head roll')
  // Art tolerance for this mesh only.
  assert(mm < 2.8, `Nape kink at frame ${i}: ${mm} mm`)
  worst = Math.max(worst, mm)
}
console.log('Nape, 480 frames, maximum deviation from chord (mm)', worst.toFixed(2))
