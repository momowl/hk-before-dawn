import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { paint } from './art.js'

// Store local spill on a half-metre 3D grid. Its coordinates never follow the camera.
function spillTexture(lights) {
  const nx = 192,
    nz = 40,
    ny = 32
  const sum = new Float32Array(nx * nz * ny * 4)
  for (const [[x, y, z], hex, r] of lights) {
    const value = parseInt(hex, 16),
      rgb = [value >> 16, (value >> 8) & 255, value & 255]
    const u = x * 2 + nx / 2,
      v = z * 2 + nz / 2,
      w = y * 2
    for (let k = Math.max(0, Math.floor(w - 2 * r)); k < Math.min(ny, w + 2 * r); k++)
      for (let j = Math.max(0, Math.floor(v - 2 * r)); j < Math.min(nz, v + 2 * r); j++)
        for (let i = Math.max(0, Math.floor(u - 2 * r)); i < Math.min(nx, u + 2 * r); i++) {
          const d = Math.hypot(i - u, j - v, k - w) / (2 * r)
          if (d >= 1) continue
          const start = ((k * nz + j) * nx + i) * 4
          for (let ch = 0; ch < 3; ch++) sum[start + ch] += 255 * (rgb[ch] / 255) ** 2.2 * (1 - d) ** 2
        }
  }
  const texture = new T.Data3DTexture(
    Uint8Array.from(sum, (v) => Math.min(v, 255)),
    nx,
    nz,
    ny,
  )
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}

const atmosphere = `
uniform sampler2D brush;
uniform float dawn;
varying vec3 world;
vec3 haze(vec3 c,float d){
  vec3 fog=mix(vec3(.25,.24,.44),vec3(.94,.69,.65),dawn);
  float y=clamp(.35+world.y*.012,0.,1.);
  fog=mix(fog, mix(vec3(.18,.38,.51),vec3(.49,.71,.8),dawn),1.-y);
  float air=mix(.015,.0034,smoothstep(16.,92.,cameraPosition.y));
  return mix(c,fog,1.-exp(-max(0.,d-6.)*air));
}`
export async function renderer(canvas, atlas, geometries, lights) {
  const gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(64, 1, 0.075, 550)
  const raw = window.skyBase64
    ? Uint8Array.from(atob(window.skyBase64), (c) => c.charCodeAt(0))
    : new Uint8Array(await (await fetch(import.meta.env.BASE_URL + 'sky.bin')).arrayBuffer())
  if (raw.length !== 144 * 96 * 36 * 3) throw Error('Missing sky.bin')
  const buf = new Uint8Array(144 * 96 * 36 * 4)
  for (let i = 0; i < raw.length / 3; i++) buf.set(raw.subarray(i * 3, i * 3 + 3), i * 4)
  const field = new T.Data3DTexture(buf, 144, 96, 36)
  field.minFilter = field.magFilter = T.LinearFilter
  field.needsUpdate = true
  const uniforms = {
    spill: { value: spillTexture(lights) },
    facade: { value: atlas },
    visibilityMap: { value: field },
    brush: { value: paint() },
    dawn: { value: 1 },
  }
  const walls = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms,
    vertexShader: `
      attribute vec4 ink;
      varying vec4 dye;
      varying vec3 world,face;
      varying vec2 st;
      void main(){
        dye=ink;st=uv;world=position;face=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:
      atmosphere +
      `
      precision highp sampler3D;
      uniform sampler3D visibilityMap,spill;
      uniform sampler2D facade;
      varying vec4 dye;
      varying vec3 face;
      varying vec2 st;
      void main(){
        vec3 n=normalize(face);
        vec3 pos=world+n*.46;
        vec3 coord=(pos.xzy+vec3(72.,48.,.75))/vec3(144.,96.,54.);
        vec3 sky=texture(visibilityMap,coord).rgb;
        float edge=smoothstep(.43,.51,max(abs(coord.x-.5),abs(coord.y-.5)));
        sky=mix(sky,vec3(.26+smoothstep(4.,50.,world.y)*.56,.35,.28),edge);
        vec2 uv=vec2(world.x+world.z,world.y+abs(n.y)*world.z);
        vec3 marks=texture2D(brush,uv*vec2(.126,.098)).rgb-.5;
        vec3 fines=texture2D(brush,uv*.51).rgb-.5;
        float brushwork=marks.r*.49+marks.g*.31+fines.r*.32+fines.b*.128;
        vec3 paint=dye.rgb*texture2D(facade,st).rgb;
        float scratch=texture2D(brush,vec2(uv.x*.28,uv.y*.044)).g;
        float chipped=smoothstep(.57,.65,marks.r*1.3+scratch*.56+fines.r*.28);
        paint=mix(paint,paint.bgr*.76+vec3(.2,.09,.02),chipped*.75);
        if(world.y>4.1 && world.y<45. && abs(n.y)<.1){
          float band=fract((world.y-4.12)/2.94);
          float shadow=.36*smoothstep(.82,.98,band)+.29*smoothstep(.07,.24,band)*(1.-smoothstep(.24,.31,band));
          paint*=1.-shadow;
        }
        float d=distance(world,cameraPosition);
        float up=max(n.y,0.);
        float light=max(0.,dot(n,normalize(vec3(.94,.88,-.34))));
        float back=max(0.,dot(n,normalize(vec3(-.8,1.18,.6))));
        float ambient=.36+.52*sky.r+.065*up+.074*n.z+.045*n.x;
        vec3 shade=mix(vec3(.45,.55,.83),vec3(.74,.84,1.04),dawn);
        vec3 colour=paint*ambient*shade+vec3(.029,.03,.074);
        colour+=paint*(vec3(.91,.58,.31)*sky.g*light*dawn+vec3(.43,.16,.19)*sky.b*back)*(1.-.64*up);
        colour*=1.-.22*up*smoothstep(32.,45.,world.y);
        float chips=smoothstep(.08,.23,-marks.r-fines.g*.58);
        colour-=paint*chips*.13;
        if(world.y>4.&&up<.2){
          float streaks=smoothstep(.07,.27,-marks.g)*smoothstep(.1,.47,fract(world.y/2.94));
          colour*=1.-.31*streaks;
        }
        colour+=paint*brushwork*.79;
        vec3 lit=texture(spill,(world.xzy+vec3(48.25,10.25,.25))/vec3(96.,20.,16.)).rgb;
        colour+=lit*(.64+paint*.42)*(1.-smoothstep(13.,16.,world.y));
        float pool=pow(.5+.5*sin(world.x*.79+3.*sign(world.z)),3.);
        colour+=vec3(.11,.031,.018)*pool*(1.-smoothstep(1.,8.,world.y));
        colour*=.82+.18*smoothstep(.0,.49,world.y);
        colour=mix(colour,paint*(1.+max(0.,dye.w-.83)*.85)+.045*paint*brushwork,min(1.,dye.w));
        gl_FragColor=vec4(haze(colour,d),1.);
      }`,
  })
  for (const geo of geometries) scene.add(new T.Mesh(geo, walls))
  const sky = new T.Mesh(
    new T.SphereGeometry(365, 36, 22),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 world;void main(){ world=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:
        atmosphere +
        `
    void main(){
      vec3 ray=normalize(world-cameraPosition);
      float f=smoothstep(-.03,.82,ray.y);
      vec3 sky=mix(vec3(.96,.45,.39),vec3(.19,.2,.42),f);
      sky=mix(sky,mix(vec3(1.18,.76,.46),vec3(.33,.74,.88),f),dawn);
      sky+=.21*pow(max(ray.x,0.),5.)+texture2D(brush,ray.xy*vec2(2.,5.)).rrr*.21;
      gl_FragColor=vec4(sky,1.);
    }`,
    }),
  )
  scene.add(sky)
  const road = new Reflector(new T.PlaneGeometry(500, 500), {
    textureWidth: 1024,
    textureHeight: 640,
    multisample: 0,
    clipBias: 0.001,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        color: { value: null },
        brush: { value: null },
        dawn: { value: 1 },
      },
      vertexShader: `
      uniform mat4 textureMatrix;
      varying vec4 tc;
      varying vec3 world;
      void main(){tc=textureMatrix*vec4(position,1.);world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        atmosphere +
        `
      uniform sampler2D tDiffuse;
      varying vec4 tc;
      void main(){
        vec3 a=texture2D(brush,world.xz*.136).rgb-.5;
        vec3 b=texture2D(brush,world.xz*.39).rgb-.5;
        vec3 c=texture2D(brush,world.xz*vec2(.21,.045)).rgb-.5;
        float wet=smoothstep(-.085,.18,a.r*.72+c.r*.93+b.g*.53);
        vec2 uv=tc.xy/tc.w+vec2(.013*(a.g+b.b),.077*(c.r+b.r)+.015*b.b)*(1.25-wet*.9);
        vec3 img=texture2D(tDiffuse,uv).rgb;
        vec3 asphalt=vec3(.117,.108,.16)+.18*a.r+.16*b.b+.16*c.g;
        float f=pow(1.-abs(normalize(cameraPosition-world).y),3.);
        vec3 col=mix(asphalt,img*(.94+.53*wet),.085+f*.17+wet*.36);
        float outside=smoothstep(6.,10.,abs(world.z+.7))+smoothstep(39.,47.,abs(world.x));
        col=mix(col,vec3(.183,.157,.208)+.07*a.r+.04*c.g,min(1.,outside)*.87);
        col*=.62+.38*smoothstep(.0,.66,abs(abs(world.z+.76)-4.));
        for(int i=0;i<3;i++){
          vec2 car=i==0?vec2(-12.,1.61):i==1?vec2(18.,-3.08):vec2(29.,1.74);
          col*=.31+.69*smoothstep(.76,1.3,length((world.xz-car)/vec2(2.8,1.43)));
        }
        gl_FragColor=vec4(haze(col,distance(cameraPosition,world)),1.);
      }`,
    },
  })
  road.material.uniforms.brush = uniforms.brush
  road.material.uniforms.dawn = uniforms.dawn
  road.rotation.x = -Math.PI / 2
  scene.add(road)
  const rt = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, samples: 2 })
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const size = new T.Vector2()
  const pass = new T.ShaderMaterial({
    uniforms: { frame: { value: rt.texture }, size: { value: size } },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    uniform sampler2D frame;
    uniform vec2 size;
    varying vec2 st;
    float luma(vec3 a){return dot(a,vec3(.3,.55,.15));}
    void main(){
      vec2 q=st-.5,px=1./size;
      vec2 offset=px*q*3.2;
      vec3 col=texture2D(frame,st).rgb;
      col.r=texture2D(frame,st+offset).r;
      col.b=texture2D(frame,st-offset).b;
      vec3 halo=vec3(0.);
      float edge=0.;
      for(int i=0;i<16;i++){
        float a=float(i)*2.4;
        vec2 v=vec2(sin(a),cos(a))*px;
        vec3 s=texture2D(frame,st+v*(2.+float(i)*1.27)).rgb;
        halo+=max(vec3(0.),s-.75);
        if(i<4)edge+=max(0.,luma(texture2D(frame,st+1.4*v).rgb)-luma(col));
      }
      col+=halo*.081;
      col-=vec3(.17,.135,.086)*min(edge,1.2);
      col=(col-.3)*1.12+.29;
      col*=1.05-.5*dot(q,q);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      col+=.05*(grain-.5);
      gl_FragColor=vec4(max(col,vec3(.041,.033,.08)),1.);
    }`,
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), pass))
  function resize() {
    const w = innerWidth,
      h = innerHeight
    gl.setPixelRatio(Math.min(devicePixelRatio, 2100 / w, 2))
    gl.setSize(w, h)
    gl.getDrawingBufferSize(size)
    rt.setSize(size.x, size.y)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()
  function draw() {
    gl.setRenderTarget(rt)
    gl.render(scene, camera)
    gl.setRenderTarget(null)
    gl.render(post, ortho)
  }
  return { draw, camera, resize, dawn: uniforms.dawn }
}
