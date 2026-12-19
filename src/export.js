import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
export async function exportModel(geo, texture, district = false, beacon) {
  const group = new T.Group()
  group.name = district ? 'Whampoa Garden' : 'Mei On Street'
  group.userData = {
    unit: 'metre',
    sources:
      'Data and copies © Government of the Hong Kong Special Administrative Region and relevant organisations, via Lands Department CSDI Portal https://portal.csdi.gov.hk/. Roads © OpenStreetMap contributors ODbL via OpenFreeMap / OpenMapTiles https://www.openstreetmap.org/copyright. See docs/sources.md',
  }
  const map = texture.clone()
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    map,
    roughness: 0.84,
    side: T.DoubleSide,
  })
  const animations = []
  for (const g of beacon ? [...geo, beacon.geometry] : geo) {
    const copy = new T.BufferGeometry()
    for (const key of ['position', 'uv', 'normal']) copy.setAttribute(key, g.attributes[key])
    copy.index = g.index
    const ink = g.attributes.ink
    const colors = new Float32Array(3 * ink.count)
    for (let i = 0; i < ink.count; i++)
      new T.Color()
        .fromBufferAttribute(ink, i)
        .convertSRGBToLinear()
        .toArray(colors, i * 3)
    copy.setAttribute('color', new T.BufferAttribute(colors, 3))
    const mesh = new T.Mesh(copy, mat)
    mesh.name = g.name
    if (g === beacon?.geometry) {
      mesh.material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
      beacon.pose(mesh, 0)
      animations.push(beacon.clip(mesh))
    }
    group.add(mesh)
  }
  const floor = new T.Mesh(
    new T.PlaneGeometry(450, 450),
    new T.MeshStandardMaterial({ color: 0x312d3a }),
  )
  floor.name = 'Asphalt'
  floor.rotation.x = -Math.PI / 2
  if (district) floor.position.z = 110
  group.add(floor)
  const data = await new GLTFExporter().parseAsync(group, { binary: true, animations })
  const url = URL.createObjectURL(new Blob([data], { type: 'model/gltf-binary' }))
  const a = document.createElement('a')
  a.href = url
  a.download = district ? 'Whampoa-Garden.glb' : 'Mei-On-Street.glb'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
