import * as T from 'three'

// The same viewing metric drives the material transition and geometry culling.
// Keep the original index buffer for GLB export, ray tests and the static shadow pass.
export const mergeDistance = 46
export function viewScale(fov) {
  return T.MathUtils.clamp(Math.tan(T.MathUtils.degToRad(fov * 0.5)) / 0.65, 0.34, 1.6)
}
export function localDetail(geometry) {
  const position = geometry.attributes.position,
    source = geometry.index.array
  const groups = new Map(),
    p = new T.Vector3()
  for (let i = 0; i < source.length; i += 3) {
    p.fromBufferAttribute(position, source[i])
    const key = [p.x, p.y, p.z].map((v) => Math.floor(v / 12)).join('/')
    if (!groups.has(key)) groups.set(key, { bounds: new T.Box3(), indices: [], visible: false })
    const cell = groups.get(key)
    for (let j = 0; j < 3; j++) {
      cell.indices.push(source[i + j])
      cell.bounds.expandByPoint(p.fromBufferAttribute(position, source[i + j]))
    }
  }
  const cells = [...groups.values()]
  const draw = new T.BufferGeometry()
  for (const key in geometry.attributes) draw.setAttribute(key, geometry.attributes[key])
  draw.setIndex(
    new T.BufferAttribute(new source.constructor(source.length), 1).setUsage(T.DynamicDrawUsage),
  )
  draw.boundingSphere = geometry.boundingSphere
  draw.setDrawRange(0, 0)
  function update(eye, scale) {
    let changed = false
    for (const cell of cells) {
      const visible = cell.bounds.distanceToPoint(eye) * scale < mergeDistance + 1
      if (visible !== cell.visible) {
        cell.visible = visible
        changed = true
      }
    }
    if (changed) {
      let count = 0
      for (const cell of cells)
        if (cell.visible) {
          draw.index.array.set(cell.indices, count)
          count += cell.indices.length
        }
      draw.setDrawRange(0, count)
      if (count) {
        draw.index.clearUpdateRanges()
        draw.index.addUpdateRange(0, count)
        draw.index.needsUpdate = true
      }
    }
  }
  return { draw, update }
}
