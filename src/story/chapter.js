import { models, cast, inspect, portrait, full, study } from './actors/cast.js'
import { hall, inWing, moveInHall, neighbours } from './floors.js'
import { entrance, threshold } from './entrance.js'
import * as T from 'three'
import { studio, home, location, loadArt } from './workshop.js'
import { room } from './bedroom.js'
import { landing, heights, high, low, mid, back, front, stairY } from './landing.js'
const $ = (s) => document.querySelector(s)
const clamp = T.MathUtils.clamp
function chime(step = false) {
  if (!window.AudioContext) return
  const c = (chime.ctx ??= new AudioContext())
  if (c.state === 'suspended') c.resume().catch(() => {})
  for (const [i, freq] of (step ? [93, 218] : [121, 78]).entries()) {
    const osc = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + i * (step ? 0.029 : 0.1)
    osc.type = 'triangle'
    osc.frequency.value = freq
    osc.frequency.exponentialRampToValueAtTime(freq * 0.32, t + 0.18)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(step ? (i ? 0.01 : 0.032) : 0.046, t + 0.009)
    g.gain.exponentialRampToValueAtTime(0.0001, t + (step ? 0.24 : 0.43))
    osc.connect(g).connect(c.destination)
    osc.start(t)
    osc.stop(t + 0.45)
  }
}
const opposite = ([x, y, z]) => [-8.905 - x, y, -12.43 - z]
const shots = [
  ['客房', [-0.48, 1.417, 4.26], [0.44, 1.363, 1.06], 68, '美安旅館　／　507', 83],
  ['工作桌', [0.263, 1.479, 2.139], [2, 1.388, 1.577], 60, '阿晴的懸空塗鴉工作桌', 77],
  ['畫筆', [1.073, 1.426, 1.695], [1.759, 0.9, 1.739], 47, '懸空繪圖筆　／　顏料與電池', 67],
  ['行李', [-0.437, 1.293, 2.071], [-1.853, 1.086, 0.854], 58, '來港一年　／　長租房', 78],
  ['床邊', [0.659, 1.46, 1.486], [-1.442, 1.06, 2.798], 63, '美安旅館　／　床邊', 85],
  ['工具包', [1.168, 1.18, 0.832], [1.715, 0.95, 0.548], 34, '阿晴　／　隨身工具包', 56],
  ['隔窗', [0.012, 1.63, 0.108], opposite([0.254, 1.541, 0.654]), 13, '美安街　／　對窗', 19],
  [
    '對面',
    opposite([-0.48, 1.417, 4.26]),
    opposite([0.44, 1.363, 1.06]),
    68,
    '美安旅館　／　507　對面',
    83,
  ],
  ['樓梯間', [0.35, 1.56, 8.11], [0.197, -0.475, 11.712], 78, '美安旅館　／　五樓梯間', 93],
  ['轉角', [-1.331, 0.0825, 11.935], [-1.009, -1.721, 7.39], 76, '美安旅館　／　折返平台', 86],
  ['街門', [0.389, -14.23, -5.98], [low - 0.446, -13.531, threshold], 62, '美安街　／　旅館入口', 83],
  ['507 房門', [0.36, 1.55, 3.165], [0.36, 1.39, 5], 65, '美安旅館　／　507', 76],
  ['五樓走廊', [4.36, 1.505, 11.379], [10.334, 1.302, 11.617], 72, '美安旅館　／　五樓客房', 90],
  ['雙手', [0.018, 1.52, 3.2], [0.16, 1.304, 0.13], 55, '阿晴　／　顏料未乾', 68],
  [
    '窗邊人',
    opposite([-0.09, 1.623, 0.079]),
    opposite([0.36, 1.602, 0.76]),
    40,
    '對窗　／　金融從業員',
    58,
  ],
  ['全身', opposite([0.35, 1.208, 4.312]), opposite([0.36, 0.875, 0.76]), 40, '對窗　／　全身', 46],
  ['阿晴', opposite([-0.09, 1.623, 0.079]), opposite([0.36, 1.627, 0.76]), 36, '阿晴　／　造型習作', 49],
]
export async function chapter(engine, street) {
  const { camera, interior } = engine
  const [art, characters] = await Promise.all([loadArt(), models()]),
    make = (parent) => studio(parent, art)
  art.dawn = engine.dawn
  interior.position.set(...home)
  interior.rotation.y = Math.PI
  const hotel = new T.Group(),
    s = make(hotel)
  room(s)
  const doors = landing(s)
  s.finish()
  const twin = hotel.clone()
  twin.rotation.y = Math.PI
  twin.position.set(...opposite([0, 0, 0]))
  doors.gate = entrance(make(hotel))
  interior.add(hotel, twin)
  const streetIndex = 10,
    hallIndex = 11,
    corridorIndex = 12
  const passages = {
    bedroom: {
      x: high,
      z: 5,
      label: '房門',
      sides: ['room', 'corridor'],
      through: ['穿過房門', '返回 507'],
    },
    stair: {
      x: high,
      z: 7,
      label: '防火門',
      sides: ['corridor', 'stair'],
      through: ['進入樓梯', '回五樓走廊'],
    },
    lobby: {
      x: low,
      z: 7,
      label: '大堂門',
      sides: ['hall', 'stair'],
      through: ['進入樓梯', '進入大堂'],
    },
    gate: {
      x: low,
      z: threshold,
      label: '旅館門',
      sides: ['street', 'hall'],
      through: ['回到大堂', '走到美安街'],
    },
  }
  for (const [id, d] of Object.entries(passages)) {
    d.node = doors[id]
    d.closed = d.node.rotation.y
    d.open = false
  }
  const state = { enabled: true, busy: false }
  let stride = 0,
    run = false,
    shift = false
  const dash = $('#dash')
  const fast = () => run || shift
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const actors = cast(characters, engine, twin, reduced)
  const portraitMode = () => index === portrait || index === full || index === study
  const running = () => zone() === 'stair' && fast()
  dash.onclick = () => {
    run = !run
    dash.classList.toggle('active', run)
    dash.setAttribute('aria-pressed', String(run))
    dash.textContent = run ? '慢行' : '快跑'
  }
  function footsteps(distance) {
    if (distance < 0.00001) return
    const previous = Math.floor(stride)
    stride += distance / (fast() ? 0.73 : 0.578)
    if (Math.floor(stride) > previous) chime(true)
    if (!reduced.matches) camera.position.y += Math.sin(Math.PI * stride * 2) * (fast() ? 0.034 : 0.013)
  }

  const verb = $('#verb'),
    place = $('#place'),
    hint = $('#hint'),
    bar = $('#bar')
  let changed = true,
    action,
    move,
    level = 0,
    skip = false,
    index = 0,
    other = false
  let point = { x: 0, y: 0, z: 0 }
  const local = () => [point.x, point.y, point.z]
  function placeEye(where) {
    const [x, y, z] = where
    point = { x, y, z }
    changed = true
    camera.position.copy(location(x, y, z))
  }
  function frame(fov) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  function look(where) {
    camera.lookAt(location(...where))
  }
  // A single position determines which side of a door the player is on.
  function zone() {
    if (index === inspect) return 'hands'
    if (portraitMode()) return 'portrait'
    if (other) return 'twin'
    if (level === 0 && inWing(point.x, point.z)) return 'corridor'
    if (point.z >= 7) return 'stair'
    if (level === 5) return point.z < threshold ? 'street' : 'hall'
    return point.z < 5 ? 'room' : 'corridor'
  }
  const closeButton = $('#shut'),
    alternate = $('#alternate')
  let selected,
    stamp = ''
  const facingIn = () => Math.cos(camera.rotation.y) > 0
  const upHere = () => level > 0 || point.z > front
  const nearEntry = () => Math.abs(point.x - low) < 2.4 && point.z > -7.15
  function instruction(label, handler) {
    verb.textContent = label
    action = handler
  }
  function secondary(label, handler) {
    alternate.hidden = false
    alternate.textContent = label
    alternate.onclick = handler
  }
  function controls(id) {
    selected = passages[id]
    const d = selected
    instruction(d.open ? d.through[d.sides.indexOf(zone())] : '開' + d.label, () =>
      d.open ? cross(d) : toggle(d),
    )
    if (d.open) {
      closeButton.hidden = false
      closeButton.textContent = '關' + d.label
      closeButton.onclick = () => toggle(d)
    }
  }
  function turn() {
    if (state.busy) return
    if (portraitMode()) {
      actors.spin(Math.PI / 2)
      changed = true
      return
    }
    camera.rotation.y += Math.PI
    camera.rotation.x = -0.1
    changed = true
    ready()
  }
  function facingDoor() {
    const z = zone(),
      forward = facingIn()
    if (z === 'room') return point.z > 3.08 && forward ? 'bedroom' : null
    if (z === 'corridor') {
      if (
        inWing(point.x, point.z) ||
        Math.abs(point.x - high) > 1.41 ||
        Math.abs(Math.cos(camera.rotation.y)) < 0.29
      )
        return null
      return forward ? 'stair' : 'bedroom'
    }
    if (z === 'hall') return forward ? 'lobby' : 'gate'
    if (z === 'street') return nearEntry() ? 'gate' : null
    if (z === 'stair' && point.z <= front && !forward)
      return level === 0 ? 'stair' : level === 5 ? 'lobby' : null
    return null
  }
  function nearbyRoom() {
    if (zone() !== 'corridor') return
    const vx = Math.sin(camera.rotation.y),
      vz = Math.cos(camera.rotation.y)
    return neighbours.find((room) => {
      const dx = room.x - point.x,
        dz = room.z - point.z
      const distance = Math.hypot(dx, dz)
      return distance < 1.91 && dx * vx + dz * vz > 0.77 * distance
    })
  }
  function contextKey() {
    return [zone(), facingDoor(), level, upHere(), nearbyRoom()?.number].join('/')
  }
  function ready() {
    state.busy = false
    const z = zone()
    const touch = matchMedia('(pointer:coarse)').matches
    hint.textContent = touch
      ? '拖動環視 · 搖桿移動 · 輕觸門扇開關'
      : 'WASD 移動　E 行動　點門開關　C 關門'
    if (z === 'stair')
      hint.textContent = touch
        ? '搖桿移動 · 拖動環視 · 點快跑加速'
        : 'WASD 移動　Shift 快跑　E 行動　C 關門'
    const door = facingDoor()
    alternate.hidden = true
    closeButton.hidden = true
    selected = null
    $('#turn').textContent = portraitMode() ? '轉 90°' : '轉身'
    if (z === 'hands') {
      place.textContent = shots[index][4]
      instruction(actors.palms ? '翻看手背' : '翻看掌心', () => {
        actors.flip()
        changed = true
        ready()
      })
      secondary('放下雙手', () => view(0))
      hint.textContent = touch ? '輕觸翻手 · 拖動環視' : 'E 翻手　拖動環視'
    } else if (z === 'portrait') {
      place.textContent = shots[index][4]
      if (index === study) {
        instruction('看雙手', () => view(inspect))
        secondary('看窗邊人', () => view(portrait))
      } else {
        instruction(index === portrait ? '看全身' : '看近景', () =>
          view(index === portrait ? full : portrait, actors.yaw),
        )
        secondary('回到窗邊', () => view(6))
      }
      hint.textContent = touch ? '左右拖動旋轉人物' : '左右拖動旋轉人物　滾輪縮放'
    } else if (z === 'room') {
      place.textContent = shots[index][4]
      if (door) controls(door)
      else if (index === 5 || index === 6) instruction('回客房', () => view(0))
      else instruction('去房門', goToDoor)
      if (index === 6) secondary('看近景', () => view(portrait))
      if (index === 0 && !door) secondary('抬起雙手', () => view(inspect))
    } else if (z === 'twin') {
      place.textContent = shots[index][4]
      instruction('回阿晴房間', () => view(0))
    } else if (z === 'corridor') {
      const guest = nearbyRoom()
      place.textContent = guest ? '美安旅館　／　' + guest.number + '　已入住' : '美安旅館　／　五樓走廊'
      if (guest)
        hint.textContent = guest.detail === 'quiet' ? '門上掛著「請勿打擾」' : '住客房間 · 已上鎖'
      if (door) {
        controls(door)
        secondary('沿走廊看看', exploreHall)
      } else {
        instruction('去 507 房門', () => backToFoyer(false))
        secondary('去防火門', () => backToFoyer(true))
      }
    } else if (z === 'stair') {
      place.textContent = '美安旅館　／　' + (5 - level || 'G') + ' / F'
      if (door) {
        controls(door)
        secondary(level === 5 ? '自動上樓' : '自動下樓', () => travel(level === 5))
      } else if (level === 5) {
        instruction('自動上樓', () => travel(true))
        secondary('轉向大堂門', turn)
      } else {
        instruction('自動下樓', () => travel(false))
        if (upHere()) secondary('自動上樓', () => travel(true))
        else secondary('轉向防火門', turn)
      }
    } else if (z === 'hall') {
      place.textContent = '美安旅館　／　大堂'
      controls(door)
      secondary(door === 'gate' ? '轉向大堂門' : '轉向旅館門', turn)
    } else {
      place.textContent = '美安街　／　旅館入口'
      if (door) controls(door)
      else instruction('找旅館入口', () => view(streetIndex))
      secondary('街區機位', street)
    }
    document.body.dataset.zone = z
    stamp = contextKey()
  }
  const buttons = shots.map(([label], i) => {
    const b = document.createElement('button')
    b.textContent = label
    b.onclick = () => view(i)
    $('#angles').append(b)
    return b
  })
  function view(i, yaw = 0) {
    if (state.busy) return
    index = i
    other = i === 7
    level = i === streetIndex ? 5 : 0
    const [, eye, target, wide, , tall] = shots[i]
    placeEye(i === corridorIndex && camera.aspect < 0.88 ? [3.17, 1.49, hall.axis] : eye)
    look(target)
    frame(camera.aspect < 0.88 ? tall : wide)
    actors.reset(i, portraitMode() ? yaw : 0)
    buttons.forEach((b, n) => b.classList.toggle('active', i === n))
    buttons[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    $('#clock').textContent = i === streetIndex ? '06:19' : '06:17'
    ready()
  }
  function motion(seconds, step) {
    state.busy = true
    return new Promise((resolve) => {
      let elapsed = 0
      move = (dt) => {
        elapsed += dt
        const t = Math.min(1, elapsed / seconds)
        step(t * t * (3 - 2 * t))
        if (t >= 1) {
          move = null
          resolve()
        }
      }
    })
  }
  async function focus(where, at, fov = 65, secs = 0.68, stepping = false) {
    const start = local(),
      q = camera.quaternion.clone(),
      prev = camera.fov
    placeEye(where)
    look(at)
    const end = camera.quaternion.clone()
    placeEye(start)
    camera.quaternion.copy(q)
    let last = 0
    const distance = Math.hypot(where[0] - start[0], where[2] - start[2])
    await motion(secs, (t) => {
      placeEye(start.map((v, i) => v + (where[i] - v) * t))
      camera.quaternion.slerpQuaternions(q, end, t)
      frame(prev + t * (fov - prev))
      if (stepping) footsteps(distance * (t - last))
      last = t
    })
  }
  async function goToDoor() {
    if (state.busy) return
    const [, eye, target, fov, , tall] = shots[hallIndex]
    await focus(eye, target, camera.aspect < 0.88 ? tall : fov, 1.48)
    index = hallIndex
    buttons.forEach((b, n) => b.classList.toggle('active', n === index))
    ready()
  }
  async function wake() {
    if (reduced.matches) return
    actors.start()
    const eyelid = engine.awake
    eyelid.value = 0
    placeEye([-1.26, 0.949, 3.57])
    look([-0.44, 1.99, 0.46])
    camera.rotateZ(-0.127)
    frame(70)
    await motion(1.36, (t) => {
      eyelid.value = clamp(1.28 * t - 0.49 * Math.exp(-Math.pow((t - 0.52) / 0.103, 2)), 0, 1)
      changed = true
    })
    await focus([-0.97, 1.226, 3.21], [0.24, 1.44, 0.04], 68, 1.32)
    await focus([-0.29, 1.31, 3.027], [1.71, 1.23, 1.451], 68, 1.21)
    await focus([0.026, 1.559, 3.178], [0.23, 1.464, 0.151], camera.aspect < 0.88 ? 83 : 68, 1.39)
    actors.reset(0)
    changed = true
    ready()
  }
  // Follow the two bends around the stair core. The open 507 leaf occupies
  // part of the foyer, so the path from 508 goes around its free edge.
  function alongHall(x, z, tx, tz, seconds) {
    return focus([x, 1.55, z], [tx, 1.39, tz], camera.aspect < 0.88 ? 89 : 73, seconds, true)
  }
  async function clearLeaf() {
    if (point.x < -0.19 && passages.bedroom.open) {
      await alongHall(point.x, 6.472, high, 6.442, 0.69)
      await alongHall(high, 6.472, high + 0.826, 6.442, Math.max(0.74, (high - point.x) * 0.431))
    }
  }
  async function exploreHall() {
    if (state.busy) return
    const { elbow, axis } = hall
    await clearLeaf()
    await alongHall(high + 0.173, 6.46, -2.74, 6.791, 0.79)
    await alongHall(1.192, 6.25, elbow, 6.701, 1.38)
    await alongHall(elbow, 6.456, elbow, axis, 1.02)
    await alongHall(elbow, axis, elbow + 1.4, axis + 0.91, 2.03)
    await alongHall(camera.aspect < 0.88 ? 3.17 : 4.36, 11.436, 10.334, 11.617, 1.17)
    syncBar()
    ready()
  }
  async function backToFoyer(exit) {
    if (state.busy) return
    const { elbow, axis } = hall
    if (point.x > hall.east - 0.39) {
      await alongHall(elbow, axis, 1.66, axis - 1.152, Math.max(1.27, (point.x - elbow) * 0.389))
    }
    if (point.z > 6.61) {
      await alongHall(elbow, 6.108, high, 5.726, Math.max(0.85, (point.z - 6) * 0.405))
    }
    await clearLeaf()
    await alongHall(high, 6, high, exit ? 7 : 5, 1.05)
    syncBar()
    ready()
  }
  const doorY = (d) => (d.x === low ? heights[5] + 1.56 : 1.56)
  function sideOf(d) {
    return d.sides.indexOf(zone())
  }
  async function approach(d, side) {
    const y = doorY(d),
      dir = side === 0 ? 1 : -1
    const gap =
      d === passages.gate && side === 0 ? 2.38 : d === passages.lobby && side === 0 ? 1.44 : 1.024
    const eye = [d.x, y, d.z - dir * gap]
    if (zone() === 'corridor') await clearLeaf()
    if (d === passages.gate && side === 0 && Math.abs(point.x - low) > 0.63)
      await focus([low, y, -3.68], [low, y - 0.12, d.z], 68, 1.2, true)
    if (d === passages.stair && side === 1 && point.x < mid)
      await focus([high, y, 7.86], [high, y - 0.12, d.z], 74, 0.45)
    if (d === passages.lobby && side === 1 && point.x > mid)
      await focus([low, y, 7.86], [low, y - 0.12, d.z], 74, 0.45)
    await focus(
      eye,
      [d.x, y - 0.21, d.z],
      72,
      clamp(Math.hypot(point.x - d.x, point.z - eye[2]) * 0.38, 0.23, 2.04),
      true,
    )
  }
  async function toggle(d) {
    const side = sideOf(d)
    if (state.busy || side < 0) return
    await approach(d, side)
    chime()
    const from = d.node.rotation.y,
      to = d.closed - (d.open ? 0 : Math.PI / 2)
    await motion(0.59, (t) => (d.node.rotation.y = T.MathUtils.lerp(from, to, t)))
    d.open = !d.open
    ready()
  }
  async function cross(d) {
    const side = sideOf(d)
    if (state.busy || !d.open || side < 0) return
    const y = doorY(d),
      dir = side === 0 ? 1 : -1
    await approach(d, side)
    let eye = [d.x, y, d.z + dir * 0.955],
      target = [d.x, y - 0.19, d.z + dir * 3]
    if (d === passages.bedroom && side === 0) {
      eye = [high + 0.26, y, 6.42]
      target = [-0.42, y - 0.127, 7.04]
    }
    if (d === passages.stair && side === 0) target = [high, 0.12, 11.72]
    if (d === passages.lobby && side === 0) target = [low, y + 1.11, 11.4]
    if (d === passages.gate && side === 1) eye = [low, y, -4.67]
    if (d === passages.gate && side === 0) eye = [low, y, 1.93]
    if (d === passages.bedroom && side === 1) {
      eye = [high, y, 3.48]
      target = [0.15, 1.34, 0.36]
      index = 0
    }
    if (d === passages.lobby && side === 1) eye = [low, y, 5.41]
    if (d === passages.gate && side === 1) target = [low, y, -8.7]
    await focus(eye, target, 70, d === passages.gate ? 2.14 : 1.06, true)
    if (d === passages.gate && side === 1) {
      await focus(eye, [low - 8, y + 1.68, -6.72], 72, 1.36)
      await focus([low - 1.19, y, -5.6], [low - 10, y + 2.06, -5.81], 72, 1.26, true)
      await focus(
        [low - 2.22, y, -6.28],
        [low - 0.456, y + 0.937, d.z],
        camera.aspect < 1 ? 85 : 61,
        1.83,
        true,
      )
    }
    syncBar()
    ready()
  }
  function syncBar() {
    const z = zone()
    if (z === 'room') index = 0
    else if (z === 'stair') index = 8
    else if (z === 'street') index = streetIndex
    else if (z === 'corridor') index = corridorIndex
    else index = hallIndex
    buttons.forEach((b, n) => b.classList.toggle('active', n === index))
  }
  const pointer = new T.Vector2(),
    ray = new T.Raycaster()
  function clickDoor(x, y) {
    if (state.busy || other || (zone() === 'corridor' && inWing(point.x, point.z))) return
    pointer.set((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight)
    // The click may arrive in the same frame as the camera preset change.
    camera.updateMatrixWorld()
    ray.setFromCamera(pointer, camera)
    const hit = Object.values(passages)
      .filter((d) => sideOf(d) >= 0)
      .map((d) => ({ d, dist: ray.intersectObject(d.node, true)[0]?.distance ?? Infinity }))
      .sort((a, b) => a.dist - b.dist)[0]
    if (hit && hit.dist <= (hit.d === passages.gate ? 7.44 : 2.85)) return toggle(hit.d)
    // Include the empty spaces within the metal grille in its tap target.
    const gate = passages.gate
    if (sideOf(gate) >= 0 && !gate.open) {
      const p = ray.ray.intersectPlane(
        new T.Plane(new T.Vector3(0, 0, 1), threshold - home[2]),
        new T.Vector3(),
      )
      if (
        p &&
        Math.abs(p.x - (home[0] - low)) < 0.58 &&
        p.y > 0.14 &&
        p.y < 2.4 &&
        camera.position.distanceTo(p) < 7.44
      )
        toggle(gate)
    }
  }
  // Traverse either direction using the same switchbacks and height function as walking.
  async function travel(up) {
    skip = false
    $('#fast').textContent = up ? '跳到五樓' : '跳到地下'
    $('#fast').hidden = false
    const halfway = point.z > front
    const first = level - (up && !halfway ? 1 : 0)
    const at = (x, z, y) => [x, y + 1.56, z]
    async function leg(p, target, time) {
      if (skip) return
      const from = local(),
        q = camera.quaternion.clone(),
        f = camera.fov
      placeEye(p)
      look(target)
      const end = camera.quaternion.clone()
      placeEye(from)
      camera.quaternion.copy(q)
      const distance = Math.hypot(p[0] - from[0], p[2] - from[2])
      // 180 degrees is ambiguous for a quaternion. Turn toward the next
      // flight across the landing every time, without looking into a side wall.
      const startAngle = new T.Euler().setFromQuaternion(q, 'YXZ')
      const endAngle = new T.Euler().setFromQuaternion(end, 'YXZ')
      const bend = Math.abs(p[0] - from[0]) > 1 && Math.abs(p[2] - from[2]) < 0.4
      const yaw =
        (up ? 1 : -1) *
        (T.MathUtils.euclideanModulo((up ? 1 : -1) * (endAngle.y - startAngle.y) + 0.41, 2 * Math.PI) -
          0.41)
      let last = 0
      await motion(time, (t) => {
        const x = from[0] + (p[0] - from[0]) * t,
          z = from[2] + (p[2] - from[2]) * t
        let y = from[1] + (p[1] - from[1]) * t
        if (Math.abs(p[2] - from[2]) > 1.25) {
          const h = heights[level],
            base = heights[level + 1]
          y = h + (base - h) * stairY(p[0], z) + 1.56
        }
        placeEye([x, y, z])
        if (bend && Math.abs(yaw) < 4.12) {
          camera.rotation.set(
            T.MathUtils.lerp(startAngle.x, endAngle.x, t),
            startAngle.y + yaw * t,
            0,
            'YXZ',
          )
          if (!reduced.matches && running()) camera.rotateZ(-0.035 * Math.sin(Math.PI * t))
        } else camera.quaternion.slerpQuaternions(q, end, t)
        footsteps((t - last) * distance)
        last = t
        frame(f + (running() ? 81 - f : 72 - f) * t)
      })
    }
    for (let i = first; i >= 0 && i < 5 && !skip; i += up ? -1 : 1) {
      level = i
      const y = heights[i],
        bottom = heights[i + 1],
        half = (y + bottom) / 2
      const out = up ? low : high,
        ret = up ? high : low
      const far = [out, half + (up ? 2.01 : 0.86), back + 2.35]
      const near = [ret, up ? y + 1.89 : bottom + 0.91, front - 2.27]
      const started = i === first && halfway
      if (!started || point.x > mid === (out === high)) {
        if (!started) await leg(at(out, 7.82, up ? bottom : y), far, i === first ? 0.46 : 1.06)
        await leg(at(out, 11.72, half), far, 1.32)
        await leg(at(ret, 11.72, half), near, 1.06)
      }
      await leg(at(ret, 7.85, up ? y : bottom), near, 1.32)
      if (skip) break
      level = up ? i : i + 1
      place.textContent = '美安旅館　／　' + (5 - level || 'G') + ' / F'
    }
    level = up ? 0 : 5
    $('#fast').hidden = true
    skip = false
    $('#clock').textContent = up ? '06:21' : '06:19'
    const d = up ? passages.stair : passages.lobby
    const exit = [d.x, doorY(d), 8.13],
      target = [d.x, doorY(d) - 0.15, 7.11]
    if (Math.abs(point.y - doorY(d)) < 0.01 && point.z < 8.4) await focus(exit, target, 72, 0.39)
    else {
      placeEye(exit)
      look(target)
    }
    ready()
  }
  // Apply a small body radius at jambs and leaves on both sides of the wall.
  function stopAt(d, x, z, side) {
    if (d.open && Math.abs(x - d.x) < 0.397) return z
    return side === 0 ? Math.min(z, d.z - 0.25) : Math.max(z, d.z + 0.25)
  }
  function walk(delta) {
    const oldLevel = level
    const old = zone(),
      dx = -delta.x,
      dz = -delta.z
    if (state.busy) return false
    if (index === 6 || index === inspect || portraitMode()) {
      view(portraitMode() && index !== study ? 7 : 0)
      return true
    }
    if (index === 5 || index === 2) {
      index = 1
      frame(66)
      ready()
    }
    if (other) {
      const a = opposite(local())
      a[0] = clamp(a[0] - dx, -0.5, 0.871)
      a[2] = clamp(a[2] - dz, 1.23, 4.63)
      placeEye(opposite(a))
      return true
    }
    let { x, y, z } = point
    const outside = (n, a, b) => n < a || n > b
    if (old === 'room') {
      const valid = (a, b) =>
        !(
          (a < -0.51 && b > 1.74 && b < 4.49) ||
          (a < -1 && b <= 1.74) ||
          (a > 0.88 && b > 2 && b < 2.76) ||
          (a > 1.22 && b < 2.91) ||
          (a > 1.42 && b >= 2.91)
        )
      let nx = clamp(x + dx, -2.1, 2.1),
        nz = clamp(z + dz, 0.31, 5.25)
      if (valid(nx, z)) x = nx
      if (valid(x, nz)) z = nz
      z = stopAt(passages.bedroom, x, z, 0)
    } else if (old === 'corridor') {
      const next = moveInHall(x, z, dx, dz, high, passages.bedroom.open, passages.stair.open)
      x = next[0]
      z = next[1]
    } else if (old === 'stair') {
      const nx = clamp(x + dx, -1.601, 0.777)
      if (
        outside(z, front - 0.08, back + 0.08) ||
        ((nx - mid) * (x - mid) > 0 && Math.abs(nx - mid) > 0.294)
      )
        x = nx
      let nz = clamp(z + dz, 6.67, 12.06)
      if (level === 0 || level === 5)
        nz = stopAt(level === 5 ? passages.lobby : passages.stair, x, nz, 1)
      else nz = Math.max(7.31, nz)
      if (z <= front && nz > front) {
        if (Math.abs(x - mid) < 0.294 || (level === 5 && x > mid) || (level === 0 && x < mid)) nz = front
        else if (x < mid) level--
      }
      if (z >= back && nz < back && Math.abs(x - mid) < 0.294) nz = back
      if (z > front && nz <= front && x < mid) level++
      z = nz
      if (level === 5) {
        y = heights[5] + 1.56
        $('#clock').textContent = '06:19'
      } else
        y =
          1.56 + heights[level] + (z <= front ? 0 : stairY(x, z)) * (heights[level + 1] - heights[level])
    } else if (old === 'hall') {
      x = clamp(x + dx, low - 0.79, low + 0.79)
      z = stopAt(passages.gate, x, stopAt(passages.lobby, x, z + dz, 0), 1)
    } else if (old === 'street') {
      let nx = clamp(x + dx, -55.13, 31.37)
      if (z > -0.684) nx = clamp(nx, low - 0.386, low + 0.386)
      let nz = clamp(z + dz, -10.44, threshold + 0.33)
      const offset = Math.abs(nx - low)
      if (offset > 0.386) nz = Math.min(nz, offset < 1.08 ? -0.684 : -1.929)
      nz = stopAt(passages.gate, nx, nz, 0)
      const blocked = [
        [-12, 1.61],
        [18, -3.08],
        [29, 1.74],
      ].some(([tx, tz]) => Math.abs(home[0] - nx - tx) < 2.71 && Math.abs(home[2] - nz - tz) < 1.22)
      if (!blocked) {
        x = nx
        z = nz
      }
    }
    // Do not strafe through a swung leaf. Its pivot stays fixed in the jamb.
    for (const door of Object.values(passages)) {
      if (!door.open || sideOf(door) < 0 || Math.abs(y - doorY(door)) > 1.1) continue
      const sign = door === passages.lobby ? -1 : 1
      const along = sign * (z - door.z)
      if (along < 0 || along > 1.28) continue
      const side = sign * (x - door.x)
      if (Math.abs(side + 0.59) < 0.193) {
        const prev = sign * (point.x - door.x)
        if (Math.abs(prev + 0.59) < 0.193) z = point.z
        else x = door.x + sign * (prev > -0.59 ? -0.397 : -0.783)
      }
    }
    const distance = Math.hypot(point.x - x, point.z - z)
    placeEye([x, y, z])
    footsteps(distance)
    if (old === 'stair') {
      if (!reduced.matches) frame(camera.fov + ((running() ? 82 : 73) - camera.fov) * 0.18)
    }
    if (zone() !== old) syncBar()
    if (zone() !== old || level !== oldLevel) ready()
    return true
  }
  function update(dt, held) {
    shift = held
    if (!state.busy && contextKey() !== stamp) ready()
    const moving = !!move || changed
    changed = false
    if (move) move(skip ? 2 : dt * (!$('#fast').hidden && running() ? 1.81 : 1))
    dash.hidden = zone() !== 'stair' || (state.busy && $('#fast').hidden)
    bar.hidden = state.busy
    verb.disabled = state.busy
    alternate.disabled = state.busy
    closeButton.disabled = state.busy
    $('#angles').hidden = state.busy
    $('#turn').hidden = state.busy
    $('#stick').classList.toggle('locked', state.busy || portraitMode() || index === inspect)
    return actors.update(index, dt, moving) || moving
  }
  function doAction() {
    if (!state.busy && state.enabled) action?.()
  }
  $('#fast').onclick = () => (skip = true)
  $('#turn').onclick = turn
  $('#outside').onclick = street
  verb.onclick = doAction
  const preset = new URLSearchParams(window.location.search).get('look')
  view(
    Math.max(
      0,
      [
        'room',
        'desk',
        'tools',
        'case',
        'bed',
        'bag',
        'window',
        'twin',
        'stairs',
        'turn',
        'entry',
        'door',
        'corridor',
        'hands',
        'man',
        'figure',
        'artist',
      ].indexOf(preset),
    ),
    new URLSearchParams(window.location.search).get('side') === '1' ? Math.PI / 2 : 0,
  )
  if (
    preset === 'wake' &&
    !['view', 'check', 'clean'].some((key) => new URLSearchParams(window.location.search).has(key))
  )
    wake()
  Object.assign(state, {
    update,
    walk,
    doAction,
    clickDoor,
    closeDoor: () => {
      if (!state.busy && selected?.open) toggle(selected)
    },
    onStreet: () => zone() === 'street',
    enterStreet: (fromCamera = false) => {
      state.enabled = true
      if (!fromCamera) view(streetIndex)
      else {
        level = 5
        other = false
        placeEye([home[0] - camera.position.x, heights[5] + 1.56, home[2] - camera.position.z])
        syncBar()
        ready()
      }
    },
    speed: () => (zone() === 'street' ? (shift ? 6.7 : 3.5) : running() ? 4.55 : 2.4),
    spin(delta) {
      if (!portraitMode()) return false
      actors.spin(delta, true)
      changed = true
      return true
    },
    canLook: () => !state.busy,
  })
  return state
}
