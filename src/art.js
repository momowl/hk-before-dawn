import { weather } from './signs.js'
// All signage, interior silhouettes and brush masks are drawn locally.
import * as T from 'three'
export function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export function paper(size = 1024) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return canvas.getContext('2d')
}
export function paint() {
  const g = paper(),
    r = random(1988)
  g.fillStyle = '#888'
  g.fillRect(0, 0, 1024, 1024)
  // Channels hold chipped plaster, elongated rain stains and asphalt grain.
  for (let i = 0; i < 38000; i++) {
    const x = r() * 1024,
      y = r() * 1024,
      w = 1 + r() ** 6 * 80,
      h = 1 + r() ** 6 * 36
    g.fillStyle = r() < 0.5 ? '#db858332' : '#21888b36'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + w, y - h * 0.22)
    g.lineTo(x + w * 0.83, y + h * 0.8)
    g.lineTo(x + 4, y + h)
    g.fill()
  }
  for (let i = 0; i < 8200; i++) {
    g.fillStyle = r() < 0.5 ? '#8afa882e' : '#880e8838'
    g.fillRect(r() * 1024, r() * 1024, 0.7 + r() ** 4 * 16, r() ** 3 * 226)
  }
  const im = g.getImageData(0, 0, 1024, 1024)
  for (let i = 0; i < im.data.length; i += 4) im.data[i + 2] = 255 * r()
  g.putImageData(im, 0, 0)
  const t = new T.CanvasTexture(g.canvas)
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
export const stores = [
  ['金燕冰室', 'GOLDEN SWALLOW', '#de2843', '#fff2c5'],
  ['海星電器', 'STAR ELECTRIC', '#0b5965', '#83ffef'],
  ['新華大押', 'SUN WAH', '#7d172e', '#ffbd60'],
  ['萬里照相館', 'MILES PHOTO', '#ffe2a5', '#ab1437'],
  ['通宵洗衣', '24 H  LAUNDRY', '#163954', '#81edff'],
  ['大角咀藥房', 'DISPENSARY', '#f04232', '#fff3cb'],
  ['翠華髮廊', 'HAIR SALON', '#3b2044', '#ff7795'],
  ['明記五金', 'MING KEE', '#eeb147', '#301d2b'],
  ['福來賓館', 'FORTUNE HOTEL', '#b01434', '#ffdf90'],
  ['龍鳳茶樓', 'LUNG FUNG', '#115053', '#ffcb75'],
  ['永昌冷氣', 'AIR COOLING', '#d3f3df', '#124056'],
  ['金都夜總會', 'CLUB GOLD', '#341d39', '#ff6287'],
  ['合發車房', 'MOTOR WORKS', '#b33529', '#ffedbf'],
  ['銀河唱片', 'GALAXY RECORDS', '#192b50', '#95fcfa'],
  ['祥興麵家', 'NOODLE HOUSE', '#f8d098', '#992336'],
  ['夢遊旅社', 'SLEEPWALK', '#16384a', '#f08592'],
]
export function atlas(customize) {
  const g = paper(4096),
    r = random(1820),
    rects = {}
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 4096, 4096)
  function tile(id, x, y, w, h, draw) {
    g.save()
    g.translate(x, y)
    g.beginPath()
    g.rect(0, 0, w, h)
    g.clip()
    draw(w, h)
    g.restore()
    rects[id] = [(x + 3) / 4096, 1 - (y + h - 3) / 4096, (x + w - 3) / 4096, 1 - (y + 3) / 4096]
  }
  function fill(c, x, y, w, h) {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  function border(c, w, h, l, d) {
    g.lineWidth = l
    g.strokeStyle = c
    g.strokeRect(d, d, w - 2 * d, h - 2 * d)
  }
  function text(str, x, y, s, c, width, style = '900') {
    g.fillStyle = c
    g.font = style + ' ' + s + 'px "PingFang HK","Noto Sans CJK TC",sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(str, x, y, width)
  }
  stores.forEach(([name, en, bg, fg], i) => {
    tile('h' + i, (i % 4) * 1024, (i >> 2) * 256, 1024, 256, (w, h) => {
      fill(bg, 0, 0, w, h)
      border(fg, w, h, 5, 13)
      if (i % 3 === 1) border(fg, w, h, 2, 23)
      const step = 920 / name.length
      Array.from(name).forEach((c, j) => text(c, 52 + (j + 0.5) * step, 103, 158, fg, step * 0.92))
      text('—   ' + en.split('').join(' ') + '   —', 512, 217, 32, fg, 922)
      weather(g, w, h, i, random(903 + i))
    })
    tile('v' + i, i * 256, 1024, 256, 1024, (w, h) => {
      fill('#231932', 0, 0, w, h)
      fill(bg, 13, 10, 230, 1002)
      g.shadowBlur = 15
      g.shadowColor = fg
      border(fg, w, h, 7, 17)
      border(fg, w, h, 2, 25)
      for (let y = 42; y < 994; y += 38) for (let x of [12, 244]) fill('#ffe2af', x - 4, y, 8, 9)
      const step = 820 / name.length
      Array.from(name).forEach((c, j) => {
        text(c, 128, 53 + step * (j + 0.5), Math.min(step * 0.94, 197), fg, 193)
        if ([1, 4, 6, 11, 13, 15].includes(i))
          text(c, 128, 53 + step * (j + 0.5), Math.min(step * 0.88, 186), bg, 180, '400')
      })
      fill(fg, 32, 893, 192, 91)
      g.shadowBlur = 0
      text(i % 3 ? '◀  2 F' : '24 H', 128, 942, 54, bg, 174)
      weather(g, w, h, i, random(288 + i))
    })
  })
  for (let i = 0; i < 16; i++)
    tile('w' + i, (i % 8) * 512, 2048 + (i >> 3) * 384, 512, 384, (w, h) => {
      const grad = g.createLinearGradient(0, 0, 80, 384)
      grad.addColorStop(0, '#6b636c')
      grad.addColorStop(0.24, '#fffdfa')
      grad.addColorStop(1, '#90848a')
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
      fill('#31263a40', 0, 0, w, 25)
      for (let j = 0; j < 17; j++) fill('#1f142b39', r() * w, 270 + r() * 101, 12 + r() * 97, 130)
      if (i % 3 === 0) for (let j = 0; j < 22; j++) fill('#22213360', 0, 18 * j, w, 7)
      else
        for (let j = 0; j < 3; j++) {
          let x = j * 170 + (r() - 0.5) * 60
          for (let k = 0; k < 5; k++) fill('#2922324b', x + 14 * k, 0, 6 + r() * 12, 330 + r() * 52)
        }
      if (i % 4 === 2) fill('#fffee4', 155, 44, 220, 8)
      for (let x of [0, 166, 332, 501]) {
        fill('#191526', x, 0, 11, h)
        fill('#eedad0', x + 11, 0, 3, h)
      }
      fill('#191829', 0, 100, w, 9)
      fill('#292339', 0, 359, w, 18)
    })
  for (let i = 0; i < 8; i++)
    tile('s' + i, i * 512, 2816, 512, 512, (w, h) => {
      fill('#bbbcc5', 0, 0, w, h)
      for (let y = 0; y < h; y += 13) {
        fill('#555266', 0, y, w, 3)
        fill('#fff4e5', 0, y + 3, w, 2)
      }
      for (let j = 0; j < 180; j++) fill('#3c273318', r() * w, r() * h, r() ** 3 * 35, r() * 220)
      text(['租', '修', '休', '車', '貨', '水', '電', '開'][i], 255, 260, 247, '#58243591', 320)
      text('TEL  23' + (449320 + i * 1721), 256, 439, 36, '#292339ae', 450)
    })
  tile('fan', 0, 3328, 256, 256, () => {
    fill('#d0c5ae', 0, 0, 256, 256)
    for (let i = 107; i > 0; i -= 9) {
      g.beginPath()
      g.arc(128, 128, i, 0, Math.PI * 2)
      g.fillStyle = '#252431'
      g.fill()
      g.strokeStyle = '#878387'
      g.lineWidth = 3
      g.stroke()
    }
    for (let i = 0; i < 4; i++) {
      g.translate(128, 128)
      g.rotate(Math.PI / 2)
      fill('#98939777', -17, 10, 40, 83)
      g.translate(-128, -128)
    }
    fill('#99918b', 110, 109, 36, 39)
  })
  tile('street', 256, 3328, 768, 256, () => {
    fill('#f5eee2', 0, 0, 768, 256)
    border('#201e32', 768, 256, 8, 10)
    text('Mei On Street', 381, 72, 78, '#19192a', 710)
    text('美 安 街', 379, 182, 95, '#19192a', 632)
  })
  tile('taxi', 1024, 3328, 512, 256, () => {
    fill('#fff4db', 0, 0, 512, 256)
    text('TAXI', 256, 139, 205, '#c1182b', 480)
  })
  tile('door', 1536, 3328, 512, 256, () => {
    fill('#c62032', 0, 0, 512, 256)
    text('的 士', 256, 87, 146, 'white', 440)
    text('T A X I', 256, 202, 64, 'white', 400)
  })
  for (let i = 0; i < 4; i++)
    tile('p' + i, 2048 + i * 256, 3328, 256, 512, () => {
      const [s, , b, c] = stores[i + 3]
      fill(b, 0, 0, 256, 512)
      border(c, 256, 512, 8, 14)
      text(s, 128, 72, 54, c, 208)
      text(['8', '新', '平', '好'][i], 128, 202, 174, c, 208)
      for (let j = 0; j < 11; j++) fill(c, 35, 327 + j * 13, 120 + r() * 75, 6)
    })
  for (let n = 0; n < 3; n++)
    for (let i = 0; i < 2; i++)
      tile((i ? 'rear' : 'plate') + n, 1024 * n + 512 * i, 3880, 512, 156, () => {
        fill(i ? '#efa924' : '#ffffff', 0, 0, 512, 156)
        border('#241e23', 512, 156, 6, 7)
        text(['KD 1182', 'RM 716', 'VH 2301'][n], 256, 86, 114, '#201724', 463)
      })
  tile('mural', 3072, 3328, 384, 768, () => {
    fill('#b53531', 0, 0, 384, 768)
    border('#fcdaac', 384, 768, 6, 16)
    text('美', 192, 200, 290, '#f8cd9a', 330)
    text('安', 192, 495, 292, '#ffe0b4', 330)
    text('M E I   O N', 192, 685, 49, '#ffcd99', 309)
  })
  for (let i = 0; i < 2; i++)
    tile(i ? 'amber' : 'cyan', 3650, 3328 + i * 375, 440, 370, (w, h) => {
      const gradient = g.createRadialGradient(215, 217, 7, 226, 217, 240)
      gradient.addColorStop(0, i ? '#fff0aa' : '#bdfff1')
      gradient.addColorStop(0.54, i ? '#ff9b48' : '#46bdcc')
      gradient.addColorStop(1, i ? '#8f3345' : '#1b4565')
      g.fillStyle = gradient
      g.fillRect(0, 0, w, h)
      fill('#3013318a', 0, 0, w, 66)
      fill('#391e39b5', 0, 309, w, 67)
      for (let j = 0; j < 14; j++) {
        fill(i ? '#a92f3b8f' : '#0e415f9f', j * 6, 0, 2 + r() * 13, h)
        fill(i ? '#84264299' : '#153759bf', w - j * 5, 0, 3 + r() * 13, h)
      }
      for (let j = 0; j < 10; j++) fill('#32162e88', 104 + j * 9, 262 + r() * 33, 8, 66)
      const x = i ? 275 : 185
      fill('#332035', x - 3, 216, 6, 101)
      fill('#392131', x - 31, 303, 62, 10)
      g.beginPath()
      g.moveTo(x - 26, 163)
      g.lineTo(x + 26, 163)
      g.lineTo(x + 51, 220)
      g.lineTo(x - 51, 220)
      g.closePath()
      g.fillStyle = i ? '#ffefaf' : '#ddfff3'
      g.fill()
      fill('#fffbea', x - 46, 217, 92, 5)
    })
  for (let i = 0; i < 4; i++)
    tile('sample' + i, 1024 + i * 170, 3590, 170, 244, () => {
      const rr = random(i + 16)
      fill(['#efa465', '#83c2ba', '#cf8f84', '#cfa357'][i], 0, 0, 170, 244)
      g.fillStyle = '#ffeabb'
      g.beginPath()
      g.arc(38 + rr() * 90, 80, 25, 0, Math.PI * 2)
      g.fill()
      for (let j = 0; j < 15; j++) {
        const y = 80 + rr() * 101
        fill(j % 3 ? '#394053' : '#744052', j * 13, y, 23, 180)
        for (let k = 0; k < 5; k++) fill('#db985a', j * 13 + 3, y + k * 12 + 4, 5, 4)
      }
      fill('#263548', 0, 187, 170, 62)
      for (let k = 0; k < 17; k++) fill('#d29b74', rr() * 166, 196 + rr() * 46, rr() * 38, 3)
    })
  tile('drop', 1720, 3590, 320, 100, () => {
    fill('#dcc6a4', 0, 0, 320, 100)
    text('菲 林 回 收', 160, 54, 58, '#51231e', 285)
  })
  // Use the free strip below the street plaques for the hotel's weathered enamel.
  tile('hotel', 0, 3591, 1016, 258, (w, h) => {
    fill('#6a1926', 0, 0, w, h)
    border('#ffb063', w, h, 5, 11)
    border('#db7956', w, h, 2, 20)
    for (const [j, c] of [...'美安旅館'].entries()) text(c, 151 + 238 * j, 101, 157, '#ffe0a0', 192)
    text('M E I   O N      H O T E L', 508, 212, 37, '#ffbd75', 852)
    weather(g, w, h, 3, random(507))
  })
  tile('hotelBlade', 3462, 3736, 170, 351, (w, h) => {
    fill('#184443', 0, 0, w, h)
    border('#f09451', w, h, 5, 9)
    text('旅', 85, 83, 127, '#ffebae', 137)
    text('館', 85, 213, 127, '#ffebae', 137)
    text('24 H', 85, 306, 41, '#ffbb77', 137)
    weather(g, w, h, 6, random(170))
  })
  tile('hotelEntry', 1720, 3702, 320, 64, () => {
    fill('#15413c', 0, 0, 320, 64)
    text('入口  ·  ENTRANCE', 160, 33, 32, '#ffdfa1', 300)
  })
  tile('hotelNight', 1720, 3770, 320, 98, () => {
    fill('#6f242b', 0, 0, 320, 98)
    text('夜 間 接 待', 160, 51, 55, '#ffe4af', 301)
  })
  tile('white', 3500, 3600, 128, 128, () => {})
  customize?.({ g, tile, fill, border, text })
  const texture = new T.CanvasTexture(g.canvas)
  texture.anisotropy = 4
  return { rects, texture }
}
