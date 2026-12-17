// Quasi-static pose check in the character's own horizontal plane.
// Mass fractions from de Leva's segment model (reference in docs/characters.md).
// This estimates the centre of mass from the rig, not ground reaction forces.
import * as T from 'three'
import { stance, support, beat } from '../src/story/actors/idle.js'

export function measure() {
  const base = support()
  const spine = new T.Matrix4()
  const joint = new T.Group()
  const proxy = new T.Mesh(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([], 3)),
  )
  const pose = stance(proxy, proxy, { joint, look() {}, anchor: (m) => spine.copy(m) })
  const part = (x, y, z, m) => new T.Vector3(x, y, z).applyMatrix4(m)
  return (t) => {
    pose(t)
    joint.updateMatrix()
    const b = beat(t)
    base.place(b)
    const neck = part(0, 13.94, 0, spine)
    const head = part(0, 1.28, 0.43, joint.matrix)
    const mass = head.clone().multiplyScalar(0.0694)
    const add = (a, b, k, m) => mass.addScaledVector(a.clone().lerp(b, k), m)
    add(neck, base.centre, 0.5138, 0.4346)
    for (const [i, leg] of base.legs.entries()) {
      const s = i ? 1 : -1
      const shoulder = part(s * 1.63, 13.18, 0, spine)
      const elbow = part(s * 2.0, 10.86, s > 0 ? -0.62 : -0.53, spine).lerp(
        part(s * 2, 10.86, -0.55, base.hip),
        0.55,
      )
      const wrist = part(s * 1.62, 9.22, 0.85, base.hip)
      const palm = part(s * 1.11, 8.45, 0.52, base.hip)
      const foot = part(s * 1.065, 0.45, (i ? 0.31 : -0.37) + 0.375, leg.foot)
      add(shoulder, elbow, 0.5772, 0.0271)
      add(elbow, wrist, 0.4574, 0.0162)
      add(wrist, palm, 0.79, 0.0061)
      add(leg.hip, leg.knee, 0.4095, 0.1416)
      add(leg.knee, leg.ankle, 0.4459, 0.0433)
      mass.addScaledVector(foot, 0.0137)
    }
    // Interpolate the ankle baseline at the lateral position of the COM.
    const [left, right] = base.legs.map((l) => l.ankle)
    const f = (mass.x - left.x) / (right.x - left.x)
    const line = left.clone().lerp(right, f)
    const ahead = (mass.z - line.z) * 10.4
    return {
      ahead,
      f,
      mass,
      line,
      hip: base.centre.clone(),
      shoulder: part(0, 13.18, 0, spine),
      ear: part(0, 1.27, 0.292, joint.matrix),
    }
  }
}
