import artistURL from './artist.bin?url'
import { artist as sculpt } from './artist.js'
import * as T from 'three'
import { ink, readMesh } from './paint.js'
import faceURL from './face.bin?url'
import palmURL from './palm.bin?url'
import { hands } from './hands.js'
import { figure } from './figure.js'

export async function models() {
  const [face, palm, ching] = await Promise.all([
    readMesh(faceURL),
    readMesh(palmURL),
    readMesh(artistURL),
  ])
  return { face, palm, ching }
}
export const inspect = 13,
  portrait = 14,
  full = 15,
  study = 16
const oppositeAngle = Math.PI + 0.589
export function cast({ face, palm, ching }, { camera, dawn }, twin, reduced) {
  const material = ink(dawn)
  const guest = new T.Group()
  twin.add(guest)
  const female = sculpt(ching, twin, material)
  const male = figure(face, guest, material),
    artist = hands(palm, camera, dawn, material)
  let time = 0,
    elapsed = 0,
    wake = -1,
    turn = 0,
    angle = 0,
    palms = false
  function show(i) {
    if (i === inspect) artist.show(1, time, 0, palms, reduced.matches)
    else if (wake >= 0) {
      const raise =
        T.MathUtils.smoothstep(wake, 0.83, 2.15) * (1 - T.MathUtils.smoothstep(wake, 3.24, 4.75))
      artist.show(raise, time, 0, false, false)
    }
    guest.visible = i !== study
    female(i === study, oppositeAngle + angle, time)
    if (i !== study) male((i === full ? 0 : oppositeAngle) + angle, time, i === portrait)
  }
  return {
    reset(i, yaw = 0) {
      artist.hide()
      palms = false
      turn = angle = yaw
      wake = -1
      show(i)
    },
    start() {
      wake = 0
    },
    flip() {
      palms = !palms
    },
    get palms() {
      return palms
    },
    get yaw() {
      return turn
    },
    spin(delta, immediate = false) {
      turn += delta
      if (immediate || reduced.matches) angle = turn
    },
    update(i, dt, dirty) {
      if (wake < 0 && i !== inspect && i !== portrait && i !== full && i !== study && i !== 6 && i !== 7)
        return false
      elapsed += dt
      if (!dirty && wake < 0 && (reduced.matches || elapsed < 1 / 24)) return false
      if (!reduced.matches) time += elapsed
      if (wake >= 0) wake += elapsed
      angle = T.MathUtils.damp(angle, turn, 7, elapsed)
      if (i === inspect) artist.show(1, time, elapsed, palms, reduced.matches)
      else show(i)
      elapsed = 0
      return true
    },
  }
}
