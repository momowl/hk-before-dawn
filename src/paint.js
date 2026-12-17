import * as T from 'three'
import { random, paper } from './art.js'

// A tile of lobed brush marks.
// Strokes crossing the edge wrap around, so a building has no visible texture border.
export function pigment() {
  const g = paper(),
    rand = random(418)
  g.fillStyle = '#807f80'
  g.fillRect(0, 0, 1024, 1024)
  function daub(x, y, w, h, a, c) {
    const corners = [
      [0, 0.2],
      [0.32, 0],
      [0.91, 0.08],
      [1, 0.18],
      [0.97, 0.76],
      [0.86, 0.93],
      [0.11, 1],
      [0.03, 0.69],
    ]
    const shape = new Path2D()
    for (const [s, t] of corners) shape.lineTo((s + rand() * 0.065) * w, (t + rand() * 0.11) * h)
    shape.closePath()
    for (let i = 0; i < 7; i++) {
      const top = rand() * h
      shape.rect((rand() - 0.71) * w * 0.26, top, w * (1 + rand() * 0.16), 0.5 + rand() * 2)
    }
    const reach = w + h + 35
    for (const u of [x, x - 1024, x + 1024])
      for (const v of [y, y - 1024, y + 1024]) {
        if (u < -reach || u > 1024 + reach || v < -reach || v > 1024 + reach) continue
        g.save()
        g.translate(u, v)
        g.rotate(a)
        g.fillStyle = c
        g.fill(shape)
        g.restore()
      }
  }
  const pigments = ['#e8945d', '#47749e', '#a55475', '#295663', '#dcb287', '#3f283e', '#ced7d5']
  for (let i = 0; i < 5300; i++) {
    const scale = i < 800 ? 1 : i < 2400 ? 0.41 : 0.16
    const x = rand() * 1024,
      y = rand() * 1024
    const vertical = rand() < 0.41
    const c = pigments[Math.floor(rand() * pigments.length)]
    daub(
      x,
      y,
      (42 + rand() * 157) * scale,
      (6 + rand() ** 2 * 101) * scale,
      (vertical ? 1.57 : 0) + (0.5 - rand()) * 0.44,
      c + (i < 800 ? 'ac' : i < 2400 ? '84' : '52'),
    )
  }
  const tex = new T.CanvasTexture(g.canvas)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

// One fixed sun depth pass for the entire static scene, in metres.
export function castSun(gl, scene, district = false) {
  const resolution = matchMedia('(pointer:coarse)').matches ? 1536 : 3072
  const depth = new T.DepthTexture(resolution, resolution)
  const rt = new T.WebGLRenderTarget(resolution, resolution, { depthTexture: depth })
  const radius = district ? 126 : 57
  const sun = new T.OrthographicCamera(-radius, radius, radius, -radius, 1, 390)
  const target = new T.Vector3(0, 18, district ? 110 : 0)
  // Rotate the same east-northeast dawn into the NW / NE street axes.
  const direction = (
    district ? new T.Vector3(-0.754, 0.53, 0.671) : new T.Vector3(1, 0.53, -0.128)
  ).normalize()
  sun.position.copy(target).addScaledVector(direction, 192)
  sun.lookAt(target)
  sun.updateMatrixWorld()
  const shadow = new T.MeshDepthMaterial({ side: T.DoubleSide })
  scene.overrideMaterial = shadow
  gl.setRenderTarget(rt)
  gl.render(scene, sun)
  gl.setRenderTarget(null)
  scene.overrideMaterial = null
  shadow.dispose()
  return {
    solar: { value: rt.depthTexture },
    lightDir: { value: direction },
    toSun: { value: new T.Matrix4().multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse) },
  }
}

export const sunlight = `
uniform mat4 toSun;
uniform vec3 lightDir;
uniform sampler2D solar;
float sunDepth(vec3 p){
  vec3 s=(toSun*vec4(p,1.)).xyz*.5+.5;
  if(max(abs(s.x-.5),abs(s.y-.5))>.497) return .0;
  return step(s.z-.00014,texture2D(solar,s.xy).x);
}
float directSun(vec3 p,vec3 n){
  vec3 q=p+n*.046;
  return .25*(sunDepth(q)+sunDepth(q+vec3(0,.065,0))+sunDepth(q+vec3(.0,.0,.052))+sunDepth(q-vec3(0,.044,.025)));
}
vec3 mist(vec3 c,vec3 p){
  vec3 v=p-cameraPosition;
  float d=length(v);
  float intoSun=max(0.,dot(normalize(v),lightDir));
  float focus=pow(intoSun,8.);
  float gain=dawn*focus*(1.-smoothstep(30.,70.,cameraPosition.y));
  if(gain>.005){
    float beam=0.;
    for(int j=0;j<10;j++){
      vec3 samplePoint=cameraPosition+v*((float(j)+.5)*.10);
      beam+=sunDepth(samplePoint);
    }
    float scatter=(.21+.079*beam)*smoothstep(3.,61.,d);
    c+=vec3(1.,.405,.135)*gain*scatter*1.07;
  }
  return c;
}`
