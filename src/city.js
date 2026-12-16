import { gate, hotelWall, hotelShop } from './hotel.js'
import { wear, rails, bladeMount, photoLab } from './signs.js'
import { focusBay, opposite } from './opposite.js'
import buildings from '../data/buildings.json'
import { builder } from './geometry.js'
import { random, stores } from './art.js'
import { rooftop, landmark, kiosk, facadeDetails, seedProps } from './props.js'
import { street } from './street.js'

export function model(rects) {
  seedProps()
  const pen = builder(rects),
    { layer, frame, cable, quad, cap } = pen
  const r = random(11283),
    pick = (a) => a[Math.floor(r() * a.length)]
  const plaster = ['d7aa8a', 'cbb9a5', 'a59d93', 'bb796b', '91a29c', 'e3bc99', '9f8a8c', 'd1a887']
  const glass = ['28404f', '263344', '3c4957', '75676a', '161c2b', '456475', '15192b', '1d2e39']
  const lit = ['ffc47d', 'ffefab', 'ffac65', 'b5fff4', 'ff8861', 'fdd7a8']
  const metal = '292738',
    pipes = '76625c'
  let shopIndex = 0
  const lights = [],
    windows = {}
  function shop(F, x, w, id, hero, entrance) {
    const { p, box, panel, blade } = F
    const open = id % 3 !== 2
    const hotel = entrance !== undefined
    // Draw the same material variations for this bay as for the other shops so
    // the seeded windows, wires and rooftop props elsewhere never move.
    const pier = pick(plaster)
    const shutter = open ? null : pick(['867a83', 'a9acaa', '638186'])
    const panes = open ? Array.from({ length: 3 }, () => Math.floor(r() * 16)) : []
    const stripes = hero && id % 3 !== 1 ? Array.from({ length: 8 }, () => r()) : []
    if (hotel) {
      const tiles = (stripes.length ? stripes : [0, 1]).map((t) => (t < 0.5 ? '356462' : '487876'))
      hotelShop(pen, F, x, w, entrance, tiles, shutter || pier)
      lights.push([p(entrance, 2.32, 0.57), 'ff9f54', 3.18])
    } else {
      box(x, 1.98, 0.08, w, 3.96, 0.22, '272030')
      box(x - w * 0.5 + 0.12, 1.83, 0.27, 0.34, 3.66, 0.46, pier)
      if (open) {
        for (let j = 0; j < 3; j++) {
          let u = x + ((j - 1) * (w - 0.54)) / 3
          panel(u, 1.56, 0.206, (w - 0.59) / 3, 2.7, id % 2 ? 'ffbb81' : '96dbd6', 'w' + panes[j], 0.75)
          box(u, 1.53, 0.241, 0.047, 2.65, 0.09, metal)
          box(u, 0.53, 0.27, (w - 0.5) / 3, 0.81, 0.14, id % 2 ? '99564a' : '35646a')
        }
        box(x, 2.78, 0.51, w - 0.5, 0.08, 0.07, 'ffe9bd', 1.6)
      } else panel(x, 1.53, 0.201, w - 0.36, 2.74, shutter, 's' + (id % 8))
      box(x, 3.4, 0.43, w - 0.12, 0.98, 0.54, '241b2d')
      panel(x, 3.4, 0.709, w - 0.25, 0.89, 'ffffff', 'h' + id, open ? 1.07 - 0.34 * wear[id] : 0.28)
      if (hero && id % 3 !== 1) {
        const steps = 15,
          q = w / steps
        for (let i = 0; i < steps; i++) {
          const t = x - w / 2 + i * q,
            c =
              i % 2
                ? 'e9cfaa'
                : (id % 2 ? ['178082', '217774'] : ['c23d42', 'db4632'])[Math.floor(stripes[i / 2] * 2)]
          quad(p(t, 2.56, 1.56), p(t + q, 2.56, 1.56), p(t + q, 2.99, 0.31), p(t, 2.99, 0.31), c)
          box(t + q / 2, 2.47, 1.56, q, 0.18, 0.025, c)
        }
        for (let i of [-1, 1])
          cable(p(x + i * w * 0.46, 1.97, 0.25), p(x + i * w * 0.46, 2.55, 1.56), 0.022, 0, metal, 1)
      }
    }
    if (!hero) return
    layer('Signs · hardware')
    rails(pen, { p, box }, x, w, id)
    if (id === 3 && Math.abs(p(x, 0, 0)[0] + 21) < 0.2) photoLab({ p, box, panel }, x, pen)
    layer('Mei On · ground floor')
    if (!hotel) {
      if (open) lights.push([p(x, 2.4, 1.1), id % 2 ? 'ffa553' : '6ef8ff', 3.7])
      if (id % 4 === 0 && open) kiosk({ box, panel }, x, w, id)
      panel(x - w * 0.5 + 0.14, 1.72, 0.51, 0.29, 0.59, 'ffffff', 'p' + (id % 4))
      if (id % 2 === 0)
        for (let i = 0; i < 4; i++)
          panel(x - w * 0.33 + i * 0.32, 1.02, 0.35, 0.29, 0.47, 'ffffff', 'p' + ((i + id) % 4))
    }
    if (r() > 0.34) {
      const h = 3 + r() * 3.6,
        l = 0.94 + r() * 0.64,
        a = x - w * 0.34,
        y = 4.35 + r() * 2.9 + h * 0.5
      if (hotel) return
      for (let b of [y - h * 0.41, y + h * 0.41]) {
        box(a, b, 1.41, 0.08, 0.11, 2.8, metal)
        cable(p(a, b, 0.1), p(a, b + 0.77, 2.37), 0.03, 0, metal, 1)
      }
      box(a, y, 1.88, 0.32, h + 0.12, l + 0.13, '21192b')
      for (let k of [-1, 1]) blade(a + k * 0.165, y, 1.88, l, h, 'v' + id, 1.27 - 0.255 * wear[id], k)
      layer('Signs · hardware')
      bladeMount(pen, { p, box }, a, y, h, l, id)
      layer('Mei On · ground floor')
      lights.push([p(a, y, 1.98), stores[id][3], 4.5 - wear[id] * 1.25])
      box(a, y, 1.88 + l / 2 + 0.073, 0.106, h, 0.026, id % 2 ? 'ff7055' : 'f94d58', 1.22)
    }
  }
  for (const b of buildings) {
    const main = ['中英樓', '中美樓', '中原樓'].includes(b.name)
    const bottom = Math.max(0, (b.base ?? 4.2) - 4.7),
      top = bottom + Math.max(2, (b.top ?? (b.base ?? 4.2) + (b.floors || 9) * 3) - (b.base ?? 4.2))
    const base = pick(plaster),
      floors = b.floors || Math.round((top - bottom) / 3)
    const ground = bottom < 1,
      first = ground ? 4.12 : bottom,
      levels = Math.max(1, floors - Number(ground)),
      rise = (top - first) / levels
    layer(main ? b.name + ' · shell' : 'Kowloon · envelopes')
    cap(b.ring, b.holes || [], top, base)
    for (const loop of [b.ring, ...(b.holes || [])])
      for (let j = 0; j < loop.length; j++) {
        const [x, z] = loop[(j + 1) % loop.length],
          [x1, z1] = loop[j],
          w = Math.hypot(x1 - x, z1 - z)
        if (w < 0.02) continue
        const u = (x1 - x) / w,
          v = (z1 - z) / w,
          dist = Math.hypot(x + u * w * 0.5, z + v * w * 0.5)
        const F = frame(x, z, u, v),
          { box, p, panel } = F
        const hero =
          main &&
          w > 5.6 &&
          ((Math.abs(z) < 8 && Math.abs(u) > 0.9) ||
            (b.name === '中原樓' && x > -49 && Math.abs(v) > 0.9))
        const close = main && w > 4.9 && ((Math.abs(u) > 0.9 && b.name !== '中原樓') || Math.abs(x) > 34)
        layer(main ? b.name + ' · shell' : 'Kowloon · envelopes')
        const wall = hero ? pick(plaster) : base
        const hotel =
          b.name === '中英樓' && hero && x < gate.x && x1 > gate.x && Math.abs(z - gate.z) < 0.5
        const entrance = hotel ? (gate.x - x) / u : undefined
        if (hotel) hotelWall(F, w, bottom, top, wall, entrance)
        else panel(w / 2, (top + bottom) / 2, 0, w, top - bottom, wall)
        if (w < 2.5 || rise < 1.8 || dist > 142) continue
        if (main && !close && !hero) continue
        layer(main ? b.name + ' · windows' : 'Kowloon · glazing')
        const bays = Math.max(1, Math.round(w / (main ? 2.55 : 3.28))),
          step = w / bays
        if (close || hero) {
          box(w / 2, top + 0.26, 0.01, w, 0.54, 0.22, wall)
          box(w / 2, top + 0.55, 0.04, w + 0.15, 0.12, 0.33, 'edc4a7')
          if (main) {
            layer(b.name + ' · roof')
            rooftop(pen, F, top, w, pick(plaster))
            cable(p(0.5, top, -0.5), p(0.5, top + 3 + r() * 6, -0.5), 0.044, 0, metal, 1)
          }
        }
        if (hero) {
          if (b.name === '中原樓' && Math.abs(z) < 7) {
            box(w * 0.5, 18, 0.79, 4.4, 9.55, 0.43, '391c2a')
            panel(w * 0.5, 18, 1.018, 4.24, 9.4, 'ffffff', 'mural', 0.66)
          }
          layer('Mei On · ground floor')
          const n = Math.max(1, Math.round(w / 4.4))
          for (let k = 0; k < n; k++)
            shop(
              F,
              ((k + 0.5) * w) / n,
              w / n,
              shopIndex++ % stores.length,
              true,
              hotel && k === Math.floor((entrance * n) / w) ? entrance : undefined,
            )
          box(w / 2, 4.05, 0.44, w + 0.22, 0.16, 1.03, '947b72')
          layer('Mei On · service stacks')
          facadeDetails(F, w, cable)
          for (let k = 0; k < 3; k++) {
            const a = 0.09 + k * 0.14
            cable(
              p(a, 0.2, 0.24),
              p(a, top + 0.1, 0.24),
              k === 0 ? 0.077 : 0.045,
              0,
              k === 1 ? metal : pipes,
              1,
              7,
            )
            for (let i = 1; i < levels; i++) box(a, i * rise + 2, 0.23, 0.17, 0.086, 0.18, metal)
          }
          for (let k = 0; k < 2; k++)
            cable(p(0, 4.24 + k * 0.15, 0.88), p(w, 4.41 + k * 0.15, 0.85), 0.032, 0.24, metal)
        } else if (ground && dist < 69 && w > 3.6) {
          layer('Side streets · ground floor')
          const n = Math.max(1, Math.round(w / 5))
          for (let k = 0; k < n; k++) shop(F, ((k + 0.5) * w) / n, w / n, Math.floor(r() * 16), false)
        }
        layer(main ? b.name + ' · windows' : 'Kowloon · glazing')
        for (let i = 0; i < levels; i++) {
          const y = first + i * rise
          if (hero || close) box(w / 2, y + 0.11, 0.09, w, 0.17, 0.36, pick([wall, wall, '8e746a']))
          for (let k = 0; k < bays; k++) {
            const a = (k + 0.5) * step,
              light = r() < (main ? 0.19 : 0.12),
              col = light ? pick(lit) : pick(glass)
            const wide = step * (hero ? 0.81 : 0.71),
              high = rise * (hero ? 0.62 : 0.55),
              sill = y + 0.81
            const side = hero && focusBay(b.name, p, a, i)
            // Keep the same random draws even when replacing a standard bay.
            if (side) pen.layer('temporary')
            let d = 0.04
            if (hero) {
              d = r() < 0.43 ? 0.44 : 0.22
              box(
                a,
                sill + high / 2,
                d * 0.5,
                wide + 0.15,
                high + 0.19,
                d,
                pick([wall, '887e7e', '526275', 'c6b5aa']),
              )
              panel(a, sill - 0.24, 0.019, wide + 0.05, 0.34, '514854')
              box(a, sill - 0.08, d / 2, wide + 0.27, 0.13, d + 0.29, 'cfb096')
              if (i % 3 === 1) box(a, sill + high + 0.18, d / 2, wide + 0.29, 0.105, d + 0.46, '907677')
            }
            panel(
              a,
              sill + high / 2,
              d + 0.014,
              wide,
              high,
              col,
              'w' + Math.floor(r() * 16),
              light ? 0.96 : 0.05,
            )
            if (!hero) continue
            if (r() < 0.59) {
              let xa = a + (r() - 0.5) * (wide - 0.96)
              box(xa, y + 0.45, 0.38, 0.9, 0.55, 0.59, pick(['b9ab94', 'a6a497', 'c7bca3', '897a70']))
              panel(xa - 0.14, y + 0.45, 0.682, 0.51, 0.51, 'ffffff', 'fan')
              for (let q = 0; q < 3; q++)
                box(xa + 0.27, y + 0.35 + q * 0.094, 0.682, 0.22, 0.027, 0.022, metal)
              cable(p(xa + 0.37, y + 0.38, 0.57), p(xa + 0.64, y + 0.92, 0.18), 0.021, 0.12, pipes, 5)
            }
            if (r() < 0.24) {
              for (let dy of [0.82, 1.17, 1.49]) box(a, y + dy, 0.79, wide, 0.038, 0.04, metal)
              for (let q = 0; q <= 7; q++)
                box(a - wide / 2 + (q * wide) / 7, y + 1.13, 0.79, 0.027, 0.76, 0.035, metal)
              for (let q of [-1, 1]) box(a + (q * wide) / 2, y + 1.49, 0.48, 0.045, 0.046, 0.63, metal)
              if (r() < 0.68)
                for (let j = 0; j < 3; j++) {
                  const left = a - 0.81 + j * 0.52,
                    len = 0.47 + r() * 0.68
                  quad(
                    p(left + 0.05, y + 1.49 - len, 0.89),
                    p(left + 0.45, y + 1.55 - len, 0.93),
                    p(left + 0.43, y + 1.54, 0.81),
                    p(left, y + 1.54, 0.81),
                    pick(['eedbbf', 'ba3847', '478986', 'af977a']),
                  )
                }
            }
            if (side) {
              windows[side] = opposite(pen, F, side, a, sill, wide, high)
              layer(b.name + ' · windows')
            }
          }
        }
      }
  }
  street(pen, r)
  landmark(pen, lights)
  return { geo: pen.finish().filter((g) => g.name !== 'temporary'), lights, windows }
}
