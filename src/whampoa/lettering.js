import { tenants } from './tenants.js'
import { random } from '../art.js'
import { weather } from '../signs.js'

const ming = '"Songti TC","PMingLiU","Noto Serif CJK TC",serif'
const kai = '"Kaiti TC","STKaiti","DFKai-SB","KaiTi",serif'
const gothic = '"PingFang HK","Microsoft JhengHei","Noto Sans CJK TC",sans-serif'
const styles = {
  wood: ['332231', 'ffd28a', ming],
  studio: ['152447', '7be5ef', gothic],
  marquee: ['381735', 'ff9ab3', gothic],
  florist: ['195252', 'fce4b1', ming],
  shutter: ['a32b2a', 'fff2bd', gothic],
  bakery: ['efc593', '9f293f', ming],
  counter: ['efdaab', '992c25', kai],
  auto: ['0c5353', 'c1ffd9', gothic],
}
export function lettering({ g, tile, fill, border, text }) {
  const r = random(1243)
  tenants.forEach(([cn, en, kind], i) => {
    const [base, ink, font] = styles[kind]
    const swap = i % 5 === 1 && kind !== 'auto'
    const bg = '#' + (swap ? ink : base),
      fg = '#' + (swap ? base : ink)
    tile('shop' + i, (i % 8) * 512, Math.floor(i / 8) * 84, 512, 84, (w, h) => {
      fill(bg, 0, 0, w, h)
      function label(str, x, y, size, max, family = font, weight = 700, colour = fg) {
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = weight + ' ' + size + 'px ' + family
        g.fillStyle = colour
        g.fillText(str, x, y, max)
      }
      const spaced = cn.split('').join(' ')
      switch (kind) {
        case 'wood':
        case 'florist':
          border(fg, w, h, 1.8, 7)
          for (const x of [15, 467]) for (const y of [11, 66]) fill(fg, x, y, 30, 5)
          label(spaced, 255, 40, 54, 392, font, kind === 'florist' ? 400 : 800)
          fill('#be4238', 434, 38, 20, 24)
          label(kind === 'wood' ? '記' : '花', 444, 51, 16, 18, kai, 500, '#ffdfb4')
          break
        case 'studio':
          g.transform(1, 0, -0.19, 1, 11, 0)
          label(en, 167, 45, 58, 306, 'Impact,"Arial Black",sans-serif', 900)
          fill(fg, 332, 14, 3, 56)
          label(cn, 420, 42, 33, 142, gothic, 400)
          break
        case 'counter':
          for (const y of [6, 75]) fill(fg, 0, y, w, 3)
          label(cn.length > 4 ? cn : spaced, 256, 43, 65, 455, kai, 800)
          break
        case 'marquee':
          g.shadowColor = fg
          g.shadowBlur = 5
          label(spaced, 256, 32, 51, 461, font, 900)
          g.shadowBlur = 0
          label(en.split('').join(' '), 256, 67, 15, 440, 'Georgia, serif', 700, '#ffe8af')
          break
        case 'shutter':
          fill(fg, 0, 0, 95, h)
          label(cn.slice(0, 2), 48, 43, 43, 77, kai, 700, bg)
          label(cn.slice(2) || en, 301, 42, 57, 370, gothic, 900)
          for (const x of [111, 485]) for (const y of [11, 68]) fill('#241424aa', x, y, 5, 5)
          break
        case 'bakery':
          label(cn, 255, 30, 47, 410, ming, 900)
          label(en, 256, 67, 21, 244, 'Georgia,serif', 'italic bold')
          for (const x of [23, 387]) fill(fg, x, 65, 104, 2)
          border(fg, w, h, 3, 6)
          break
        case 'auto':
          fill(fg, 21, 33, 55, 18)
          fill(fg, 39, 15, 18, 55)
          label(cn, 293, 31, 44, 371, gothic, 800)
          label(en.split('').join(' '), 293, 66, 16, 373, 'Arial, sans-serif')
          break
      }
      if (['counter', 'shutter', 'wood', 'bakery'].includes(kind)) weather(g, w, h, i % 16, r)
    })
  })
  // Smaller lettering in the unused tail of the last atlas row.
  const cards = [
    ['麵', 'ffe4aa', 'a73935'],
    ['花', 'ffd7a7', '185151'],
    ['映', 'fff8cd', '9e2650'],
    ['修', 'dfcdac', '76272a'],
    ['書', 'e9c678', '3b2436'],
    ['餅', 'b73636', 'ffdfb1'],
    ['藥', 'befcd8', '076461'],
    ['碟', '92ebfa', '163748'],
  ]
  cards.forEach(([glyph, fg, bg], i) =>
    tile('seal' + i, 1024 + i * 84, 672, 84, 84, () => {
      fill('#' + bg, 0, 0, 84, 84)
      border('#' + fg, 84, 84, 2, 7)
      text(glyph, 42, 42, 55, '#' + fg, 63)
    }),
  )
  let x = 1696
  function menu(key, lines, dark = false) {
    tile(key, x, 672, 112, 84, () => {
      fill(dark ? '#1b3438' : '#f7d9ae', 0, 0, 112, 84)
      lines.forEach((line, j) => text(line, 56, 18 + j * 24, 16, dark ? '#ffd995' : '#8c2631', 98, 600))
    })
    x += 112
  }
  menu('bakeryMenu', ['蛋撻  8', '菠蘿包  10', '西多士  26'])
  menu('showtimes', ['早場  09:30', '午場  14:15', '夜場  22:50'])
  tenants.forEach(([, , , , specials], id) => {
    if (!specials) return
    const [mark, ...prices] = specials
    tile('special' + id, x, 672, 84, 84, () => {
      fill('#a73935', 0, 0, 84, 84)
      border('#ffe4aa', 84, 84, 2, 7)
      text(mark, 42, 42, 55, '#ffe4aa', 63)
    })
    x += 84
    menu('menu' + id, prices, true)
  })
}
