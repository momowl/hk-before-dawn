import { localDetail, viewScale, mergeDistance } from './distance.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { castSun, pigment, sunlight } from './paint.js'
import { paint } from './art.js'
import { projections, projectionShader } from './projections.js'

// Store local spill on a half-metre 3D grid. Its coordinates never follow the camera.
function spillTexture(lights, district) {
  const nx = district ? 48 : 192,
    nz = district ? 240 : 40,
    ny = district ? 16 : 32,
    density = district ? 1 : 2
  const sum = new Float32Array(nx * nz * ny * 4)
  for (const [[x, y, z], hex, r] of lights) {
    const value = parseInt(hex, 16),
      rgb = [value >> 16, (value >> 8) & 255, value & 255]
    const u = x * density + nx / 2,
      v = (z - (district ? 110 : 0)) * density + nz / 2,
      w = y * density,
      radius = density * r
    for (let k = Math.max(0, Math.floor(w - radius)); k < Math.min(ny, w + radius); k++)
      for (let j = Math.max(0, Math.floor(v - radius)); j < Math.min(nz, v + radius); j++)
        for (let i = Math.max(0, Math.floor(u - radius)); i < Math.min(nx, u + radius); i++) {
          const d = Math.hypot(i - u, j - v, k - w) / radius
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

const airShader = `
uniform sampler2D brush;
uniform float dawn;
varying vec3 world;
vec3 haze(vec3 c,float d){
  vec3 fog=mix(vec3(.25,.24,.44),vec3(1.02,.53,.51),dawn);
  float y=clamp(.35+world.y*.012,0.,1.);
  fog=mix(fog, mix(vec3(.18,.38,.51),vec3(.42,.50,.71),dawn),1.-y);
  float air=mix(.016,.0034,smoothstep(16.,92.,cameraPosition.y));
  #ifdef WHAMPOA
    // Longer sightlines. Low haze reveals the street, cloud wisps break up the distant roofs.
    air *= .435;
    float wisp = texture2D(brush, world.xz*.006+world.y*.002).r;
    float bank=smoothstep(43.,107.,world.y+19.*wisp)*smoothstep(65.,195.,d);
    fog=mix(fog,vec3(.91,.77,.8),.22*dawn+.52*bank);
    // A cooler veil on the far blocks separates the phosphors from the sunrise.
    fog=mix(fog,vec3(.78,.79,.86),dawn*.41*smoothstep(68.,185.,d));
    c=mix(c,fog,.66*bank);
  #endif
  return mix(c,fog,1.-exp(-max(0.,d-6.)*air));
}`
export async function renderer(canvas, atlas, geometries, lights, district = false, beacon) {
  const atmosphere = (district ? '#define WHAMPOA 1\n' : '') + airShader
  const mobile = matchMedia('(pointer:coarse)').matches
  const gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(64, 1, 0.075, 550)
  const source = district ? window.whampoaBase64 : window.skyBase64
  const [nx, nz] = district ? [80, 192] : [144, 96]
  const file = district ? 'whampoa.bin' : 'sky.bin'
  const raw = source
    ? Uint8Array.from(atob(source), (c) => c.charCodeAt(0))
    : new Uint8Array(await (await fetch(import.meta.env.BASE_URL + file)).arrayBuffer())
  if (raw.length !== nx * nz * 36 * 3) throw Error('Missing ' + file)
  const buf = new Uint8Array(nx * nz * 36 * 4)
  for (let i = 0; i < raw.length / 3; i++) buf.set(raw.subarray(i * 3, i * 3 + 3), i * 4)
  const field = new T.Data3DTexture(buf, nx, nz, 36)
  field.minFilter = field.magFilter = T.LinearFilter
  field.needsUpdate = true
  const uniforms = {
    story: { value: false },
    pigmentMap: { value: pigment() },
    eye: { value: camera.position },
    scale: { value: 1 },
    spill: { value: spillTexture(lights, district) },
    facade: { value: atlas },
    visibilityMap: { value: field },
    brush: { value: paint() },
    dawn: { value: 1 },
  }
  Object.assign(uniforms, {
    lightMapCity: { value: projections(mobile, district) },
    tideCentre: { value: new T.Vector3() },
    tideAngle: { value: new T.Vector2() },
    lightTime: { value: 0 },
  })
  const walls = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms,
    vertexShader: `
      attribute vec4 ink;
      varying vec4 dye;
      varying vec3 world,face;
      varying vec2 st;
      void main(){
        dye=ink;st=uv;
        world=(modelMatrix*vec4(position,1.)).xyz;
        face=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:
      atmosphere +
      sunlight +
      projectionShader +
      `
      precision highp sampler3D;
      uniform sampler3D visibilityMap,spill;
      uniform sampler2D facade,pigmentMap;
      uniform bool story;
      uniform vec3 eye;
      uniform float scale;
      // A grouped value study of the block, shared by wall planes and receding details.
      vec3 wash(vec3 at,vec3 block){
        float wall=1.-step(42.,abs(at.x));
        float x=mix(at.z,at.x,wall);
        float bay=floor((x+5.)/9.);
        float level=floor((at.y-4.12)/8.8);
        float swatch=fract(sin(dot(vec2(bay,level),vec2(43.9,83.3)))*2875.);
        float sunEdge=smoothstep(12.,42.,at.y+mod(x+41.,15.)*.27);
        float stripe=smoothstep(.1,.17,fract((at.y-4.12)/2.94))*(1.-smoothstep(.79,.95,fract((at.y-4.12)/2.94)));
        vec3 cold=mix(vec3(.13,.095,.20),vec3(.245,.22,.38),dawn);
        vec3 warm=mix(vec3(.35,.205,.29),vec3(.98,.435,.28),dawn);
        vec3 c=mix(cold,warm,sunEdge*(.42+.45*step(0.,at.z)));
        float bayMark=step(.12,fract(x/5.7))*step(.36,swatch)*stripe;
        return c*(.87+.24*swatch-.08*stripe-.18*bayMark)+block*.08;
      }
      varying vec4 dye;
      varying vec3 face;
      varying vec2 st;
      void main(){
        if(story){
          if(abs(world.x+1.225)<1.026 && world.y>16.71 && world.y<18.42 && world.z>4.89 && world.z<5.64)discard;
          // Open the blue window through the exterior shell.
          if(abs(world.x+10.13)<1.025 && world.y>16.71 && world.y<18.42 && world.z> -7.3 && world.z< -6.47)discard;
        }
        float projected=distance(eye,world)*scale;
        #ifdef WHAMPOA
        float simplify=smoothstep(42.,146.,projected);
        #else
        float simplify=smoothstep(14.,${mergeDistance}.,projected);
        #endif
        float softened=smoothstep(5.,23.,projected);
        vec3 n=normalize(face);
        vec3 pos=world+n*.46;
        #ifdef WHAMPOA
        vec3 coord=(pos.xzy+vec3(60.,34.,.75))/vec3(120.,288.,54.);
        #else
        vec3 coord=(pos.xzy+vec3(72.,48.,.75))/vec3(144.,96.,54.);
        #endif
        vec3 sky=texture(visibilityMap,coord).rgb;
        float edge=smoothstep(.43,.51,max(abs(coord.x-.5),abs(coord.y-.5)));
        sky=mix(sky,vec3(.26+smoothstep(4.,50.,world.y)*.56,.35,.28),edge);
        vec2 uv=vec2(world.x+world.z,world.y+abs(n.y)*world.z);
        vec3 marks=texture2D(brush,uv*vec2(.126,.098)).rgb-.5;
        vec3 fines=texture2D(brush,uv*.51).rgb-.5;
        float brushwork=(marks.r*.49+marks.g*.31+fines.r*.32+fines.b*.128)*(1.-softened*.86);
        vec2 strokes=uv*vec2(.15,.122)+.014*marks.rg;
        vec3 daub=texture2D(pigmentMap,strokes).rgb-.5;
        vec3 block=texture2D(pigmentMap,strokes*.37+vec2(.082,.03)).rgb-.5;
        vec3 texel=texture2D(facade,st,.2*softened+.52*simplify).rgb;
        #ifndef WHAMPOA
        if(st.y>.5 && st.y<1.0){
          vec2 grid=st.y>.75?vec2(4.,16.):vec2(16.,4.);
          vec2 center=(floor(st*grid)+.5)/grid;
          vec3 pigment=texture2D(facade,center+vec2(.34,.39)/grid,1.).rgb;
          float reduction=smoothstep(24.,49.,projected);
          texel=mix(texel,pigment*.83+vec3(.095,.06,.05),reduction);
        }
        #endif
        vec3 paint=dye.rgb*texel;
        float body=1.-smoothstep(.02,.6,dye.w);
        float chipsize=smoothstep(.16,.35,dot(paint,vec3(.333)));
        paint+=body*(.09+.91*chipsize)*(.31*daub*(1.-softened*.84)+.27*block);
        float scratch=texture2D(brush,vec2(uv.x*.28,uv.y*.044)).g;
        float chipped=smoothstep(.57,.65,marks.r*1.3+scratch*.56+fines.r*.28);
        #ifdef WHAMPOA
        paint=mix(paint,paint.bgr*.76+vec3(.2,.09,.02),chipped*.23);
        #else
        paint=mix(paint,paint.bgr*.76+vec3(.2,.09,.02),chipped*.75);
        if(world.y>4.1 && world.y<45. && abs(n.y)<.1){
          float band=fract((world.y-4.12)/2.94);
          float shadow=.36*smoothstep(.82,.98,band)+.29*smoothstep(.07,.24,band)*(1.-smoothstep(.24,.31,band));
          paint*=1.-shadow;
        }
        #endif
        float d=distance(world,cameraPosition);
        float up=max(n.y,0.);
        float sun=directSun(world,n);
        float light=smoothstep(.0,.16,dot(n,lightDir))*(.66+.34*max(0.,dot(n,lightDir)));
        sun=mix(sun,sky.g,edge);
        float back=max(0.,dot(n,normalize(vec3(-.8,1.18,.6))));
        float ambient=.285+.53*sky.r+.1*up+.063*n.z+.065*n.x;
        ambient=mix(ambient,floor(ambient*8.+.52+daub.g*.63)/8.,.53);
        vec3 shade=mix(vec3(.45,.55,.83),vec3(.80,.69,1.02),dawn);
        vec3 colour=paint*ambient*shade+vec3(.037,.021,.078);
        colour+=paint*(vec3(1.43,.78,.29)*sun*light*dawn+vec3(.43,.16,.19)*sky.b*back)*(1.-.64*up);
        colour*=1.-.22*up*smoothstep(32.,45.,world.y);
        float chips=smoothstep(.08,.23,-marks.r-fines.g*.58);
        colour-=paint*chips*.13;
        if(world.y>4.&&up<.2){
          float streaks=smoothstep(.07,.27,-marks.g)*smoothstep(.1,.47,fract(world.y/2.94));
          colour*=1.-.31*streaks;
        }
        colour+=paint*brushwork*.53;
        colour+=vec3(1.,.42,.15)*max(0.,daub.r-.03)*sun*light*dawn*.64;
        colour+=vec3(.035,.05,.096)*smoothstep(.09,.19,block.b-daub.r)*body;
        #ifdef WHAMPOA
        vec3 lit=texture(spill,(world.xzy+vec3(24.5,10.5,.5))/vec3(48.,240.,16.)).rgb;
        lit*=1.-smoothstep(20.,24.,abs(world.x));
        #else
        vec3 lit=texture(spill,(world.xzy+vec3(48.25,10.25,.25))/vec3(96.,20.,16.)).rgb;
        #endif
        colour+=lit*(.64+paint*.42)*(1.-smoothstep(13.,16.,world.y));
        float pool=pow(.5+.5*sin(world.x*.79+3.*sign(world.z)),3.);
        colour+=vec3(.11,.031,.018)*pool*(1.-smoothstep(1.,8.,world.y));
        colour*=.82+.18*smoothstep(.0,.49,world.y);
        colour=mix(colour,paint*(1.+max(0.,dye.w-.83)*.85)+.045*paint*brushwork,clamp(dye.w,0.,1.));
        colour+=paint*daub*.12*clamp(dye.w,0.,1.)*(1.-softened);
        if(world.y>.25){
          float retain = smoothstep(.42,1.15,dye.w)*(1.-smoothstep(41.,46.,projected));
          float bulk = smoothstep(2.6,5.4,abs(world.z+.8));
          float limit = mix(.57,1.,bulk);
          if(up>.7 && world.y>44.)limit=.54;
          float merge = simplify*limit*(1.-.51*retain);
          if(world.y>44. && up>.7)merge*=.37;
          #ifdef WHAMPOA
          // Preserve the real light and shade on the wider avenue as fine window detail recedes.
          vec3 mass = mix(vec3(.27,.24,.36),vec3(.83,.51,.44),.68*sun*light*dawn+.19*sky.r);
          colour=mix(colour,vec3(.8,.65,.74),.105*dawn*smoothstep(19.,48.,world.y));
          colour=mix(colour,mass+.06*block,simplify*.54*(1.-smoothstep(.35,.95,dye.w)));
          if (dye.w<0.) {
            float glint=pow(1.-abs(dot(n,normalize(eye-world))),2.);
            colour+=vec3(.14,.30,.35)*(.12+glint)*(.75+.43*sin(world.y*.8+world.z*.07));
          }
        #else
          colour=mix(colour,wash(world,block),merge);
        #endif
        }
        colour=illuminate(world,n,d,colour);
        gl_FragColor=vec4(mist(haze(colour,d),world),1.);
      }`,
  })
  for (const geo of geometries) scene.add(new T.Mesh(geo, walls))
  Object.assign(uniforms, castSun(gl, scene, district))
  const detail = []
  for (const obj of scene.children) {
    if (/ · windows$| · glazing$| · hardware$| · service stacks$/.test(obj.geometry.name)) {
      const cell = localDetail(obj.geometry)
      obj.geometry = cell.draw
      detail.push(cell)
    }
  }
  // Keep the moving light out of the static sun bake. The mirror camera
  // renders the same transform as the street camera, including the light haze.
  let moveBeacon
  if (beacon) {
    const frame = new T.Mesh(beacon.geometry, walls)
    frame.add(beacon.glow())
    scene.add(frame)
    moveBeacon = (t) => {
      beacon.pose(frame, t)
      uniforms.tideCentre.value.copy(frame.position)
      uniforms.tideAngle.value.set(Math.cos(frame.rotation.z), Math.sin(frame.rotation.z))
      uniforms.lightTime.value = t % beacon.period
    }
    moveBeacon(0)
  }
  const exterior = scene.children.slice()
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
      sky=mix(sky,mix(vec3(1.26,.64,.29),vec3(.44,.55,.86),f),dawn);
      #ifdef WHAMPOA
      // A hand-coloured skyline at infinity, beyond the surveyed building cutout.
      float a=atan(ray.x,ray.z)*.159155;
      float h=ray.y/max(.1,length(ray.xz));
      vec3 cloud=mix(vec3(.28,.27,.44),vec3(1.02,.768,.75),dawn);
      float vapour=texture2D(brush,vec2(a*5.,h*.6)).g;
      sky=mix(sky,cloud,.51*(1.-smoothstep(.04,.55,h))+.16*vapour);
      for(int i=0;i<3;i++){
        float depth=float(i);
        float u=a*(91.+33.*depth)+depth*8.2;
        float q=fract(u),id=floor(u);
        float seed=fract(sin(id*37.+depth)*312.2);
        float high=.035+.34*seed/(1.+depth*.8);
        high+=.023*step(.18,q)*step(q,.72);
        float silhouette=(1.-smoothstep(high-.003,high,h))*step(.06,q);
        float shade=.32+.18*depth+.18*step(.77,q)+.035*step(.6,fract(h*135.));
        vec3 tint=mix(cloud,vec3(.39,.29,.46),shade);
        // Faint broken signs on the far silhouettes, below the rooflines.
        float storey=(high-h)*24.;
        float edgeBar=1.-smoothstep(.019,.056,abs(q-.31));
        float crown=(1.-smoothstep(.014,.056,abs(fract(storey)-.4)))*step(.18,q)*step(q,.77);
        float neon=step(.4,seed)*step(.3,storey)*step(storey,2.8);
        tint+=neon*(edgeBar+.48*crown)*mix(vec3(.21,.028,.069),vec3(.031,.14,.19),step(.73,seed));
        sky=mix(sky,tint,silhouette*(.64-.18*smoothstep(.18,.44,h)));
      }
      #endif
      sky+=.21*pow(max(${district ? 'dot(ray.xz,vec2(-.747,.665))' : 'ray.x'},0.),5.)+texture2D(brush,ray.xy*vec2(1.3,5.)).rrr*.105;
      gl_FragColor=vec4(sky,1.);
    }`,
    }),
  )
  if (district) sky.position.z = 110
  scene.add(sky)
  const road = new Reflector(new T.PlaneGeometry(500, 500), {
    textureWidth: mobile ? 512 : 1024,
    textureHeight: mobile ? 384 : 640,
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
        sunlight +
        `
      uniform sampler2D tDiffuse,pigmentMap;
      varying vec4 tc;
      void main(){
        vec3 a=texture2D(brush,world.xz*.136).rgb-.5;
        vec3 b=texture2D(brush,world.xz*.39).rgb-.5;
        vec3 c=texture2D(brush,world.xz*vec2(.21,.045)).rgb-.5;
        vec3 knife=texture2D(pigmentMap,world.xz*vec2(.048,.112)).rgb-.5;
        float wet=smoothstep(-.07,.22,a.r*.17+c.r*.48+b.g*.13+knife.r*.66);
        vec2 uv=tc.xy/tc.w+vec2(.013*(a.g+b.b),.041*(c.r+b.r)+.012*b.b+.042*knife.r)*(1.25-wet*.9);
        vec2 smear=vec2(0.,.012*(1.-wet)+.003);
        vec3 img=texture2D(tDiffuse,uv).rgb*.42;
        img+=.29*(texture2D(tDiffuse,uv+smear).rgb+texture2D(tDiffuse,uv-smear).rgb);
        vec3 asphalt=vec3(.095,.073,.146)+.065*a.r+.058*b.b+.08*c.g+knife*.105;
        float f=pow(1.-abs(normalize(cameraPosition-world).y),3.);
        vec3 col=mix(asphalt,img*(.94+.53*wet),.076+f*.125+wet*.265);
        #ifdef WHAMPOA
        col=mix(col,asphalt*.84+.02,.19+.15*smoothstep(28.,100.,distance(world,cameraPosition)));
        col*=.69+.31*smoothstep(.0,.62,abs(abs(world.x)-10.54));
        for(int i=0;i<4;i++){
          vec2 car=i==0?vec2(-7.7,141.):i==1?vec2(6.,84.):i==2?vec2(-4.,45.):vec2(8.2,110.);
          vec2 size=i==3?vec2(1.68,6.4):vec2(1.3,2.7);
          col*=.28+.72*smoothstep(.7,1.26,length((world.xz-car)/size));
        }
        #else
        float outside=smoothstep(6.,10.,abs(world.z+.7))+smoothstep(39.,47.,abs(world.x));
        col=mix(col,vec3(.183,.157,.208)+.07*a.r+.04*c.g,min(1.,outside)*.87);
        col*=.62+.38*smoothstep(.0,.66,abs(abs(world.z+.76)-4.));
        for(int i=0;i<3;i++){
          vec2 car=i==0?vec2(-12.,1.61):i==1?vec2(18.,-3.08):vec2(29.,1.74);
          col*=.31+.69*smoothstep(.76,1.3,length((world.xz-car)/vec2(2.8,1.43)));
        }
        #endif
        float sun=directSun(world,vec3(0,1,0))*dawn;
        col+=vec3(.29,.125,.05)*(1.-wet*.53)*sun;
        gl_FragColor=vec4(mist(haze(col,distance(cameraPosition,world)),world),1.);
      }`,
    },
  })
  Object.assign(road.material.uniforms, {
    solar: uniforms.solar,
    lightDir: uniforms.lightDir,
    toSun: uniforms.toSun,
    pigmentMap: uniforms.pigmentMap,
  })
  road.material.uniforms.brush = uniforms.brush
  road.material.uniforms.dawn = uniforms.dawn
  road.rotation.x = -Math.PI / 2
  if (district) road.position.z = 110
  scene.add(road)
  const rt = new T.WebGLRenderTarget(2, 2, {
    type: mobile || !gl.extensions.has('EXT_color_buffer_float') ? T.UnsignedByteType : T.HalfFloatType,
    samples: mobile ? 0 : 2,
  })
  rt.depthTexture = new T.DepthTexture(2, 2, T.UnsignedIntType)
  scene.add(camera)
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const size = new T.Vector2()
  const pass = new T.ShaderMaterial({
    uniforms: {
      frame: { value: rt.texture },
      depth: { value: rt.depthTexture },
      awake: { value: 1 },

      size: { value: size },
    },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    uniform sampler2D frame,depth;
    uniform float awake;

    float zAt(vec2 pt){return .075/(1.0001364-texture2D(depth,pt).r);}
    uniform vec2 size;
    varying vec2 st;
    float luma(vec3 a){return dot(a,vec3(.3,.55,.15));}
    void main(){
      vec2 q=st-.5,px=1./size;
      vec2 offset=px*q*1.8;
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
      // The opaque hotel draws a material mask in the offscreen alpha channel.
      // Keep exterior pixels on exactly the same path from either side of the window.
      if(texture2D(frame,st).a<.5){
        float z=zAt(st),pen=0.,occlusion=0.;
        float noise=fract(sin(dot(floor(gl_FragCoord.xy*.25),vec2(32.31,4.11)))*4101.);
        for(int j=0;j<8;j++){
          float phi=float(j)*.7854;
          vec2 v=vec2(cos(phi),sin(phi))*px;
          float diff=zAt(st+v*(1.32+noise*.43))-z;
          pen=max(pen,smoothstep(.009,.037,diff/z));
          float near=z-zAt(st+v*(5.+float(j%3)*5.));
          occlusion+=smoothstep(.012,.052,near/z)*(1.-smoothstep(.07,.42,near));
        }
        col*=1.-.055*occlusion;
        col=mix(col,vec3(.046,.027,.09),pen*.79*(1.-smoothstep(6.,22.,z)));
        col+=vec3(.027,.016,.014)*(noise-.5);
      }
      col+=halo*vec3(.099,.069,.065);
      col-=vec3(.17,.135,.086)*min(edge,1.2);
      col=(col-.3)*1.12+.29;
      col*=1.05-.5*dot(q,q);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      col+=.038*(grain-.5);
      float lid=1.-smoothstep(-.125,.065,abs(q.y)+.42*q.x*q.x+.063-.83*awake);
      gl_FragColor=vec4(mix(vec3(.023,.018,.04),max(col,vec3(.041,.033,.08)),lid),1.);
    }`,
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), pass))
  function resize() {
    const w = innerWidth,
      h = innerHeight
    gl.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1180 / Math.max(w, h) : 2100 / w, 2))
    gl.setSize(w, h)
    gl.getDrawingBufferSize(size)
    rt.setSize(size.x, size.y)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()
  function draw() {
    // Enclosed floors have no sightline onto the street.
    const enclosed =
      !district &&
      camera.position.z < -14 &&
      camera.position.z > -20 &&
      camera.position.x > -11.5 &&
      camera.position.x < -8 &&
      camera.position.y < 15 &&
      camera.position.y > 3.7
    road.visible = !enclosed
    for (const obj of exterior)
      obj.visible = !enclosed && !['中英樓 · 青窗', '中美樓 · 金窗'].includes(obj.geometry.name)
    uniforms.scale.value = viewScale(camera.fov)
    if (!enclosed) for (const cell of detail) cell.update(camera.position, uniforms.scale.value)
    gl.setRenderTarget(rt)
    gl.render(scene, camera)
    gl.setRenderTarget(null)
    gl.render(post, ortho)
  }
  const interior = new T.Group()
  scene.add(interior)
  uniforms.story.value = !district
  return {
    moveBeacon,
    awake: pass.uniforms.awake,
    draw,
    camera,
    resize,
    dawn: uniforms.dawn,
    interior,
  }
}
