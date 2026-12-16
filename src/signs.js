// One maintenance history per shop. A dry enamel board, an uneven acrylic
// lightbox and an ageing neon surround should not share a generic dirt mask.
export const wear = [
  0.45, 0.82, 0.98, 0.92, 0.18, 0.5, 0.62, 0.95, 0.78, 0.57, 0.83, 0.66, 0.91, 0.35, 0.64, 0.29,
]
export function weather(g, w, h, id, r) {
  const age = wear[id],
    upright = h > w
  g.save()
  g.shadowBlur = 0
  function paint(c, x, y, a, b) {
    g.fillStyle = c
    g.fillRect(x, y, a, b)
  }
  function run(x, y, width, length) {
    const grad = g.createLinearGradient(0, y, 0, y + length)
    grad.addColorStop(0, '#492029cd')
    grad.addColorStop(0.24, '#8936208f')
    grad.addColorStop(1, '#6b402000')
    paint(grad, x - width * 0.5, y, width, length)
    for (let j = 0; j < 7; j++) paint(grad, x + width * (r() - 0.5), y, r() * 2, r() * length)
  }
  g.globalAlpha = age
  const shade = g.createLinearGradient(0, 0, 0, h)
  for (const [v, c] of [
    [0, '#140d27eb'],
    [0.15, '#28203320'],
    [0.45, '#ffcf8920'],
    [0.85, '#160f2114'],
    [1, '#281523d8'],
  ])
    shade.addColorStop(v, c)
  paint(shade, 0, 0, w, h)
  // A failed tube dims one section. Keep the lettering readable.
  if ([1, 3, 7, 10, 12].includes(id)) {
    const length = upright ? h : w
    const t = id % 2 ? 0.7 : 0.29
    const strip = g.createLinearGradient(0, 0, upright ? 0 : w, upright ? h : 0)
    strip.addColorStop(t - 0.21, '#22132800')
    strip.addColorStop(t - 0.06, '#170f29aa')
    strip.addColorStop(t + 0.08, '#22132ab9')
    strip.addColorStop(t + 0.2, '#28162f00')
    paint(strip, 0, 0, w, h)
    if (upright)
      for (let y = 42; y < h; y += 38)
        if (Math.abs(y - t * length) < 172)
          for (const x of [12, w - 12]) paint('#1f1922', x - 6, y - 5, 11, 12)
  }
  for (let j = 0; j < 35; j++) run(r() * w, 6, 1 + 10 * r() ** 3, 13 + h * 0.52 * r() ** 3)
  // Exposed primer, hairline scratches and rust mainly near folded edges.
  for (let j = 0; j < 160 * age; j++) {
    let x = r() * w,
      y = r() * h
    if (j % 3 === 0) x = (r() > 0.5 ? w - 9 : 9) + r() * 16 - 8
    else y = (r() > 0.5 ? h - 12 : 10) + r() * 18 - 9
    const m = 0.5 + r() ** 3 * 3.6
    for (let k = 0; k < 10; k++) {
      const u = x + (r() - 0.5) * m * 8,
        v = y + (r() - 0.5) * m * 4
      paint('#fad3a48a', u, v + 1, m * 2, m)
      paint(k % 2 ? '#431e20b8' : '#542822b0', u, v, m * 2, m)
    }
  }
  for (let x of [29, w - 29])
    for (let y of [27, h - 26]) {
      run(x, y, 10, 80 + r() * 130)
      for (const [radius, c] of [
        [9, '#50272199'],
        [6, '#2a1d26'],
        [4, '#d1b29a'],
      ]) {
        g.fillStyle = c
        g.beginPath()
        g.arc(x, y, radius, 0, Math.PI * 2)
        g.fill()
      }
      paint('#292129', x - 4, y, 8, 1.6)
    }
  if (!upright && age > 0.8) {
    g.translate(w * 0.86, h * 0.83)
    g.rotate(-0.09)
    paint('#d5c495', 0, 0, 84, 28)
    paint('#922f26', 3, 4, 78, 5)
    for (let j = 0; j < 16; j++) paint('#352538', 5 + r() * 68, 12, 1 + r() * 4, 9)
  }
  g.restore()
}

export function rails(pen, F, x, w, id) {
  const { p, box } = F
  const rust = wear[id] > 0.72 ? '854533' : '4d4346'
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 - 0.135)
    box(u, 3.4, 0.714, 0.048, 0.93, 0.042, rust)
    box(x, 3.4 + side * 0.45, 0.718, w - 0.18, 0.044, 0.056, side > 0 ? 'b3a58c' : rust)
    for (const t of [3.02, 3.77]) box(u, t, 0.745, 0.033, 0.034, 0.03, 'd2c29f')
  }
  if (wear[id] > 0.7) {
    const u = x + w * 0.33
    box(u, 3.927, 0.49, 0.4, 0.14, 0.32, '625354')
    for (let k = 0; k < 4; k++) box(u - 0.13 + k * 0.08, 3.93, 0.657, 0.028, 0.07, 0.015, '20172a')
    pen.cable(p(u, 3.94, 0.62), p(x + 0.47 * w, 3.63, 0.76), 0.018, 0.25, '211425', 8)
    if (id % 2) box(x - w * 0.264, 3.4, 0.742, 0.048, 0.91, 0.022, '5d413a')
  }
}
export function bladeMount(pen, F, a, y, h, l, id) {
  const { box, p } = F
  const rear = 1.88 - l * 0.5,
    front = 1.88 + l * 0.5
  const rusty = wear[id] > 0.67 ? '985236' : '4b4145'
  for (const s of [-1, 1]) {
    box(a, y + s * h * 0.5, 1.88, 0.39, 0.084, l + 0.18, rusty)
    for (const d of [rear, front]) box(a + s * 0.173, y, d, 0.035, h, 0.048, rusty)
    box(a, y + s * h * 0.41, 0.1, 0.45, 0.75, 0.16, '473338')
  }
  for (let i = 0; i < 5; i++) {
    box(a, y - 0.21 + i * 0.1, front + 0.098, 0.256, 0.038, 0.038, '211d2c')
  }
  const t = y - h * 0.41
  pen.cable(p(a, t, 0.22), p(a, t + 0.24, rear), 0.023, 0.46, '26202c', 10)
  if (wear[id] > 0.7)
    pen.cable(p(a + 0.055, t, 0.22), p(a + 0.055, t + 0.26, rear), 0.016, 0.32, '985741', 9)
}

// The photo lab still has its drop slot, strips of negatives and sample prints.
export function photoLab({ p, box, panel }, x, pen) {
  const frame = '244246',
    brass = 'd4a76e'
  const block = (u, y, d, w, h, b, c) => box(x + u, y, d, w, h, b, c)
  block(0, 0.93, 0.42, 3.14, 0.085, 0.51, '7b4939')
  block(0, 0.954, 0.687, 3.18, 0.034, 0.043, brass)
  for (const s of [-1, 1]) {
    block(s * 1.51, 1.76, 0.354, 0.067, 1.58, 0.093, frame)
    for (let j = 0; j < 2; j++) {
      const u = s * (1.25 - 0.39 * j)
      block(u, 1.29, 0.404, 0.34, 0.5, 0.053, 'ebe1c3')
      panel(x + u, 1.31, 0.435, 0.302, 0.4, 'ffffff', 'sample' + (s > 0 ? j : 2 + j), 0.46)
      block(u, 1.55, 0.44, 0.072, 0.084, 0.02, '655644')
    }
  }
  block(-0.07, 1.19, 0.48, 0.65, 0.44, 0.275, '90332b')
  block(-0.07, 1.28, 0.622, 0.47, 0.052, 0.04, '1b1725')
  block(-0.07, 1.32, 0.64, 0.5, 0.018, 0.051, brass)
  panel(x - 0.07, 1.115, 0.624, 0.469, 0.138, 'ffffff', 'drop', 0.61)
  pen.cable(p(x - 1.48, 2.37, 0.49), p(x + 1.48, 2.37, 0.49), 0.009, 0.143, '2d2325', 10)
  for (let j = 0; j < 9; j++) {
    const u = -1.18 + j * 0.292,
      y = 2.37 - 0.143 * (1 - (u / 1.48) ** 2)
    const len = [0.37, 0.48, 0.28, 0.42][j % 4]
    block(u, y - len / 2, 0.5, 0.166, len, 0.009, '371e23')
    block(u, y, 0.515, 0.041, 0.08, 0.011, brass)
    for (let k = 0; k < Math.floor(len / 0.085); k++) {
      block(u, y - 0.055 - 0.084 * k, 0.507, 0.12, 0.073, 0.006, k % 2 ? '714433' : '975537')
      for (let d of [-1, 1])
        block(u + d * 0.071, y - 0.059 - 0.084 * k, 0.509, 0.009, 0.031, 0.005, 'cdaf7a')
    }
  }
}
