import * as T from 'three'
import { random } from './art.js'

// Four orthographic light maps in metres. Draw onto the actual windows,
// plaster, reveals and air conditioners. No free-standing advertising quads.
// The two street elevations have opposite reading directions.
const pink = '#ff327e',
  ice = '#50edff',
  lime = '#d5ffb0',
  blue = '#738bff',
  peach = '#ff8f90'
const size = 256,
  row = 64
export function projections(mobile, whampoa) {
  const pixels = mobile ? 7 : 12
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = (whampoa ? size : 128) * pixels
  const g = canvas.getContext('2d'),
    rand = random(1957)
  g.scale(pixels, pixels)
  g.fillStyle = 'black'
  g.fillRect(0, 0, size, size)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.globalCompositeOperation = 'lighter'
  function line(c, w, points) {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    for (const [x, y] of points) g.lineTo(x, y)
    g.stroke()
  }
  function mark(c, w, x, y, a, b) {
    g.strokeStyle = c
    g.lineWidth = w
    g.strokeRect(x, y, a, b)
  }
  function label(s, x, y, h, max, c, outline = false) {
    g.font = '800 ' + h * 10 + 'px "Arial Black","PingFang HK","Noto Sans CJK TC",sans-serif'
    g.save()
    g.translate(x, y)
    g.scale(0.1, 0.1)
    if (outline) {
      g.lineWidth = Math.max(1.2, h * 0.39)
      g.strokeStyle = c
      g.strokeText(s, 0, 0, max * 10)
    } else {
      g.fillStyle = c
      g.fillText(s, 0, 0, max * 10)
    }
    g.restore()
  }
  function at(band, u, y, draw) {
    g.save()
    g.beginPath()
    g.rect(0, band * row, size, row)
    g.clip()
    const x = !whampoa ? 64 + u : band === 0 ? 224 - u : band === 1 ? u + 32 : u + 128
    g.translate(x, (band + 1) * row - y)
    draw()
    g.restore()
  }
  // Individual cells vary in colour, wear and current. The cyan return
  // zigzags along a concrete rib like the surround of the rotating twin fish.
  function spine(band, u, base, h, width = 1.55, colour = pink) {
    at(band, u, base, () => {
      const count = Math.round(h / 0.9),
        step = h / count
      const trace = []
      for (let j = 0; j < count; j++) {
        const y = -step * (j + 1)
        const c = [ice, blue, colour, lime, colour, ice][j % 6]
        g.globalAlpha = rand() < 0.095 ? 0.14 : 0.85
        mark(c, 0.105, -width * 0.5, y, width, 0.86 * step)
        if (j % 3 !== 1) mark(c, 0.067, -width * 0.28, y + 0.09, width * 0.56, step * 0.6)
        if (j % 4 === 1)
          line(colour, 0.13, [
            [-width * 0.5, y],
            [width * 0.5, y + step * 0.85],
          ])
        trace.push([width * 0.5 + 0.35 + (j % 2) * 0.45, y])
      }
      g.globalAlpha = 0.94
      line(ice, 0.155, trace)
      for (const s of [-1, 1])
        line(s === 1 ? colour : ice, 0.15, [
          [s * width * 0.57, 0],
          [s * width * 0.57, -h],
        ])
      line(colour, 0.28, [
        [-width * 0.78, -h * 0.25],
        [-width * 0.78, -h],
        [-width * 0.22, -h - 0.5],
      ])
    })
  }
  function name(band, u, y, letters, c, scale = 2.9) {
    at(band, u, y, () => {
      const h = letters.length * scale * 1.18
      line(ice, 0.13, [
        [scale * 0.65, -h],
        [scale * 0.65, -0.33],
        [scale * 0.4, 0],
        [-scale * 0.7, 0],
      ])
      for (const [i, glyph] of [...letters].entries())
        label(
          glyph,
          0,
          -h + (i + 0.48) * scale * 1.18,
          scale,
          scale * 1.05,
          i === 1 ? peach : c,
          scale > 3.3,
        )
      for (let j = 0; j < 6; j++)
        line(c, 0.085, [
          [-scale * 0.65, -h + 0.38 * j],
          [-scale * 0.46, -h + 0.38 * j],
        ])
    })
  }
  function ribbon(band, u, y, length, c, caption = '') {
    at(band, u, y, () => {
      const w = length / 2
      for (let j = 0; j < 3; j++) {
        const a = 0.31 * j
        line(j === 1 ? ice : c, 0.145, [
          [-w, -a],
          [-w * 0.5, -a],
          [-w * 0.5 + 1.23, -1.23 - a],
          [w * 0.35, -1.23 - a],
          [w * 0.35 + 0.64, -1.87 - a],
          [w, -1.87 - a],
        ])
      }
      for (let j = 0; j < 9; j++)
        line(c, 0.22, [
          [w - 4 + j * 0.43, -1.34],
          [w - 3.53 + j * 0.43, -0.49],
        ])
      if (caption) label(caption, 0, -3.43, 2.24, length * 0.86, c)
    })
  }
  // Layered petal and ray marks share the same phosphors as the fish.
  function blossom(band, u, y, r) {
    at(band, u, y, () => {
      for (let j = 0; j < 8; j++) {
        g.rotate(Math.PI / 4)
        for (const k of [1, 0.78]) {
          g.strokeStyle = k === 1 ? pink : ice
          g.lineWidth = k === 1 ? 0.22 : 0.1
          g.beginPath()
          g.moveTo(0, 0)
          g.bezierCurveTo(-r * 0.55, -r * 0.43, -r * 0.19, -r * 0.95, 0, -r * k)
          g.bezierCurveTo(r * 0.23, -r * 0.95, r * 0.5, -r * 0.36, 0, 0)
          g.stroke()
        }
      }
      for (let j = 0; j < 5; j++) {
        const off = r + 0.34 + j * 0.28
        for (const s of [-1, 1])
          line(j % 2 ? ice : pink, 0.12, [
            [s * off, 0],
            [s * off, s * off],
            [s * (off - 2.1), s * off],
          ])
      }
    })
  }
  function tide(band, u, y, w) {
    at(band, u, y, () => {
      for (let i = 0; i < 6; i++) {
        const points = []
        for (let j = 0; j <= 80; j++) {
          const t = j / 80
          points.push([
            (t - 0.5) * w,
            -0.43 * i - 1.42 * Math.sin(10 * t + 0.19 * i) - 0.61 * Math.cos(15 * t),
          ])
        }
        line(i % 3 === 2 ? ice : pink, i === 2 ? 0.28 : 0.16, points)
      }
    })
  }

  if (!whampoa) {
    // Mei On's painted signs stay dominant. Echo the festival on a few
    // masonry bays only, keeping the clear view between the two bedrooms.
    spine(0, -26, 6, 15, 0.75)
    tide(0, -18.1, 12, 10.8)
    name(0, 11.7, 8.6, '潮汐祭', pink, 1.22)
    ribbon(0, 28.5, 6.5, 13, ice)
    blossom(0, 26.5, 15.4, 2.32)
    spine(1, 14.6, 8, 12, 0.72, peach)
    name(1, 22.6, 9.2, '夢遊', ice, 1.72)
    ribbon(1, -13.5, 11.5, 10, pink)
    tide(1, -28.6, 9.3, 15)
    spine(1, -36.6, 11.6, 11.3, 0.68)
  } else {
    // Kam Tao Court. Two continuing vertical banks and an open registration
    // frame hold the turning motif between them, across the recessed light well.
    spine(0, 143.02, 7.3, 37.7, 1.24)
    spine(0, 140.86, 30.3, 14.8, 0.84, peach)
    spine(0, 131.86, 8.2, 26.5, 0.93, blue)
    name(0, 134.5, 29.7, '潮汐祭', pink, 2.52)
    ribbon(0, 137.3, 6.35, 22, pink)
    at(0, 137.38, 19.7, () => {
      for (const s of [-1, 1])
        for (const j of [-1, 1]) {
          for (const k of [0, 0.35])
            line(k ? ice : pink, 0.14, [
              [s * (8.65 + k), j * 5.2],
              [s * (8.65 + k), j * (8.84 + k)],
              [s * 4.24, j * (8.84 + k)],
            ])
        }
      label('T I D E', -3.8, 9.88, 0.75, 3.04, ice)
      label('0 7', 3.8, 9.88, 0.75, 2.1, ice)
    })

    // From the row of shops up to the roof. Leave quiet stacks
    // between dense displays so that the windows remain readable at dawn.
    for (const [z, y, h, w] of [
      [10, 7, 22, 1.1],
      [48.5, 21, 23, 2],
      [91.5, 8, 33, 1.28],
      [160, 14, 28, 1.07],
      [188, 5, 22, 1.27],
    ])
      spine(0, z, y, h, w)
    name(0, 14.5, 17, '映畫', pink, 3.3)
    tide(0, 44.4, 14, 22)
    blossom(0, 87.4, 20.6, 5.07)
    name(0, 85.3, 29.5, '春天', peach, 3.35)
    ribbon(0, 89, 6.2, 24, ice)
    at(0, 92.15, 9.7, () => label('06:17', 0, 0, 1.25, 4.02, ice))
    tide(0, 161.8, 11, 21)
    ribbon(0, 162.3, 29.5, 20, pink, 'AFTER  RAIN')
    name(0, 183.2, 21.1, '光島', ice, 4)
    for (const [z, y, h, w] of [
      [8, 8, 30, 1.6],
      [52, 13, 23, 1.08],
      [89.5, 17, 28, 1.24],
      [96.9, 9, 19, 0.9],
      [132.7, 16, 24, 1.53],
      [164.6, 7, 27, 1],
      [184.8, 20, 25, 2.05],
    ])
      spine(1, z, y, h, w)
    blossom(1, 16.4, 27.4, 5.7)
    ribbon(1, 47.7, 8, 25, pink, 'S I G N A L')
    name(1, 44.6, 21.4, '南港', ice, 3.88)
    tide(1, 92, 12, 25)
    name(1, 97.4, 30.8, '渡海線', pink, 3.1)
    ribbon(1, 130.8, 7, 21, ice, '港 口  8 1')
    name(1, 127.6, 18.6, '星港電訊', peach, 2.96)
    blossom(1, 168.2, 18, 4.2)
    tide(1, 186.8, 11.6, 19)
    // Cross streets, flank walls and glimpses through the gaps between towers.
    for (const [x, y, h, w] of [
      [-71, 11, 35, 1.8],
      [-46, 26, 18, 1.5],
      [-27.6, 9, 24, 1.6],
      [22.6, 6, 24, 1.1],
      [37.2, 24, 19, 2],
      [66, 12, 34, 1.52],
      [103, 8, 15, 1.34],
    ])
      spine(2, x, y, h, w)
    ribbon(2, -29, 33.2, 21, pink, 'PULSE')
    tide(2, -54, 13.8, 34)
    blossom(2, 50, 15.6, 5.06)
    ribbon(2, 25.6, 9.2, 21, pink)
    name(2, 29.1, 25, '紅磡', ice, 3.21)
    // Harbourfront in the far haze. Broad strokes survive the fog, fine ones dissolve.
    for (const x of [-45, 43, 83]) {
      at(3, x, 32, () => {
        for (const j of [0, 1, 2])
          mark(j === 1 ? ice : pink, 0.42, -10 - j, -12 - j, 20 + 2 * j, 23 + 2 * j)
      })
      spine(3, x - 9, 5, 46, 2.55)
      blossom(3, x, 31, 7.9)
      ribbon(3, x, 10.5, 35, pink, 'N  /  0 7')
      tide(3, x, 54, 34)
    }
    for (const band of [0, 1]) {
      for (const z of [11, 36, 87, 108, 137, 158, 186]) {
        at(band, z, 3.86, () => {
          for (let i = 0; i < 27; i++) {
            if (rand() < 0.2) continue
            const x = i * 0.41 - 5.41
            line(i % 7 < 2 ? pink : i % 7 < 5 ? ice : lime, 0.14, [
              [x, 0],
              [x + 0.26, -0.18],
            ])
          }
        })
      }
    }
  }
  const tex = new T.CanvasTexture(canvas)
  tex.flipY = false
  tex.anisotropy = 2
  return tex
}

// World coordinates keep projections registered to concrete even when detail
// cells change, the camera moves, or the wet road renders its reflected view.
export const projectionShader = `
uniform sampler2D lightMapCity;
uniform vec2 tideAngle;
uniform vec3 tideCentre;
uniform float lightTime;
vec3 illuminate(vec3 p,vec3 n,float d,vec3 colour){
  #ifdef WHAMPOA
  if(abs(n.y)>.96 || p.y<3.61 || abs(p.x)<14.54) return colour;
  vec2 m;
  float gain=1.;
  if(p.z< -65. && p.y>30. && p.y<93. && abs(p.x)<115.){
    m=vec2(p.x+128.,286.-p.y);
    gain=2.38;
  } else if (p.y<50. && abs(p.x)<112. && p.z> -30. && p.z<261.) {
    if(abs(n.z)>.73 || abs(p.x)>53. || p.z>220.) {
      float shift=mod(floor((p.z+5.)/26.),3.)-1.;
      m=vec2(p.x+128.+shift*7.8,192.-p.y);
      gain=.64;
    } else {
      m=p.x<0. ? vec2(224.-p.z,64.-p.y) : vec2(p.z+32.,128.-p.y);
      gain=1.-.56*smoothstep(26.,47.,abs(p.x));
    }
  } else return colour;
  // Ignore the luminous tubing itself, but catch its moving spill on the
  // wall and on both window returns, including the recessed central bay.
  vec3 delta=p-tideCentre;
  if(abs(delta.x)<.074 && abs(delta.y)<9.55 && abs(delta.z)<9.55)return colour;
  if(abs(delta.x)<8. && abs(delta.y)<12. && abs(delta.z)<12.){
    vec2 xy=vec2(-delta.z,delta.y);
    vec2 r=abs(mat2(tideAngle.x,-tideAngle.y,tideAngle.y,tideAngle.x)*xy);
    float rim=max(r.x-5.61,r.y-6.43);
    colour+=(vec3(.36,.022,.105)*exp(-abs(rim)*.86)+vec3(.061,.027,.073)*exp(-dot(r,r)*.021))*(1.-smoothstep(1.,8.,abs(delta.x)));
  }
    gain*=.72-.33*(1.-smoothstep(6.,10.,length(delta.yz)))*(1.-smoothstep(1.,7.,abs(delta.x)));
    vec2 uv=m/256.;
  #else
    if(abs(p.x)<6.5 || abs(p.x)>43. || abs(p.z)<4.28 || abs(p.z)>18. || abs(n.z)<.73 || p.y<5.8 || p.y>23.) return colour;
    vec2 m= p.z<0. ? vec2(p.x+64.,64.-p.y) : vec2(64.-p.x,128.-p.y);
    vec2 uv=m/128.;
    float gain=.50;
  #endif
  vec3 ink=texture2D(lightMapCity,uv).rgb;
  vec3 halo=textureLod(lightMapCity,uv,3.3).rgb;
  vec3 spill=textureLod(lightMapCity,uv,5.0).rgb;
  float sweep=fract(.055*m.y+.034*m.x-lightTime/6.);
  float flux=.95+.44*exp(-abs(sweep-.5)*13.);
  float scan=1.-.14*(.5+.5*cos(m.y*30.))*(1.-smoothstep(12.,33.,d));
  vec3 light=ink*scan*1.21+halo*.68+spill*.42;
  return colour+light*gain*flux*(.94-.34*colour);
}
`
