import * as T from 'three'
const colors = new Map()
function rgb(hex) {
  if (!colors.has(hex)) {
    const v = parseInt(hex, 16)
    colors.set(hex, [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255])
  }
  return colors.get(hex)
}
export function builder(rects) {
  const batches = new Map()
  let batch
  function layer(name) {
    if (!batches.has(name)) batches.set(name, { p: [], uv: [], ink: [], ids: [] })
    batch = batches.get(name)
  }
  function quad(a, b, c, d, col, tex = 'white', glow = 0) {
    const { p, uv, ink, ids } = batch,
      i = p.length / 3
    p.push(...a, ...b, ...c, ...d)
    const [l, f, r, t] = rects[tex]
    uv.push(l, f, r, f, r, t, l, t)
    const [x, y, z] = rgb(col)
    for (let j = 0; j < 4; j++) ink.push(x, y, z, glow)
    ids.push(i, i + 1, i + 2)
    if (a !== d) ids.push(i, i + 2, i + 3)
  }
  function frame(x, z, u = 1, v = 0) {
    const p = (a, b, c) => [x + a * u - c * v, b, z + a * v + c * u]
    function panel(a, b, c, w, h, col, tex, glow) {
      quad(
        p(a - w / 2, b - h / 2, c),
        p(a + w / 2, b - h / 2, c),
        p(a + w / 2, b + h / 2, c),
        p(a - w / 2, b + h / 2, c),
        col,
        tex,
        glow,
      )
    }
    function blade(a, b, c, w, h, tex, glow = 0, side = 1) {
      w *= side
      quad(
        p(a, b - h / 2, c + w / 2),
        p(a, b - h / 2, c - w / 2),
        p(a, b + h / 2, c - w / 2),
        p(a, b + h / 2, c + w / 2),
        'ffffff',
        tex,
        glow,
      )
    }
    function box(a, b, c, w, h, d, col, glow = 0) {
      let left = a - w / 2,
        right = a + w / 2,
        bot = b - h / 2,
        top = b + h / 2,
        front = c + d / 2,
        back = c - d / 2
      const A = p(left, bot, front),
        B = p(right, bot, front),
        C = p(right, top, front),
        D = p(left, top, front)
      const E = p(left, bot, back),
        F = p(right, bot, back),
        G = p(right, top, back),
        H = p(left, top, back)
      quad(A, B, C, D, col, 'white', glow)
      quad(F, E, H, G, col, 'white', glow)
      quad(B, F, G, C, col, 'white', glow)
      quad(E, A, D, H, col, 'white', glow)
      quad(D, C, G, H, col, 'white', glow)
      quad(E, F, B, A, col, 'white', glow)
    }
    return { p, panel, box, blade }
  }
  function cable(a, b, r, sag = 0, col = '211c2c', steps = 12, n = 5, glow = 0) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const right = new T.Vector3(Math.abs(dir.y) > 0.9 ? 1 : 0, Math.abs(dir.y) > 0.9 ? 0 : 1, 0)
      .cross(dir)
      .normalize()
    const up = dir.clone().cross(right)
    let last
    for (let j = 0; j <= steps; j++) {
      const f = j / steps,
        center = new T.Vector3(...a).lerp(new T.Vector3(...b), f)
      center.y -= sag * 4 * f * (1 - f)
      const loop = Array.from({ length: n }, (_, k) => {
        const t = (Math.PI * 2 * k) / n
        return center
          .clone()
          .addScaledVector(right, r * Math.cos(t))
          .addScaledVector(up, r * Math.sin(t))
          .toArray()
      })
      if (last)
        for (let k = 0; k < n; k++) {
          const next = (k + 1) % n
          quad(last[k], last[next], loop[next], loop[k], col, 'white', glow)
        }
      last = loop
    }
  }
  function cap(ring, holes, y, color) {
    const vectors = (r) => r.map(([x, z]) => new T.Vector2(x, z))
    const tris = T.ShapeUtils.triangulateShape(vectors(ring), holes.map(vectors))
    const flat = [...ring, ...holes.flat()].map(([x, z]) => [x, y, z])
    for (const [i, j, k] of tris) {
      const { p, uv, ink, ids } = batch,
        idx = p.length / 3
      for (const n of [k, j, i]) {
        p.push(...flat[n])
        ink.push(...rgb(color), 0)
        uv.push(...rects.white.slice(0, 2))
      }
      ids.push(idx, idx + 1, idx + 2)
    }
  }
  function finish() {
    return [...batches].map(([name, data]) => {
      const g = new T.BufferGeometry()
      for (const [attr, key, size] of [
        ['position', 'p', 3],
        ['uv', 'uv', 2],
        ['ink', 'ink', 4],
      ]) {
        g.setAttribute(attr, new T.Float32BufferAttribute(data[key], size))
        data[key] = null
      }
      g.setIndex(data.ids)
      data.ids = null
      g.computeVertexNormals()
      const normal = g.attributes.normal
      for (let i = 0; i < normal.count; i++) {
        if (!normal.getX(i) && !normal.getY(i) && !normal.getZ(i)) normal.setXYZ(i, 0, 1, 0)
      }
      g.computeBoundingSphere()
      g.name = name
      return g
    })
  }
  return { layer, quad, frame, cable, cap, finish }
}
