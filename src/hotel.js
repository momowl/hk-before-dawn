// Centre of the hinged grille in world coordinates. The building wall is at z ≈ -7.08.
// The opening, the street-facing tile returns and the playable threshold all meet here.
export const gate = { x: -8.97, z: -7.36, half: 0.68, head: 2.53 }

export function hotelWall({ panel }, w, bottom, top, colour, a) {
  const l = a - gate.half,
    r = a + gate.half
  panel(l / 2, (top + bottom) / 2, 0, l, top - bottom, colour)
  panel((r + w) / 2, (top + bottom) / 2, 0, w - r, top - bottom, colour)
  panel(a, (top + gate.head) / 2, 0, r - l, top - gate.head, colour)
}

// Occupy the entire former shop bay. All these surfaces use the street shader,
// baked sun, rain stains, illuminated sign atlas and the same local axes as the shops.
export function hotelShop(pen, F, x, w, a, tiles, trim) {
  const { box, panel, p, blade } = F
  const left = x - w / 2,
    right = x + w / 2
  const ink = '2c2230',
    bronze = 'ab7752',
    jade = '295254',
    ivory = 'dbcab3'
  // The shop window and the neighbouring shop share the same continuous lintel.
  box(x, 2.716, 0.102, w, 0.416, 0.314, ink)
  box(x, 2.816, 0.291, w, 0.174, 0.22, jade)
  box(x, 2.91, 0.392, w, 0.048, 0.49, bronze)
  box(x, 3.4, 0.43, w - 0.12, 0.98, 0.54, '241b2d')
  panel(x, 3.4, 0.709, w - 0.25, 0.89, 'ffffff', 'hotel', 0.85)
  // Stone piers flank the recessed door. The far pier contains the night hatch.
  for (const [lo, hi] of [
    [left, a - gate.half],
    [a + gate.half, right],
  ]) {
    const mid = (lo + hi) / 2,
      span = hi - lo
    box(mid, 1.318, 0.102, span, 2.47, 0.233, jade)
    box(mid, 0.236, 0.128, span, 0.239, 0.297, ink)
    const n = Math.round(span / 0.145)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 15; j++) {
        const u = lo + ((i + 0.5) * span) / n
        if (u > a + 0.929 && u < right - 0.36 && j >= 4 && j <= 12) continue
        const colour = (i + 3 * j) % 13 === 4 ? trim : tiles[(j + i * 5) % tiles.length]
        panel(u, 0.425 + j * 0.145, 0.222, span / n - 0.005, 0.138, colour)
      }
    box(mid, 1.064, 0.235, span, 0.047, 0.049, bronze)
    box(mid, 2.493, 0.226, span, 0.074, 0.073, ink)
  }
  for (const k of [-1, 1]) {
    const u = a + k * gate.half
    box(u, 1.345, -0.035, 0.104, 2.418, 0.61, ink)
    box(u - k * 0.044, 1.34, 0.205, 0.026, 2.406, 0.09, bronze)
    box(u + k * 0.16, 2.058, 0.268, 0.125, 0.341, 0.124, ink)
    box(u + k * 0.16, 2.058, 0.341, 0.09, 0.262, 0.038, 'ffd594', 1.31)
    for (let i = -1; i <= 1; i++)
      box(u + k * 0.16, 2.058 + i * 0.095, 0.369, 0.119, 0.011, 0.025, bronze)
  }
  box(a, 0.132, -0.103, 1.325, 0.043, 0.711, '796661')
  for (let j = 0; j < 3; j++) box(a, 0.157, 0.19 - j * 0.072, 1.27, 0.007, 0.018, bronze)
  box(a, 2.478, -0.041, 1.36, 0.141, 0.61, ink)
  box(a, 2.489, 0.147, 1.182, 0.042, 0.103, 'ffda92', 1.17)
  box(a, 2.69, 0.295, 1.36, 0.269, 0.109, ink)
  panel(a, 2.686, 0.353, 1.297, 0.221, 'ffffff', 'hotelEntry', 0.97)
  // Ribbed glass, a cast bronze counter, security grille and a bell pull.
  const hatch = (a + 1.01 + right - 0.438) / 2
  box(hatch, 1.613, 0.228, 1.215, 1.38, 0.119, ink)
  panel(hatch, 1.616, 0.291, 1.147, 1.251, 'feb785', 'w1', 0.58)
  for (let j = -5; j <= 5; j++)
    box(hatch + j * 0.1, 1.628, 0.317, 0.019, 1.234, 0.038, j % 2 ? bronze : ink)
  for (const h of [1.15, 2.056, 2.291]) box(hatch, h, 0.316, 1.219, 0.052, 0.101, ink)
  box(hatch, 0.989, 0.346, 1.304, 0.077, 0.447, bronze)
  box(hatch, 1.043, 0.337, 1.261, 0.033, 0.435, ivory)
  box(hatch + 0.14, 1.56, 0.342, 0.631, 0.278, 0.041, '692b30')
  panel(hatch + 0.14, 1.56, 0.365, 0.598, 0.252, 'ffffff', 'hotelNight', 0.84)
  box(a + 0.836, 1.365, 0.28, 0.12, 0.269, 0.09, ink)
  box(a + 0.836, 1.358, 0.339, 0.074, 0.079, 0.049, bronze)
  // A short perpendicular sign can be read along the pavement in either direction.
  const arm = right - 0.395
  for (const h of [2.68, 3.89]) {
    box(arm, h, 0.944, 0.075, 0.071, 1.55, ink)
    pen.cable(p(arm, h, 0.46), p(arm, h + 0.364, 1.58), 0.016, 0, bronze, 1)
  }
  box(arm, 3.306, 1.323, 0.193, 1.587, 0.721, ink)
  for (const side of [-1, 1])
    blade(arm + side * 0.099, 3.306, 1.323, 0.679, 1.533, 'hotelBlade', 1.06, side)
  box(arm, 3.306, 1.69, 0.081, 1.504, 0.017, 'ff8545', 1.12)
}
