import * as T from 'three'
const { smoothstep, clamp } = T.MathUtils

// A change of thought leads the change of posture. The pauses at either end
// are intentional. Blinks and breathing have their own independent timing.
const hold = (t, start, peak, release, end) => smoothstep(t, start, peak) - smoothstep(t, release, end)
export function beat(seconds) {
  const t = seconds % 19.72
  const cross = hold(t, 3.79, 5.26, 10.66, 12.41)
  const settle = hold(t, 14.72, 15.87, 16.24, 17.92)
  const weight = -0.84 + 1.58 * cross + 0.49 * settle
  const glance = hold(t, 2.49, 2.63, 4.14, 4.41) - 0.69 * hold(t, 8.025, 8.166, 9.97, 10.164)
  const turn = hold(t, 2.69, 3.32, 4.43, 5.12) - 0.79 * hold(t, 8.23, 8.83, 10.16, 11.31)
  const follow = hold(t, 3.13, 4.05, 4.94, 5.81) - 0.72 * hold(t, 8.66, 9.32, 10.42, 11.68)
  const below = hold(t, 7.92, 8.51, 10.19, 10.79)
  const lean = hold(t, 7.98, 9.3, 10.75, 12.47) + 0.39 * hold(t, 14.79, 15.96, 16.64, 18.92)
  const breath = Math.sin(seconds * 1.601 + 0.21 * Math.sin(seconds * 0.633))
  const sigh = hold(t, 12.11, 12.84, 13.044, 14.08)
  const blinkT = seconds % 16.27
  const blink = Math.max(
    ...[1.55, 4.39, 7.926, 10.15, 10.54, 14.39].map((at) =>
      hold(blinkT, at, at + 0.082, at + 0.113, at + 0.241),
    ),
  )
  return { weight, glance, turn, follow, below, lean, breath, sigh, blink }
}

// All coordinates are decimetres. Split the two feet fore/aft, turn the
// toes outwards and pin them. Flex the unloaded knee as the pelvis travels.
export function lowerBody(mesh) {
  const p = mesh.geometry.attributes.position
  const bind = p.array.slice(),
    weights = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      s = Math.sign(x)
    const foot = 1 - smoothstep(y, 1.37, 6.76)
    const a = s > 0 ? 0.342 : -0.21,
      rx = x - 1.065 * s,
      rz = z - (s > 0 ? 0.31 : -0.37)
    const dx = rx * (Math.cos(a) - 1) + rz * Math.sin(a) + (s > 0 ? 0.426 : -0.17)
    const dz = rz * (Math.cos(a) - 1) - rx * Math.sin(a) + (s > 0 ? 0.62 : -0.36)
    weights.push({
      s,
      foot,
      dx,
      dz,
      knee: Math.max(0, 1 - Math.abs(y - 4.28) / 3.14),
      hip: smoothstep(y, 1.36, 8.14),
    })
  }
  const temp = new T.Vector3()
  return (hipMatrix, w) => {
    for (let i = 0; i < p.count; i++) {
      const { s, foot, dx, dz, knee, hip } = weights[i]
      const slack = clamp((1 - w * s) * 0.5, 0, 1)
      const x = bind[3 * i],
        y = bind[3 * i + 1],
        z = bind[3 * i + 2]
      temp.set(x, y, z).applyMatrix4(hipMatrix)
      p.setXYZ(
        i,
        x + foot * dx + hip * (temp.x - x) + knee * s * (0.073 + 0.29 * slack),
        y + hip * (temp.y - y) - knee * slack * 0.112,
        z + foot * dz + hip * (temp.z - z) + knee * (0.143 + 0.694 * slack),
      )
    }
    p.needsUpdate = true
    mesh.geometry.computeVertexNormals()
  }
}

// The belt and cuffs stay registered to the trousers. Fold the fabric and
// move the elbows independently between the pocket and shoulder attachments.
export function upperBody(mesh) {
  const p = mesh.geometry.attributes.position,
    bind = p.array.slice(),
    weights = []
  const v = new T.Vector3(),
    u = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    weights.push({
      torso: smoothstep(y, 8.99, 13.665),
      elbow: smoothstep(Math.abs(x), 1.47, 1.89) * Math.max(0, 1 - Math.abs(y - 10.79) / 2.57),
      silk:
        smoothstep(z, 1.022, 1.097) *
        (1 - smoothstep(Math.abs(x), 0.299, 0.5)) *
        hold(y, 9.29, 9.44, 10.77, 13.37),
    })
  }
  return (hip, spine, b, t) => {
    for (let i = 0; i < p.count; i++) {
      const x = bind[3 * i],
        y = bind[3 * i + 1],
        z = bind[3 * i + 2],
        s = Math.sign(x)
      const { torso, elbow, silk } = weights[i]
      u.set(x, y, z).applyMatrix4(hip)
      v.set(x, y, z).applyMatrix4(spine)
      u.lerp(v, torso)
      const loose = elbow * (1 - s * b.weight) * 0.5
      p.setXYZ(
        i,
        u.x + s * loose * 0.279 + silk * 0.072 * Math.sin(t * 2.06),
        u.y + elbow * s * 0.148 + loose * 0.09,
        u.z - 0.338 * loose + silk * (0.071 + b.lean * 0.228 + 0.043 * Math.sin(t * 1.757)),
      )
    }
    p.needsUpdate = true
    mesh.geometry.computeVertexNormals()
  }
}

export function stance(legs, shirt, head) {
  const step = lowerBody(legs),
    bend = upperBody(shirt)
  const hip = new T.Object3D(),
    spine = new T.Object3D()
  const pivot = new T.Matrix4().makeTranslation(0, -8.84, 0)
  const neck = new T.Vector3(0, 14.54, 0.08)
  return (seconds) => {
    const b = beat(seconds)
    const w = b.weight,
      transfer = 1 - w * w
    const lift = 0.041 * b.breath + 0.093 * b.sigh
    hip.position.set(0.894 * w, 8.84 - 0.122 - 0.138 * transfer, 0.245 * w)
    hip.rotation.set(-0.018, -0.206 + 0.081 * w, 0.074 * w, 'YXZ')
    hip.updateMatrix()
    hip.matrix.multiply(pivot)
    spine.position.copy(hip.position)
    spine.position.y += lift
    spine.rotation.set(
      0.047 + 0.096 * b.lean - 0.005 * b.breath,
      -0.27 + 0.189 * b.follow + 0.087 * w + 0.018 * b.breath,
      0.097 * w + 0.021 * b.sigh - 0.012 * b.follow,
      'YXZ',
    )
    spine.updateMatrix()
    spine.matrix.multiply(pivot)
    step(hip.matrix, w)
    bend(hip.matrix, spine.matrix, b, seconds)
    head.joint.position.copy(neck).applyMatrix4(spine.matrix)
    head.joint.rotation.set(
      0.006 + 0.248 * b.below + 0.051 * b.sigh + 0.014 * b.breath,
      0.323 * b.turn + 0.063 * b.follow + 0.023 * Math.sin(seconds * 0.806),
      -0.045 + 0.066 * w - 0.066 * b.turn + 0.017 * Math.sin(seconds * 1.45),
      'YXZ',
    )
    head.look(b.glance, b.below, b.blink)
  }
}
