import { gate } from './hotel.js'
import { chapter } from './story/chapter.js'
import { checkViews } from './opposite.js'
import * as T from 'three'
import { atlas } from './art.js'
import { model } from './city.js'
import { renderer } from './render.js'

const $ = (s) => document.querySelector(s)
const query = new URLSearchParams(location.search)
const district =
  query.get('district') === 'whampoa' ||
  (!query.has('district') && !query.has('look') && document.body.dataset.district === 'whampoa')
let shots = [
  ['街口', [-30.5, 1.44, -1.98], [0, 7.35, 0.82], 66],
  ['騎樓', [2, 2.1, 2.3], [-14, 4.33, -4.8], 68],
  ['對窗', [-19, 14.3, -5.29], [-7, 12.6, 5.35], 69],
  ['天台', [-39.2, 48.6, -0.62], [5, 11, -0.65], 64],
  ['鳥瞰', [-73, 143, 40], [0, 18, 0], 46],
]
const canvas = document.createElement('canvas')
document.body.prepend(canvas)
async function start() {
  const select = (next) => {
    const target = new URL(location.href)
    target.search = next ? '?district=whampoa' : '?district=meion&view=1'
    location.assign(target)
  }
  $('#district').onclick = () => select(!district)
  let texture, geo, lights, windows, walker, beacon
  if (district) {
    document.title = '九龍未明 · 黃埔花園'
    $('#load').textContent = '正在走進黃埔花園 …'
    document.body.classList.add('whampoa')
    $('#districtName').textContent = '黃埔花園  /  WHAMPOA GARDEN · 街區漫遊'
    $('#district').textContent = '美安街'
    $('#restart').textContent = '天橋入口'
    const area = await import('./whampoa/index.js')
    walker = await import('./whampoa/walk.js')
    shots = area.viewpoints
    ;({ texture, geo, lights, beacon } = area.whampoa())
  } else {
    const atlasData = atlas()
    texture = atlasData.texture
    ;({ geo, lights, windows } = model(atlasData.rects))
    const { north, south } = windows
    shots.push(['北窗', north.eye, south.eye, 28], ['南窗', south.eye, north.eye, 28])
    shots.push(['相館', [-23.15, 2.37, -3.05], [-20.76, 2.48, -6.45], 54])
    if (new URLSearchParams(location.search).has('check')) {
      document.body.dataset.sight = JSON.stringify(checkViews(geo, windows))
    }
  }
  const engine = await renderer(canvas, texture, geo, lights, district, beacon)
  const { draw, camera, resize, dawn } = engine
  let game
  const playing = () => game?.enabled
  $('#restart').onclick = () => {
    if (!district) return enterHotel()
    pos.set(12.64, 1.82, 139)
    camera.lookAt(12.64, 5.9, 123)
    camera.fov = 66
    zoom = 66
    camera.updateProjectionMatrix()
    buttons.forEach((b) => b.classList.remove('active'))
    walking(true)
  }
  const touch = matchMedia('(pointer:coarse)').matches
  const stick = $('#stick'),
    knob = stick.firstElementChild
  const joystick = new T.Vector2()
  function steer(e) {
    if (!stick.hasPointerCapture(e.pointerId)) return
    const b = stick.getBoundingClientRect()
    joystick
      .set((e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5)
      .multiplyScalar(3.1)
      .clampLength(0, 1)
    knob.style.transform = 'translate(' + joystick.x * 30 + 'px,' + joystick.y * 30 + 'px)'
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    steer(e)
  }
  stick.onpointermove = steer
  stick.onlostpointercapture = () => {
    joystick.set(0, 0)
    knob.style.transform = ''
  }
  if (touch) $('#tip').textContent = '左下搖桿移動　拖動畫面環視　雙擊隱藏或顯示'
  const keys = new Set(),
    direction = new T.Vector3()
  let previous = performance.now(),
    walk = false,
    dirty = true,
    press = null,
    pointer = null,
    zoom = 0
  const pos = camera.position
  camera.rotation.order = 'YXZ'
  function walking(state) {
    walk = state
    $('#roam').textContent = walk ? '飛行' : '步行'
    if (walk && district) walker.placeWalker(pos)
    else if (walk) {
      pos.y = 1.66
      pos.x = T.MathUtils.clamp(pos.x, -40, 43)
      pos.z = T.MathUtils.clamp(pos.z, -5.1, 3.4)
    }
    dirty = true
  }
  const buttons = shots.map(([name], i) => {
    const button = document.createElement('button')
    button.textContent = i + 1 + ' ' + name
    button.onclick = () => view(i)
    $('#shots').append(button)
    return button
  })
  function shotFov(i) {
    const [, , , fov, horizontal = 0] = shots[i]
    const min =
      2 * T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(horizontal / 2)) / camera.aspect))
    return T.MathUtils.clamp(min, fov, 106)
  }
  function view(i) {
    const [, eye, target] = shots[i]
    walking(false)
    pos.set(...eye)
    camera.lookAt(...target)
    zoom = shotFov(i)
    camera.fov = zoom
    camera.updateProjectionMatrix()
    buttons.forEach((b, n) => b.classList.toggle('active', n === i))
    dirty = true
  }
  function hide() {
    $('main').hidden = !$('main').hidden
  }
  $('#hide').onclick = hide
  canvas.ondblclick = () => {
    if (!playing()) hide()
  }
  $('#roam').onclick = () => walking(!walk)
  $('#light').onclick = () => {
    dawn.value = 1 - dawn.value
    $('#light').textContent = dawn.value ? '破曉' : '藍調'
    dirty = true
  }
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
  let clock = 0,
    lastFrame = 0
  const pause = document.createElement('button')
  if (beacon) {
    pause.title = 'P'
    function label() {
      pause.textContent = paused ? '啟動光牆' : '暫停光牆'
    }
    pause.onclick = () => {
      paused = !paused
      label()
    }
    label()
    $('#light').after(pause)
  }
  if (import.meta.env.MODE === 'public') $('#export').remove()
  else
    $('#export').onclick = async () => {
      const btn = $('#export')
      btn.disabled = true
      btn.textContent = '匯出中…'
      try {
        const { exportModel } = await import('./export.js')
        await exportModel(geo, texture, district, beacon)
      } finally {
        btn.disabled = false
        btn.textContent = '匯出 GLB'
      }
    }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    press = pointer = [e.clientX, e.clientY]
  }
  const nearHotel = () =>
    !district && Math.abs(pos.x - gate.x) < 1.33 && pos.z < -4.28 && pos.z > -5.4 && pos.y < 2.3
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    if (e.type === 'pointerup' && press) {
      if (!playing() && nearHotel()) enterHotel(true)
      if (playing()) game.clickDoor(e.clientX, e.clientY)
    }
    press = null
    pointer = null
  }
  canvas.onpointermove = (e) => {
    if (!pointer || (playing() && !game.canLook())) return
    if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 5) press = null
    if (playing() && game.spin((e.clientX - pointer[0]) * 0.011)) {
      pointer = [e.clientX, e.clientY]
      return
    }
    camera.rotation.y -= (e.clientX - pointer[0]) * 0.0036
    camera.rotation.x = T.MathUtils.clamp(
      camera.rotation.x - (e.clientY - pointer[1]) * 0.0036,
      -1.56,
      1.56,
    )
    pointer = [e.clientX, e.clientY]
    dirty = true
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    if (playing() && !game.canLook()) return
    camera.fov = T.MathUtils.clamp(camera.fov + e.deltaY * 0.044, playing() ? 5 : 23, Math.max(96, zoom))
    camera.updateProjectionMatrix()
    dirty = true
  }
  window.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    keys.add(e.code)
    if (e.repeat) return
    if (!playing() && e.code === 'KeyE' && nearHotel()) enterHotel(true)
    if (playing()) {
      if (e.code === 'KeyC') game.closeDoor()
      if (e.code === 'KeyE' || e.code === 'Space') {
        e.preventDefault()
        game.doAction()
      }
      return
    }
    if (/^[1-9]$/.test(e.key) && Number(e.key) <= shots.length) view(Number(e.key) - 1)
    if (e.code === 'KeyH') hide()
    if (beacon && e.code === 'KeyP') pause.click()
    if (e.code === 'KeyF') walking(!walk)
    if (e.code === 'KeyL') $('#light').click()
    if (e.code === 'KeyR') {
      camera.fov = zoom
      camera.updateProjectionMatrix()
      dirty = true
    }
  }
  window.onkeyup = (e) => keys.delete(e.code)
  window.onblur = () => keys.clear()
  document.addEventListener('visibilitychange', () => {
    previous = performance.now()
  })
  window.onresize = () => {
    resize()
    const i = buttons.findIndex((b) => b.classList.contains('active'))
    if (district && i >= 0 && shots[i][4]) {
      const follow = camera.fov === zoom
      zoom = shotFov(i)
      if (follow) {
        camera.fov = zoom
        camera.updateProjectionMatrix()
      }
    }
    dirty = true
  }
  function animate(now) {
    const elapsed = Math.max(0, (now - previous) / 1000)
    const dt = Math.min(0.075, elapsed)
    previous = now
    const axis = (a, b) => Number(keys.has('Key' + a)) - Number(keys.has('Key' + b))
    direction.set(axis('D', 'A') + joystick.x, walk ? 0 : axis('E', 'Q'), axis('S', 'W') + joystick.y)
    if (playing()) {
      if (game.update(dt, keys.has('ShiftLeft') || keys.has('ShiftRight'))) dirty = true
      const turn = Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'))
      if (turn && game.canLook()) {
        if (!game.spin(turn * dt * 2.2)) camera.rotation.y += turn * dt * 2.2
        dirty = true
      }
      if (direction.x || direction.z) {
        direction.y = 0
        direction.clampLength(0, 1).applyAxisAngle(new T.Vector3(0, 1, 0), camera.rotation.y)
        if (game.walk(direction.multiplyScalar(dt * game.speed()))) dirty = true
      }
    } else if (direction.lengthSq()) {
      direction.clampLength(0, 1).applyAxisAngle(new T.Vector3(0, 1, 0), camera.rotation.y)
      const old = pos.clone()
      pos.addScaledVector(direction, dt * (keys.has('ShiftLeft') ? 10 : 3.5))
      pos.y = T.MathUtils.clamp(pos.y, 0.46, 175)
      if (walk && district) walker.moveWalker(pos, old)
      else if (walk) {
        pos.x = T.MathUtils.clamp(pos.x, -41.5, 45)
        pos.z = T.MathUtils.clamp(pos.z, -4.9, 3.36)
        for (const [x, z] of [
          [-12, 1.61],
          [18, -3.08],
          [29, 1.74],
        ])
          if (Math.abs(pos.x - x) < 2.71 && Math.abs(pos.z - z) < 1.22) pos.copy(old)
        if (nearHotel()) enterHotel(true)
      }
      dirty = true
    }
    if (beacon && !paused && !document.hidden) {
      // Use wall time, independent of the capped integration step for walking.
      clock += elapsed
      if (dirty || now - lastFrame >= 1000 / 30 - 1) {
        engine.moveBeacon(clock)
        lastFrame = now
        dirty = true
      }
    }
    if (dirty) {
      draw()
      dirty = false
    }
    requestAnimationFrame(animate)
  }
  function showHotel(enabled) {
    game.enabled = enabled
    $('main').hidden = false
    $('#story').hidden = !enabled
    document.body.classList.toggle('play', enabled)
    stick.classList.remove('locked')
    dirty = true
  }
  function enterHotel(fromCamera = false) {
    showHotel(true)
    game.enterStreet(fromCamera)
  }
  function street() {
    if (game.busy) return
    if (!game.onStreet()) game.enterStreet()
    showHotel(false)
    $('#light').textContent = dawn.value ? '破曉' : '藍調'
    zoom = camera.fov
    buttons.forEach((b) => b.classList.remove('active'))
    walking(true)
  }
  if (!district) game = await chapter(engine, street)
  const exterior = district || query.has('view') || query.has('check') || query.has('clean')
  if (!district) showHotel(!exterior)
  if (exterior) {
    view(T.MathUtils.clamp((Number(query.get('view')) || 1) - 1, 0, shots.length - 1))
    if ((touch && !query.has('view')) || (district && !query.has('view'))) walking(true)
    if (query.has('clean')) hide()
  }
  draw()
  $('#load').remove()
  document.body.dataset.ready = '1'
  requestAnimationFrame(animate)
}
start().catch((e) => {
  console.error(e)
  $('#load').textContent = '請使用支援 WebGL 2 的瀏覽器開啟 · ' + e.message
})
