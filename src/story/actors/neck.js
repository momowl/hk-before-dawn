import * as T from 'three'

// Same bind pose for the cranium and the neck. Coordinates are local
// to the unposed shirt. +Z is the direction the actor is facing.
export const headOrigin = new T.Vector3(0, 14.54, 0.08)
const { smoothstep } = T.MathUtils

// Three overlapping joints: base of neck, mid-cervical, base of skull.
// These shares are animation controls for this actor, not motion limits.
export function neckMotion(head) {
  const joints = [
    new T.Vector3(0, 14.162, 0.019),
    new T.Vector3(0, 14.813, 0.085),
    new T.Vector3(0, 15.506, 0.209),
  ]
  const frames = joints.map(() => new T.Matrix4())
  const relative = new T.Quaternion(),
    partial = new T.Quaternion()
  const pivot = new T.Vector3(),
    offset = new T.Vector3(),
    rotation = new T.Quaternion()
  return (spine, aim, nod) => {
    relative.copy(spine.quaternion).invert().multiply(aim)
    let parent = spine.matrix
    for (let i = 0; i < frames.length; i++) {
      // Rotate each section around its proximal joint. Transport the
      // next pivot with the preceding section so the head travels too.
      const share = i === 0 ? 0.235 + 0.083 * nod : i === 1 ? 0.547 + 0.087 * nod : 1
      rotation.copy(spine.quaternion).multiply(partial.identity().slerp(relative, share))
      const frame = frames[i].makeRotationFromQuaternion(rotation)
      pivot.copy(joints[i]).applyMatrix4(parent)
      frame.setPosition(pivot.sub(offset.copy(joints[i]).applyQuaternion(rotation)))
      parent = frame
    }
    head.joint.position.copy(headOrigin).applyMatrix4(parent)
    head.joint.quaternion.copy(aim)
    head.anchor?.(spine.matrix, frames)
  }
}

// The back of the neck should continue up to the hairline. Blend the
// nape into the skull without changing the front edge of the jaw.
export function fairNape(pos) {
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    if (y < 5.42 || y > 6.769 || z > 0.119) continue
    const fade =
      smoothstep(y, 5.42, 5.87) * (1 - smoothstep(y, 6.452, 6.769)) * (1 - smoothstep(z, -0.202, 0.119))
    const curve = 0.152 + 0.056 * (y - 5.65) - 0.515 * Math.sqrt(Math.max(0, 1 - (x / 0.488) ** 2))
    pos.setZ(i, T.MathUtils.lerp(z, curve, fade * (1 - smoothstep(Math.abs(x), 0.354, 0.482))))
  }
}

// Blend adjacent bone transforms in bind space. The front and back of
// the same cross-section share a height; only the rigid jaw overrides it.
export function neckRig(node, face, skinCount) {
  node.updateMatrix()
  const rest = new T.Matrix4().setPosition(headOrigin).multiply(node.matrix)
  const pose = Array.from({ length: 4 }, () => new T.Matrix4())
  const { position: pos, normal } = face.geometry.attributes
  const band = []
  for (let i = 0; i < skinCount; i++) {
    const p = new T.Vector3().fromBufferAttribute(pos, i)
    const y = p.y,
      z = p.z
    if (y > 6.78 || z > 1.084) continue
    const jaw = smoothstep(y + 0.614 * (z - 0.43), 6.018, 6.331) * smoothstep(z, 0.135, 0.396)
    const rigid = smoothstep(y, 5.53, 5.842) * Math.max(jaw, smoothstep(z, 0.757, 1.014))
    const h = y + 0.756 * rigid
    const w0 = smoothstep(h, 5.235, 5.723)
    const w1 = smoothstep(h, 5.636, 6.156)
    const w2 = smoothstep(h, 6.053, 6.722)
    if (w2 >= 1 || rigid === 1) continue
    const n = new T.Vector3().fromBufferAttribute(normal, i)
    band.push({ i, p, n, weights: [1 - w0, w0 - w1, w1 - w2, w2] })
  }
  const inv = new T.Matrix4(),
    v = new T.Vector3(),
    a = new T.Vector3()
  const nmat = pose.map(() => new T.Matrix3())
  return (spine, frames) => {
    node.parent.updateMatrix()
    inv.multiplyMatrices(node.parent.matrix, node.matrix).invert()
    for (let i = 0; i < 4; i++) {
      pose[i].multiplyMatrices(inv, i ? frames[i - 1] : spine).multiply(rest)
      nmat[i].getNormalMatrix(pose[i])
    }
    for (const { i, p, n, weights } of band) {
      v.set(0, 0, 0)
      for (let j = 0; j < 4; j++)
        if (weights[j]) v.addScaledVector(a.copy(p).applyMatrix4(pose[j]), weights[j])
      v.toArray(pos.array, 3 * i)
      v.set(0, 0, 0)
      for (let j = 0; j < 4; j++)
        if (weights[j]) v.addScaledVector(a.copy(n).applyMatrix3(nmat[j]), weights[j])
      v.normalize().toArray(normal.array, 3 * i)
    }
    pos.needsUpdate = normal.needsUpdate = true
  }
}
