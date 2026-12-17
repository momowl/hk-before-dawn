import * as T from 'three'
const { smoothstep } = T.MathUtils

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

// All distances use the character's decimetre space. Each ankle is fixed.
// Solve the two possible hip heights first. The shorter reach limits the
// pelvis, so the loaded knee stays nearly straight without stretching.
const shinLength = 3.56,
  thighLength = 3.86,
  hipLevel = 8.18
const footY = 0.78

function leg(s) {
  const bindAnkle = new T.Vector3(1.065 * s, footY, s > 0 ? 0.31 : -0.37)
  const ankle = new T.Vector3(s > 0 ? 1.23 : -1.12, footY, s > 0 ? 0.414 : -0.377)
  const bindKnee = new T.Vector3(0.923 * s, 4.34, bindAnkle.z + 0.184)
  const socket = new T.Vector3(0.726 * s, hipLevel, 0)
  const toe = s > 0 ? 0.252 : -0.104
  const foot = new T.Matrix4().makeRotationY(toe)
  foot.setPosition(ankle.clone().sub(bindAnkle.clone().applyMatrix4(foot)))
  const pole = new T.Vector3(Math.sin(toe), 0, Math.cos(toe))
  function bone(start, end) {
    const axis = end.clone().sub(start).normalize()
    const target = new T.Vector3(),
      rotation = new T.Quaternion()
    const matrix = new T.Matrix4(),
      offset = new T.Vector3()
    return {
      matrix,
      place(a, b) {
        rotation.setFromUnitVectors(axis, target.subVectors(b, a).normalize())
        matrix.makeRotationFromQuaternion(rotation)
        matrix.setPosition(offset.copy(start).applyQuaternion(rotation).negate().add(a))
      },
    }
  }
  const shin = bone(bindAnkle, bindKnee),
    thigh = bone(bindKnee, socket)
  const knee = new T.Vector3(),
    hip = new T.Vector3(),
    axis = new T.Vector3(),
    forward = new T.Vector3()
  return {
    ankle,
    knee,
    hip,
    foot,
    shin: shin.matrix,
    thigh: thigh.matrix,
    extent(pelvis) {
      hip.copy(socket).applyMatrix4(pelvis)
      const reach = shinLength + thighLength - 0.0085
      return ankle.y - hip.y + Math.sqrt(reach * reach - (ankle.x - hip.x) ** 2 - (ankle.z - hip.z) ** 2)
    },
    solve(pelvis) {
      hip.copy(socket).applyMatrix4(pelvis)
      const d = axis.subVectors(hip, ankle).length()
      axis.divideScalar(d)
      const along = (shinLength ** 2 - thighLength ** 2 + d * d) / (2 * d)
      const out = Math.sqrt(Math.max(0, shinLength ** 2 - along * along))
      forward.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize()
      knee.copy(ankle).addScaledVector(axis, along).addScaledVector(forward, out)
      shin.place(ankle, knee)
      thigh.place(knee, hip)
    },
  }
}

export function support() {
  const legs = [leg(-1), leg(1)]
  const hip = new T.Matrix4(),
    pivot = new T.Matrix4().makeTranslation(0, -hipLevel, 0)
  const tilt = new T.Euler(0, 0, 0, 'YXZ'),
    centre = new T.Vector3()
  return {
    legs,
    hip,
    centre,
    place(b) {
      const w = b.weight
      centre.set(0.04 + 0.838 * w, 0, 0.312 + 0.241 * w - 0.136 * b.lean)
      tilt.set(-0.032, -0.138 + 0.035 * w, 0.132 * w)
      hip.makeRotationFromEuler(tilt).setPosition(centre).multiply(pivot)
      const a = legs[0].extent(hip),
        c = legs[1].extent(hip)
      // Smooth the instant of double support.
      centre.y = (a + c - Math.hypot(a - c, 0.029)) * 0.5
      hip.elements[13] += centre.y
      for (const leg of legs) leg.solve(hip)
    },
  }
}

export function lowerBody(mesh, base) {
  const p = mesh.geometry.attributes.position
  const bind = p.array.slice(),
    weights = []
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      leg = base.legs[p.getX(i) > 0 ? 1 : 0]
    if (y < 2.51) weights.push([leg.foot, leg.shin, smoothstep(y, 1.324, 2.51)])
    else if (y < 5.13) weights.push([leg.shin, leg.thigh, smoothstep(y, 3.51, 5.13)])
    else weights.push([leg.thigh, base.hip, smoothstep(y, 6.56, 7.93)])
  }
  const a = new T.Vector3(),
    b = new T.Vector3()
  return () => {
    for (let i = 0; i < p.count; i++) {
      const [m, n, k] = weights[i]
      a.fromArray(bind, 3 * i)
      b.copy(a).applyMatrix4(n)
      a.applyMatrix4(m)
        .lerp(b, k)
        .toArray(p.array, 3 * i)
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
        u.x + s * loose * 0.141 + silk * 0.072 * Math.sin(t * 2.06),
        u.y + elbow * s * 0.148 + loose * 0.09,
        u.z - 0.116 * loose + silk * (0.071 + b.lean * 0.228 + 0.043 * Math.sin(t * 1.757)),
      )
    }
    p.needsUpdate = true
    mesh.geometry.computeVertexNormals()
  }
}

export function stance(legs, shirt, head) {
  const base = support(),
    step = lowerBody(legs, base),
    bend = upperBody(shirt)
  const spine = new T.Object3D()
  const pivot = new T.Matrix4().makeTranslation(0, -12.83, 0)
  // The head turns near the base of the skull. The lower neck remains
  // anchored to the shirt even when he looks down at the street.
  const skull = new T.Vector3(0, 15.516, -0.011)
  const offset = new T.Vector3(0, 0.976, 0.061),
    shift = new T.Vector3()
  return (seconds) => {
    const b = beat(seconds),
      w = b.weight
    base.place(b)
    const lift = 0.035 * b.breath + 0.067 * b.sigh
    spine.position.copy(base.centre)
    spine.position.x -= w * 0.121 + 0.036 * b.follow
    spine.position.y += 12.83 - hipLevel + lift - 0.041 * b.lean
    spine.position.z += -0.076 + 0.264 * b.lean + 0.019 * b.breath
    spine.rotation.set(
      0.013 + 0.05 * b.lean - 0.006 * b.breath,
      -0.139 + 0.103 * b.follow + 0.028 * w + 0.01 * b.breath,
      -0.038 * w + 0.014 * b.sigh - 0.014 * b.follow,
      'YXZ',
    )
    spine.updateMatrix()
    spine.matrix.multiply(pivot)
    step()
    bend(base.hip, spine.matrix, b, seconds)
    // Hold the slight tilt from the drawing until the eyes lead a turn.
    const tilt = 1 - hold(seconds % 19.72, 1.88, 3.26, 17.22, 19.68)
    head.joint.rotation.set(
      0.031 - 0.059 * tilt + 0.248 * b.below + 0.044 * b.sigh + 0.01 * b.breath,
      0.323 * b.turn + 0.063 * b.follow + 0.023 * Math.sin(seconds * 0.806),
      -0.023 + 0.21 * tilt + 0.042 * w - 0.037 * b.turn + 0.012 * Math.sin(seconds * 1.45),
      'YXZ',
    )
    head.joint.position
      .copy(skull)
      .applyMatrix4(spine.matrix)
      .sub(shift.copy(offset).applyQuaternion(head.joint.quaternion))
    head.anchor?.(spine.matrix)
    head.look(b.glance, b.below, b.blink)
  }
}
