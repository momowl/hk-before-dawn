import { random } from '../art.js'
import { weather } from '../signs.js'

// This district has a separate atlas. Shared windows, shutters, hardware and taxi tiles
// occupy the lower half. The upper half holds the arcade, wayfinding and painted panels.
const shops = [
  ['海岸書房', 'COAST BOOKS', '1d515b', 'f2edcf'],
  ['早安快線', 'MORNING EXPRESS', 'e9e5cd', '147971'],
  ['東岸眼鏡', 'EAST OPTICAL', '143252', '83faff'],
  ['晴日烘焙', 'BAKE HOUSE', 'b45049', 'ffe2a3'],
  ['海風冰廳', 'BREEZE CAFE', 'f3d692', '7d263e'],
  ['港灣藥局', 'HARBOUR PHARMACY', '146564', 'bcefd4'],
  ['光島戲院', 'ISLE CINEMA', '242942', 'ffacc1'],
  ['信和電訊', 'X-LINK MOBILE', '8a264a', 'fff0ce'],
  ['藍調唱片', 'BLUE NOTE RECORDS', '164361', '5deddf'],
  ['東港銀行', 'EASTPORT BANK', 'e8e9df', '306c89'],
  ['千層茶室', 'TEA PAVILION', '423047', 'ffbf68'],
  ['渡口花店', 'FERRY FLORIST', '636668', 'ffd8c4'],
]
export function graphics({ g, tile, fill, border, text }) {
  const r = random(7326)
  const card = (key, i, paint) => tile(key, (i % 4) * 1024, (i >> 2) * 256, 1024, 256, paint)
  shops.forEach(([cn, en, bg, fg], i) =>
    card('shop' + i, i, (w, h) => {
      fill('#' + bg, 0, 0, w, h)
      const color = '#' + fg
      if (i % 3 === 0) border(color, w, h, 5, 14)
      if (i % 3 === 1) for (const y of [5, 219]) fill(color, 0, y, w, 30)
      text(cn.split('').join(' '), w / 2, 106, 128, color, 908, i % 2 ? '700' : '900')
      text(en.split('').join(' '), w / 2, 193, 34, color, 830)
      if (i % 4 === 0) weather(g, w, h, i, r)
    }),
  )
  const plaque = (key, id, title, sub, bg, ink) => {
    card(key, id, () => {
      fill(bg, 0, 0, 1024, 256)
      border(ink, 1024, 256, 5, 11)
      text(title, 512, 94, 122, ink, 958)
      text(sub, 512, 200, 46, ink, 932, '600')
    })
  }
  plaque('avenue', 12, '紅 磡 道', 'HUNG HOM ROAD', '#deddd8', '#1f3446')
  plaque('takfung', 13, '德 豐 街', 'TAK FUNG STREET', '#deddd8', '#1f3446')
  plaque('wha', 14, '黃   埔   花   園', 'W H A M P O A    G A R D E N', '#204052', '#ffc799')
  plaque('station', 15, '黃埔站    A', 'Whampoa Station     ↘', '#184850', '#fffef9')
  // An original shorebird handbill. Broken neon tracery is fixed to the wall.
  for (let k = 0; k < 2; k++)
    tile('lightbox' + k, 1024 * k, 1024, 1024, 1024, () => {
      const bg = g.createLinearGradient(0, 0, 690, 1024)
      bg.addColorStop(0, k ? '#213b51' : '#48203e')
      bg.addColorStop(0.48, k ? '#207078' : '#ae3562')
      bg.addColorStop(1, '#241934')
      fill(bg, 0, 0, 1024, 1024)
      for (let i = 0; i < 550; i++)
        fill(i % 2 ? '#15183133' : '#f9859930', r() * 1040, r() * 1030, r() * 65, r() * 35)
      const hi = k ? '#ffce7c' : '#77fcff',
        mid = k ? '#75ffdd' : '#ff87b5'
      g.shadowColor = mid
      g.shadowBlur = 12
      for (let j = 0; j < 4; j++) border(j % 2 ? hi : mid, 1024, 1024, j === 0 ? 13 : 5, 29 + j * 13)
      for (let j = 0; j < 28; j++) {
        const c = j % 6 === 0 ? '#f9edb2' : j % 7 === 0 ? '#683d78' : hi
        for (let a of [10, 995]) {
          fill(c, a, 40 + j * 34, 16, 20)
          fill(c, 40 + j * 34, a, 20, 16)
        }
      }
      for (let j = 0; j < 6; j++) {
        g.strokeStyle = j % 2 ? mid : hi
        g.lineWidth = 7
        g.beginPath()
        g.moveTo(96, 727 + j * 17)
        g.bezierCurveTo(353, 760 + j * 18, 555, 496 + j * 42, 930, 651 + j * 22)
        g.stroke()
      }
      const wing = new Path2D(
        'M112 408 L331 401 554 280 487 371 748 189 675 340 913 250 738 443 562 483 649 545 521 517 349 581 215 567 390 466 250 463Z',
      )
      g.fillStyle = k ? '#112d4a' : '#81214c'
      g.fill(wing)
      g.lineJoin = 'round'
      g.lineWidth = 12
      g.strokeStyle = hi
      g.stroke(wing)
      g.strokeStyle = mid
      g.stroke(new Path2D('M344 407 L451 417 572 343 531 426 698 389 647 441 540 470 460 454 340 519'))
      text(k ? '渡  海  線' : '潮  汐  祭', 510, 864, 135, '#fff8d5', 780)
      text(
        k ? 'C R O S S   T H E   H A R B O U R' : 'K O W L O O N    /    E A S T',
        508,
        133,
        41,
        mid,
        838,
      )
      g.shadowBlur = 0
      for (let y = 0; y < 1024; y += 6) fill('#28103440', 0, y, 1024, 2)
    })
  const keys = [
    ['way', '↑  尖沙咀', 'Tsim Sha Tsui', '#21639b', '#f6eee2'],
    ['road', '←  紅磡繞道', 'Hung Hom Bypass', '#236398', '#fff7e1'],
    ['bus', '8P   尖沙咀', 'TSIM SHA TSUI', '#251f2b', '#ffce67'],
    ['walk', '行 人 天 橋', 'FOOTBRIDGE   ↗', '#196869', '#fffbd3'],
    ['wharf', '黃 埔', 'WHAMPOA', '#11515b', '#abfff2'],
    ['stop', '巴 士 站', 'BUS STOP', '#9f2742', '#fff3d6'],
    ['clock', '首班車   06 : 17', 'FIRST SERVICE', '#252233', '#ffbd66'],
    ['pier', '輪 渡 碼 頭', 'FERRY PIER   →', '#14566a', '#f3fbda'],
  ]
  keys.forEach(([key, cn, en, bg, ink], i) =>
    tile(key, 2048 + 1024 * (i % 2), 1024 + (i >> 1) * 256, 1024, 256, () => {
      fill(bg, 0, 0, 1024, 256)
      text(cn, 512, 88, 130, ink, 920)
      text(en, 512, 203, 63, ink, 885, '600')
      if (key === 'bus' || key === 'clock')
        for (let x = 0; x < 1024; x += 7) fill('#211f2c8f', x, 0, 1, 256)
      else border(ink, 1024, 256, 6, 12)
    }),
  )
}
