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
  ['樓道', [0.36, 1.55, 3.165], [0.36, 1.39, 5], 65, '美安旅館　／　507', 76],
]
export async function chapter(engine, street) {
  const { camera, interior, inside } = engine
  const art = await loadArt(),
    make = (parent) => studio(parent, art)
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
  interior.add(hotel, twin)
  const hallIndex = shots.length - 1
  const state = { enabled: true, busy: false }
  let stride = 0,
    run = false,
    shift = false
  const dash = $('#dash')
  const fast = () => run || shift
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const running = () => zone() === 'stair' && level < 5 && fast()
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
    ground = false,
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
  const zone = () =>
    other ? 'twin' : ground ? 'hall' : point.z > 7 ? 'stair' : point.z > 5 ? 'corridor' : 'room'
  function instruction(label, handler) {
    verb.textContent = label
    action = handler
  }
  function ready() {
    state.busy = false
    const z = zone()
    hint.textContent = matchMedia('(pointer:coarse)').matches
      ? z === 'stair'
        ? '搖桿移動 · 拖動轉向 · 點快跑加速'
        : '拖動環視 · 搖桿移動 · 橫滑選景'
      : z === 'stair'
        ? 'WASD 移動　Shift 快跑　拖動轉向　E 行動'
        : '拖動環視　WASD 移動　滾輪變焦　E 行動'
    if (z === 'room') {
      place.textContent = shots[index][4]
      if (index === hallIndex)
        instruction(doors.bedroom.userData.open ? '穿過房門' : '開房門', () => open('bedroom'))
      else if (index === 5 || index === 6) instruction('回客房', () => view(0))
      else instruction('去房門', () => view(hallIndex))
    } else if (z === 'twin') {
      place.textContent = shots[index][4]
      instruction('回阿晴房間', () => view(0))
    } else if (z === 'corridor') {
      place.textContent = '美安旅館　／　五樓走廊'
      instruction(doors.stair.userData.open ? '進入樓梯' : '開防火門', () => open('stair'))
    } else if (z === 'stair') {
      place.textContent = '美安旅館　／　' + (5 - level || 'G') + ' / F'
      if (level === 5) instruction('開大堂門', () => open('lobby'))
      else instruction('自動下樓', descend)
    } else if (z === 'hall') {
      place.textContent = '美安旅館　／　大堂'
      instruction('走到美安街', leave)
    }
  }
  const buttons = shots.map(([label], i) => {
    const b = document.createElement('button')
    b.textContent = label
    b.onclick = () => view(i)
    $('#angles').append(b)
    return b
  })
  function view(i) {
    if (state.busy) return
    index = i
    other = i === 7
    ground = false
    level = 0
    const [, eye, target, wide, , tall] = shots[i]
    placeEye(eye)
    look(target)
    frame(camera.aspect < 0.88 ? tall : wide)
    buttons.forEach((b, n) => b.classList.toggle('active', i === n))
    buttons[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    $('#clock').textContent = '06:17'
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
  async function focus(where, at, fov = 65, secs = 0.68) {
    const start = local(),
      q = camera.quaternion.clone(),
      prev = camera.fov
    placeEye(where)
    look(at)
    const end = camera.quaternion.clone()
    placeEye(start)
    camera.quaternion.copy(q)
    await motion(secs, (t) => {
      placeEye(start.map((v, i) => v + (where[i] - v) * t))
      camera.quaternion.slerpQuaternions(q, end, t)
      frame(prev + t * (fov - prev))
    })
  }
  async function open(name) {
    const door = doors[name]
    const [id, eye, at] = {
      bedroom: ['door', [high, 1.56, 3.81], [high, 1.23, 4.96]],
      stair: ['fire', [high, 1.56, 5.69], [high, 1.36, 6.92]],
      lobby: ['exit', [low, -14.24, 8.18], [low, -14.41, 7.11]],
    }[name]
    if (door.userData.open) return cross(id)
    await focus(eye, at, 72)
    chime()
    const angle = door.rotation.y
    await motion(0.73, (t) => (door.rotation.y = angle - t * 1.56))
    door.userData.open = true
    if (id === 'exit') return cross(id)
    ready()
  }
  async function cross(id) {
    if (id === 'door')
      await focus([high, 1.56, 5.42], [high, 1.49, 7], camera.aspect < 1 ? 95 : 77, 0.89)
    if (id === 'fire') await focus([high, 1.56, 7.61], [high, 0.14, 11.65], 71, 0.85)
    if (id === 'exit') {
      await focus([low, heights[5] + 1.56, 6.01], [low, heights[5] + 1.31, 0], 68, 1)
      ground = true
    }
    ready()
  }
  // Follow the two real flights. The player can also walk the same path manually.
  async function descend() {
    skip = false
    $('#fast').hidden = false
    const start = point.z > front && point.x < mid ? level + 0.5 : level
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
        T.MathUtils.euclideanModulo(endAngle.y - startAngle.y + 0.41, 2 * Math.PI) - 2 * Math.PI - 0.41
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
    for (let i = Math.floor(start); i < 5 && !skip; i++) {
      const upper = heights[i],
        lower = heights[i + 1],
        half = (upper + lower) / 2
      const far = [high, half + 0.86, back + 2.35],
        near = [low, lower + 0.91, front - 2.27]
      if (i !== Math.floor(start) || start % 1 === 0) {
        if (i !== Math.floor(start) || point.z <= front) await leg(at(high, 7.79, upper), far, 0.72)
        await leg(at(high, 11.72, half), far, 1.32)
        await leg(at(low, 11.72, half), near, 0.72)
      }
      await leg(at(low, 7.85, lower), near, 1.32)
      if (skip) break
      level = i + 1
      place.textContent = '美安旅館　／　' + (5 - level || 'G') + ' / F'
    }
    level = 5
    $('#fast').hidden = true
    skip = false
    $('#clock').textContent = '06:19'
    placeEye([low, heights[5] + 1.56, 8.15])
    look([low, -14.38, 7.11])
    ready()
  }
  async function leave() {
    await focus([low, -14.24, -2.76], [low, -14.31, -6.5], 68, 2.1)
    state.ended = true
    inside(false)
    await focus([low, -14.24, -3.39], [10.87, -13.64, -0.73], 62, 0.82)
    street()
  }
  function walk(delta) {
    const oldLevel = level
    const old = zone(),
      dx = -delta.x,
      dz = -delta.z
    if (state.busy) return false
    if (index === 6) {
      view(0)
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
    const opened = (d) => doors[d].userData.open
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
      if (!opened('bedroom') || Math.abs(x - high) > 0.41) z = Math.min(z, 4.7)
    } else if (old === 'corridor') {
      x = clamp(x + dx, -2.39, 2.36)
      z = clamp(z + dz, 5.01, 7.17)
      if (Math.abs(x - high) > 0.4) z = clamp(z, 5.28, 6.66)
      else if (!opened('stair')) z = Math.min(z, 6.72)
      if (z <= 5.02 && dz < 0 && Math.abs(x - high) < 0.4) z = 4.89
    } else if (old === 'stair') {
      const nx = clamp(x + dx, -1.601, 0.777)
      if (
        outside(z, front - 0.08, back + 0.08) ||
        ((nx - mid) * (x - mid) > 0 && Math.abs(nx - mid) > 0.294)
      )
        x = nx
      let nz = clamp(z + dz, 7.31, 12.06)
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
      z = clamp(z + dz, 0.24, 6.55)
      if (z <= 0.25) {
        leave()
        return true
      }
    }
    const distance = Math.hypot(point.x - x, point.z - z)
    placeEye([x, y, z])
    if (old === 'stair') {
      footsteps(distance)
      if (!reduced.matches) frame(camera.fov + ((running() ? 82 : 73) - camera.fov) * 0.18)
    }
    if (old === 'room' && z > 3.93 && Math.abs(x - high) < 0.55 && index !== hallIndex) {
      index = hallIndex
      buttons.forEach((b, n) => b.classList.toggle('active', n === index))
      ready()
    }
    if (zone() !== old || level !== oldLevel) ready()
    return true
  }
  function update(dt, held) {
    shift = held
    const moving = !!move || changed
    changed = false
    if (move) move(skip ? 2 : dt * (!$('#fast').hidden && running() ? 1.81 : 1))
    dash.hidden = zone() !== 'stair' || level === 5 || (state.busy && $('#fast').hidden)
    bar.hidden = state.busy
    verb.disabled = state.busy
    $('#angles').hidden = state.busy
    $('#turn').hidden = state.busy
    $('#stick').classList.toggle('locked', state.busy)
    return moving
  }
  function doAction() {
    if (!state.busy && state.enabled) action?.()
  }
  $('#fast').onclick = () => (skip = true)
  $('#turn').onclick = () => {
    if (!state.busy) {
      camera.rotation.y += Math.PI
      camera.rotation.x = -0.1
      changed = true
    }
  }
  $('#outside').onclick = street
  verb.onclick = doAction
  engine.dawn.value = 1
  inside(true)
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
        'door',
      ].indexOf(preset),
    ),
  )
  Object.assign(state, {
    update,
    walk,
    doAction,
    speed: () => (running() ? 4.55 : 2.4),
    canLook: () => !state.busy,
  })
  return state
}
