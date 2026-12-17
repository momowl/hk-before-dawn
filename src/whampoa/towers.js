import data from '../../data/whampoa.json'
import { random } from '../art.js'

const pick = (arr, r) => arr[Math.floor(r() * arr.length)]
const glass = ['425261', '56717a', '343f56', '345267', '374355', '736673', '526775', '426270']
const finishes = ['d8cbc0', 'c7c1ba', 'e1c6b4', 'e9d6c6', 'bcbbba', 'd1cbc4', 'e0bab0']
const ribs = ['9d7e80', 'ad867e', '738f8b', '8e929c', '947e7e']
const hardware = '黃埔 · hardware'

// A different level of geometric detail on the flanks, road elevations and distant skyline.
// Window panes stay visible long after their projecting details have merged.
export function towers(pen) {
  const { layer, cap, frame } = pen,
    r = random(9717)
  for (const { name, base, top, floors, ring, holes } of data.blocks) {
    const tall = floors >= 6 || top - base > 21
    const main = ring.some(([x, z]) => Math.abs(x) < 51 && z > -19 && z < 244) && tall
    const wall = tall ? pick(finishes, r) : '788089',
      rib = pick(ribs, r)
    const roof = main ? name + ' · 外牆' : '九龍 · 住宅群'
    layer(roof)
    cap(ring, holes, top, tall ? '99928e' : '87898a')
    for (const loop of [ring, ...holes])
      for (let i = 0; i < loop.length; i++) {
        const [x, z] = loop[i],
          [xx, zz] = loop[(i + 1) % loop.length],
          w = Math.hypot(xx - x, zz - z)
        if (w < 0.02) continue
        const { box, panel } = frame(x, z, (xx - x) / w, (zz - z) / w)
        const midX = (x + xx) * 0.5,
          midZ = (z + zz) * 0.5
        const near = main && Math.abs(midX) < 39 && midZ > 0 && midZ < 213
        const d = Math.hypot(Math.max(Math.abs(midX) - 15, 0), Math.max(-midZ, midZ - 215, 0))
        layer(roof)
        const solid = w < 1.65 || (i % 8 === 3 && w < 3.8)
        panel(w * 0.5, (top + base) * 0.5, 0, w, top - base, solid ? rib : wall)
        if (base > 0) panel(w * 0.5, base * 0.5, 0, w, base, '595b68')
        if (!tall) continue
        if (main && w > 1.6) {
          box(w * 0.5, top + 0.19, 0, w, 0.38, 0.16, rib)
          box(0.11, (top + base) / 2, 0.055, 0.22, top - base, 0.14, 'e0d5c1')
        }
        if (solid || d > 158) continue
        const levels = floors || Math.round((top - base) / 2.92),
          rise = (top - base) / levels
        const bays = near ? Math.min(6, Math.max(1, Math.round(w / 3.25))) : 1
        for (let k = 0; k < levels; k++) {
          const y = base + (k + 0.565) * rise
          if (!near && (d > 63 || !main)) {
            if (d > 100 && k % 2) continue
            panel(
              w * 0.5,
              y,
              0.045,
              w * 0.9,
              rise * (d > 100 ? 0.82 : 0.51),
              pick(glass, r),
              'w' + (k % 15),
            )
            continue
          }
          for (let j = 0; j < bays; j++) {
            const width = w / bays,
              a = (j + 0.5) * width,
              h = rise * 0.58,
              light = r() < 0.079
            const color = light ? pick(['ffcb8e', 'f7b285', 'ffe5ac', 'b9f4ee'], r) : pick(glass, r)
            layer('黃埔 · 鋁窗')
            panel(a, y, 0.065, width * 0.92, h + 0.15, '342d3d')
            panel(a, y, 0.087, width * 0.865, h, color, 'w' + Math.floor(r() * 16), light ? 0.76 : -0.22)
            if (!near) continue
            // Reveal strips and projecting sills give the deep staggered facade a readable edge.
            panel(a, y - h * 0.5 - 0.134, 0.051, width, 0.19, rib)
            layer(hardware)
            box(a, y - h * 0.5 - 0.043, 0.14, width * 0.93, 0.092, 0.29, 'c3bbb1')
            if (r() > 0.57 && width > 2) {
              const ac = a + width * (r() < 0.5 ? -0.21 : 0.21)
              box(ac, y - h * 0.5 - 0.34, 0.292, 0.83, 0.496, 0.49, r() > 0.33 ? 'd3ccbd' : '9a9895')
              panel(ac, y - h * 0.5 - 0.34, 0.54, 0.44, 0.418, 'c3b7b3', 'fan')
              for (let q = 0; q < 3; q++)
                panel(ac + 0.306, y - h * 0.5 - 0.4 + q * 0.062, 0.545, 0.123, 0.025, '5f6067')
            }
            if (k % 4 === 1 && width > 3 && r() < 0.46) {
              box(a, y + 0.82, 0.44, width * 0.8, 0.077, 0.88, r() < 0.6 ? '678b8b' : 'aa837b')
              box(a, y + 0.754, 0.86, width * 0.8, 0.16, 0.045, 'ddc19b')
            }
          }
        }
      }
    if (main) {
      layer('黃埔 · 天台')
      const x = ring.reduce((a, v) => a + v[0], 0) / ring.length,
        z = ring.reduce((a, v) => a + v[1], 0) / ring.length
      const { box } = frame(x, z)
      box(0, top + 1.43, 0, 6.1, 2.86, 5.2, wall)
      box(0, top + 2.94, 0, 6.32, 0.18, 5.39, '686674')
      for (let i = -2; i <= 2; i++) box(i, top + 0.65, 3.97, 0.79, 1.25, 1.42, 'aaa1a0')
      for (const k of [-1, 1]) box(2 * k, top + 4, 1, 0.07, 3.82, 0.07, '635c6a')
    }
  }
}
