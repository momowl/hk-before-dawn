import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const vec = (p) => new T.Vector3(...p)
export const rgb = (hex) => [16, 8, 0].map((shift) => ((parseInt(hex, 16) >> shift) & 255) / 255)
export const tau = Math.PI * 2
export const clamp = T.MathUtils.clamp

// A small indexed mesh format for the CC0 control surfaces. Morph targets
// are kept in the same vertex order, so knuckles and paint bend together.
export async function readMesh(url) {
  const data = await (await fetch(url)).arrayBuffer()
  const [count, indices, shapes] = new Uint32Array(data, 0, 3)
  let ptr = 12
  const poses = Array.from({ length: shapes }, () => {
    const xyz = Float32Array.from(new Int16Array(data, ptr, count * 3), (n) => n / 4000)
    ptr += count * 6
    return xyz
  })
  const triangles = new Uint16Array(data, ptr, indices)
  ptr += indices * 2
  const info = new Uint8Array(data, ptr, count * 3)
  function mesh() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(poses[0].slice(), 3))
    g.setIndex(new T.BufferAttribute(triangles, 1))
    g.computeVertexNormals()
    return g
  }
  return { mesh, poses, info, count }
}

// Deliberate shadow shapes, a cool reflected bounce and a narrow warm key.
// Colour work lives on the surface even when the head or the wrist rotates.
export function ink(dawn, skin = null) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { dawn, ...skin?.uniforms },
    vertexShader: `
     attribute vec3 dye;
     ${skin?.varyings || ''} ${skin ? 'attribute vec3 bindPose;' : ''}
     varying vec3 hue,n,v,local;
     void main(){
       hue=dye;local=position;
       ${skin ? 'rest=bindPose;' : ''}
       n=normalMatrix*normal;
       vec4 p=modelViewMatrix*vec4(position,1.);
       v=-p.xyz;
       gl_Position=projectionMatrix*p;
     }
   `,
    fragmentShader: `
     uniform float dawn;
     varying vec3 hue,n,v,local;
     float noise(vec2 p){return fract(52.982*fract(dot(floor(p),vec2(.06711056,.00583715))));}
     ${skin?.varyings || ''} ${skin?.shader || ''}
     void main(){
       vec3 N=normalize(n);
       vec3 pigment=${skin ? 'imprint(hue)' : 'hue'};
       vec3 worldN=(vec4(N,0.)*viewMatrix).xyz;
       vec3 key=normalize(vec3(-.98,.49,.236));
       float sun=dot(worldN,key);
       float light=sun*.91+N.y*.08+N.z*.052;
       float plane=smoothstep(.093,.263,light);
       float thin=smoothstep(.59,.84,light);
       vec3 tint=mix(vec3(.59,.75,.92),vec3(1.012,.911,.835),dawn);
       vec3 shade=pigment*vec3(.585,.525,.662)+vec3(.047,.024,.075);
       vec3 lit=pigment*tint;
       vec3 col=mix(shade,lit,.51*plane+.49*smoothstep(-.55,.72,light));
       float edge=abs(dot(normalize(v),N));
       float rim=(1.-smoothstep(.06,.41,edge))*smoothstep(.05,.68,sun);
       col+=pigment*thin*.081+rim*mix(vec3(.205,.313,.412),vec3(.488,.268,.126),dawn);
       col+=vec3(.033,.127,.151)*smoothstep(.62,.97,dot(worldN,normalize(vec3(.92,-.24,.42))));
       col*=.27+.73*smoothstep(.037,.137,edge);
       float tooth=noise((local.xy+local.z*.31)*vec2(226.,511.));
       col+=.037*(tooth-.5);
       gl_FragColor=vec4(col,0.);
     }
   `,
  })
}
export function paint(parent, material) {
  const parts = []
  let vertices = 0
  function add(g, tone) {
    g.deleteAttribute('uv')
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
    if (!g.attributes.normal) g.computeVertexNormals()
    const a = g.attributes.position
    if (tone) {
      const col = new Float32Array(a.count * 3),
        c = typeof tone === 'string' ? rgb(tone) : null
      for (let i = 0; i < a.count; i++) col.set(c || tone(a.getX(i), a.getY(i), a.getZ(i), i), 3 * i)
      g.setAttribute('dye', new T.BufferAttribute(col, 3))
    }
    vertices += g.attributes.position.count
    parts.push(g)
    return g
  }
  function oval(p, size, c, r = [0, 0, 0], steps = 20) {
    return add(
      new T.SphereGeometry(1, steps, Math.ceil(steps * 0.68))
        .scale(...size)
        .applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)))
        .translate(...p),
      c,
    )
  }
  function block(p, size, c, r = [0, 0, 0]) {
    add(
      new T.BoxGeometry(...size)
        .applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)))
        .translate(...p),
      c,
    )
  }
  function surface(N, M, point, c) {
    const xyz = [],
      indices = []
    for (let j = 0; j <= M; j++)
      for (let i = 0; i < N; i++) {
        const a = i + j * N,
          b = ((i + 1) % N) + j * N
        if (j < M) indices.push(a, b, b + N, a, b + N, a + N)
        xyz.push(...point(i / N, j / M, j, i))
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setIndex(indices)
    return add(g, c)
  }
  // Ring entries are [height, half width, half depth, x, z].
  function rings(rows, c, fold = 0, N = 36) {
    return surface(
      N,
      rows.length - 1,
      (u, t, j) => {
        const [y, w, d, x = 0, z = 0] = rows[j],
          phi = u * tau
        const s = 1 + fold * (0.6 * Math.sin(phi * 7 + t * 7) + 0.38 * Math.cos(phi * 12 - t * 9))
        return [x + w * Math.sin(phi) * s, y, z + d * Math.cos(phi) * s]
      },
      c,
    )
  }
  // Variable section swept along a hand-drawn centreline. Used for locks,
  // lapels, lashes, piping and individual brush lines in space.
  function stroke(path, radii, c, flatten = 1, guide = [0, 0, 1], sides = 9) {
    const crv = new T.CatmullRomCurve3(path.map(vec))
    const S = Math.max(9, path.length * 4),
      points = crv.getPoints(S)
    const radiiAt = Array.isArray(radii) ? radii : [radii, radii]
    const tangent = points.map((_, k) =>
      points[Math.min(k + 1, S)]
        .clone()
        .sub(points[Math.max(0, k - 1)])
        .normalize(),
    )
    let across
    const dir = tangent.map((Tan) => {
      let ax = Tan.clone().cross(vec(guide))
      if (ax.lengthSq() < 0.001) ax = Tan.clone().cross(vec([1, 0, 0]))
      ax.normalize()
      if (across && across.dot(ax) < 0) ax.negate()
      across = ax
      return [ax, Tan.clone().cross(ax).normalize()]
    })
    return surface(
      sides,
      S,
      (u, t, j) => {
        const q = t * (radiiAt.length - 1),
          i = Math.min(Math.floor(q), radiiAt.length - 2)
        const r = T.MathUtils.lerp(radiiAt[i], radiiAt[i + 1], q - i)
        return points[j]
          .clone()
          .addScaledVector(dir[j][0], r * Math.cos(tau * u))
          .addScaledVector(dir[j][1], r * flatten * Math.sin(tau * u))
          .toArray()
      },
      c,
    )
  }
  function finish() {
    if (!parts.length) return
    const merged = mergeGeometries(parts)
    const mesh = new T.Mesh(merged, material)
    parent.add(mesh)
    vertices = 0
    parts.length = 0
    return mesh
  }
  return { add, oval, block, surface, rings, stroke, finish, count: () => vertices }
}
