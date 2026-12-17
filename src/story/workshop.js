import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import sheet from './art/hotel.png'
import wear from './art/wear.png'
import { random } from '../art.js'

export const home = [-10.13, 15.94, -7.08]
export const location = (x, y, z) => new T.Vector3(home[0] - x, home[1] + y, home[2] - z)

export async function loadArt() {
  const loader = new T.TextureLoader()
  const [sheetMap, wearMap] = await Promise.all([sheet, wear].map((u) => loader.loadAsync(u)))
  for (const t of [sheetMap, wearMap]) t.anisotropy = 4
  return { sheetMap, wearMap }
}
function material(map, art) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      sheetMap: { value: art.sheetMap },
      dawn: art.dawn,
      picture: { value: map },
      origin: { value: new T.Vector3(...home) },
    },
    defines: map ? { PRINT: 1 } : {},
    vertexShader: `
    attribute vec3 dye;
    varying vec3 tint,n,room;
    varying vec2 st;
    uniform vec3 origin;
    void main(){
      vec4 wp=modelMatrix*vec4(position,1.);
      room=(wp.xyz-origin)*vec3(-1.,1.,-1.);
      n=mat3(modelMatrix)*normal*vec3(-1.,1.,-1.);
      tint=dye;st=uv;
      gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
    fragmentShader: `
    varying vec3 tint,n,room;
    varying vec2 st;
    uniform float dawn;
    uniform sampler2D picture,sheetMap;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float stamp(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=smoothstep(vec2(.35),vec2(.65),f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y)-.5;
    }
    void main(){
      vec3 p=room,N=normalize(n);
      if(p.z< -6.2){p.xz=vec2(-8.905,-12.43)-p.xz;N.xz=-N.xz;}
      vec3 base=tint;
      #ifdef PRINT
        base*=texture2D(picture,st).rgb;
      #endif
      vec2 plane=abs(N.y)>.65?p.xz:vec2(p.x+p.z,p.y);
      float marks=stamp(plane*vec2(28.,75.)+stamp(plane*4.)*1.3)*.056+stamp(plane*vec2(5.,9.))*.048;
      vec2 grain=vec2(plane.x*.43,plane.y*.66);
      vec2 pat=1.-abs(fract(grain*.5)*2.-1.);
      vec3 plaster=texture2D(sheetMap,vec2(.008)+pat*.483).rgb;
      vec3 oak=texture2D(sheetMap,vec2(.507,.007)+pat*.483).rgb;
      #ifndef PRINT
        if(tint.r<1.01){
          if(tint.r>tint.g*1.28&&tint.g>tint.b*.98)base*=.41+oak*1.15;
          else base*=.43+plaster*.91;
        }
      #endif
      vec3 incident=vec3(0.);
      float diffuse=max(0.,dot(N,normalize(vec3(-.67,.49,-1.))));
      float nearWindow=1.-smoothstep(0.,5.4,p.z);
      float bounced=max(0.,N.y)*.16;
      vec3 col=base*(vec3(.41,.459,.48)+bounced+marks+diffuse*.323)+vec3(.017,.025,.034);
      if(p.z<5.05 && p.y>-.26){
        vec2 opening=vec2(p.x+p.z*.312,p.y+p.z*.41);
        float pen=.023+.024*max(p.z,0.);
        float edge=max(abs(opening.x)-.97,abs(opening.y-1.64)-.84);
        float ray=1.-smoothstep(-pen,pen,edge);
        float frame=smoothstep(.009,.048+pen,abs(abs(opening.x)-.53));
        float slats=mix(1.,.41+.59*smoothstep(.05,.36,fract(opening.y*10.)),smoothstep(1.96,2.13,opening.y));
        float sun=ray*frame*slats*max(0.,dot(N,normalize(vec3(.312,.41,-1.))));
        sun*=smoothstep(.009,.03+pen,abs(opening.y-2.15));
        // At daybreak diffuse sky fills both rooms. The narrow direct beam
        // keeps a hint of peach where the window casts its frame on the bed.
        float skyView=1.-smoothstep(0.,4.68,length(vec3(p.x*.83,(p.y-1.48)*1.23,p.z*.82)));
        float rim=skyView*smoothstep(.63,1.35,p.y)*(1.-smoothstep(2.4,2.8,p.y));
        col+=skyView*vec3(.241,.296,.34)*(base+.193);
        incident+=skyView*vec3(.233,.112,.048)*(base+.26);
        col+=rim*rim*vec3(.091,.134,.158);
        incident+=sun*(base*vec3(.947,.457,.146)+vec3(.462,.207,.059));
        float sill=smoothstep(.65,.9,p.y)*(1.-smoothstep(2.07,2.57,p.y));
        float scatter=(1.-smoothstep(.29,1.86,p.z))*(1.-smoothstep(.86,1.93,abs(p.x)));
        incident+=scatter*sill*vec3(.296,.127,.048);
        col+=vec3(.09,.126,.158)*.29*max(0.,1.-distance(p,vec3(-1.69,1.31,1.11))*.67)*(base+.22);
        col+=vec3(.11,.267,.332)*.46*max(0.,1.-distance(p,vec3(1.82,1.41,1.34))*.66);
        col+=vec3(.29,.46,.5)*.28*max(0.,1.-distance(p,vec3(.35,2.51,4.77))*.73);
        float ao=min(2.4-abs(p.x),min(p.z,5.-p.z));
        if(p.y<.04)col*=.58+.42*smoothstep(.0,.62,ao);
        else if(p.y<.5)col*=.69+.31*smoothstep(0.,.43,p.y);
      }else{
        float tube=1.-smoothstep(.0,3.1,length(vec2(p.x-.32,p.z-6.1)));
        float warm=1.-smoothstep(.0,2.15,abs(p.z-11.68));
        col+=tube*vec3(.21,.46,.38)*(.15+base);
        col+=warm*vec3(.31,.337,.28)*(.18+base);
        if(p.y< -12.7 && p.z<7.){
          float wx=p.x+1.16, wy=p.y+15.8;
          float d=max(p.z-.28,0.);
          float gx=wx+.194*d;
          float gy=wy+.46*d;
          float gate=(1.-smoothstep(.48,.69,abs(gx)))*smoothstep(.64,.98,gy)*(1.-smoothstep(2.02,2.43,gy));
          float flecks=stamp(p.xz*66.)*.092;
          if(wy<.004 && p.z>0.){
            vec2 cell=abs(fract(vec2(wx,p.z)*2.8)-.5);
            col*=.66+.34*smoothstep(.008,.027,.5-max(cell.x,cell.y))+flecks;
            col*=1.-.46*smoothstep(.74,1.118,abs(wx));
          }
          float lamp=(1.-smoothstep(.0,.87,length(vec2(abs(wx)-1.,wy-2.06))))*
            (1.-smoothstep(.0,.93,abs(mod(p.z-.295,1.97)-.985)));
          col+=vec3(.36,.21,.103)*lamp;
          // Indirect sky reaches the vestibule. Its metal grille sits behind
          // the outside lintel, and the direct beam continues onto the floor.
          float inset=1.-smoothstep(.15,.7,d);
          gate*=1.-inset;
          incident+=gate*vec3(.61,.291,.117)*(.49+base)*max(0.,dot(N,normalize(vec3(.194,.46,-1.))));

          col+=vec3(.098,.146,.166)*nearWindow*(1.-.72*inset);
          col*=1.-inset*(.12+.29*smoothstep(.42,.718,abs(wx))+.18*smoothstep(1.91,2.34,wy));
          incident+=vec3(.394,.168,.058)*nearWindow*(.59+base)*(1.-.67*inset);
        }
      }
      if(p.z<5.05 && p.y>-.26){
        float wall=max(smoothstep(2.19,2.38,abs(p.x)),smoothstep(4.79,5.,p.z));
        float shade=1.-.46*wall*(1.-smoothstep(.1,.64,abs(p.y-.77)));
        if(p.y<.05){
          vec2 bed=abs(p.xz-vec2(-1.53,3.08))-vec2(.8,1.1);
          float d=min(max(bed.x,bed.y),max(1.52-p.x,abs(p.z-1.56)-1.09));
          shade*=.34+.66*smoothstep(-.26,.32,d);
          shade*=.42+.58*smoothstep(.04,.44,length(p.xz-vec2(1.17,2.36)));
          shade*=.29+.71*smoothstep(.10,.29,length(p.xz-vec2(1.504,3.162)));
        }
        col*=shade;
      }
      // Ceiling tubes and amber lamps fixed to door bays in the guest wing.
      if(p.y>-.1&&p.y<3.02&&p.z>5.05&&(p.z<7.01||p.x>1.22)){
        float bay=abs(mod(p.x-5.05,2.51)-1.255);
        float dist=min(abs(p.z-10.38),abs(12.62-p.z));
        float wing=smoothstep(9.85,10.4,p.z)*smoothstep(3.5,4.15,p.x);
        float sconce=abs(mod(p.x-4.064,2.51)-1.255);
        float lantern=(1.-smoothstep(.08,1.33,length(vec3(sconce,dist,p.y-2.06))))*wing;
        float light=1.-smoothstep(.1,2.12,length(vec2(bay,(p.z-11.5)*.64)));
        col+=light*wing*vec3(.125,.222,.245)*(base+.25);
        col+=vec3(.158,.223,.228)*(1.-smoothstep(0.,3.1,length(p.xz-vec2(2.38,8.9))))*(base+.48);
        col+=vec3(.097,.145,.149)*(1.-smoothstep(.08,2.41,length(p.xz-vec2(2.43,11.45))));
        incident+=lantern*vec3(.614,.302,.097)*(.59+base);
        float shaft=(1.-smoothstep(0.,5.24,12.51-p.x))*wing;
        float slats=smoothstep(.12,.24,abs(fract(p.y*5.07+p.x*2.81)-.5));
        incident+=shaft*vec3(.54,.297,.089)*(.42+.58*slats)*(.36+base);
        col+=vec3(.114,.22,.246)*(1.-smoothstep(.12,3.27,p.x+3.54));
        float foot=min(dist,abs(p.x-12.52));
        col*=1.-.38*wing*(1.-smoothstep(.045,.464,foot))*(1.-smoothstep(.02,.38,p.y));
        float glow=1.-smoothstep(0.,1.263,length(p.xz-vec2(-2.66,6.74)));
        incident+=vec3(.376,.185,.042)*glow;
      }
      if(p.z>7.04 && p.z<12.69 && p.x> -2.04 && p.x<1.22){
        // Every half landing has a rear window. Project the ironwork onto the
        // adjacent wall, handrails and steps in the same coordinate system.
        float dist=max(0.,12.38-p.z);
        float u=p.x-.289+.26*dist;
        float v=p.y+.48*dist+.068;
        float floorIndex=clamp(floor(-v/2.955+.5),0.,4.);
        v+=2.955*floorIndex+step(3.5,floorIndex)*.512;
        float blur=.009+dist*.012;
        float opening=1.-smoothstep(-blur,blur,max(abs(u)-.606,abs(v)-.89));
        float vertical=smoothstep(.009,.017+blur,abs(fract(u/.163+.5)-.5)*.163);
        float transom=smoothstep(.013,.028+blur,abs(fract(v/.576+.5)-.5)*.576);
        float glass=opening*mix(.13,1.,vertical*transom);
        float pool=(1.-smoothstep(.11,3.92,dist))*max(.23,1.-.32*abs(u));
        float facing=.37+.63*max(0.,dot(N,normalize(vec3(.26,.48,1.))));
        float grunge=stamp(plane*vec2(21.,32.))+.65*stamp(plane*vec2(78.,44.));
        float skin=1.-smoothstep(.015,.055,min(abs(p.x+1.868),abs(p.x-1.068)));
        float along=fract((p.y+.001)/2.955)*2.955;
        if(skin>.05 && along<1.13){
          vec2 cell=fract(vec2(p.z,along)/vec2(.29,.159));
          float tile=smoothstep(.016,.031,min(cell.x,cell.y));
          col*=.55+.43*tile+grunge*.19;
        }
        float age=1.-smoothstep(.07,.59,along+.14*grunge);
        col*=.86+.19*grunge-.37*age*skin;
        col+=pool*(base+.17)*vec3(.235,.321,.365);
        incident+=glass*facing*(vec3(.387,.181,.062)+vec3(.91,.502,.19)*base);
        if(abs(p.z-12.41)<.041)col+=vec3(.29,.316,.323)*opening;
        float landingLight=(1.-smoothstep(7.,8.93,p.z))*(.5+.5*cos(2.126*p.y));
        col+=landingLight*vec3(.063,.142,.136);
      }
      if(p.z< -2.){
        col=base*(.76+.25*max(0.,N.z)+marks);
        col+=vec3(.96,.36,.11)*max(0.,-N.x)*.55;
      }
      if(tint.r>1.01){col=(base-vec3(1.,0.,0.))*.86;incident=vec3(0.);}
      if(p.x>1.45 && p.y>.824 && p.y<.832){
        float contact=1.;
        for(int i=0;i<6;i++){
          vec2 source=i==0?vec2(2.073,1.545):i==1?vec2(2.101,1.686):i==2?vec2(1.982,1.637):i==3?vec2(2.085,2.167):i==4?vec2(2.024,2.299):vec2(2.114,2.461);
          contact=min(contact,smoothstep(.028,.095,length(p.xz-source)));
        }
        contact=min(contact,smoothstep(.034,.103,distance(p.xz,vec2(1.97,1.354))));
        contact=min(contact,smoothstep(.054,.219,distance(p.xz,vec2(1.719,.49))));
        col*=.37+.63*contact;
      }
      // Water follows the reveal below the window. The ceiling and skirting collect damp.
      if(p.y>-.1&&p.z<5.){
        float side=smoothstep(2.26,2.39,abs(p.x));
        float leak=(1.-smoothstep(.02,.061,abs(p.z-.06)))*(1.-smoothstep(.71,.81,p.y));
        float salt=stamp(vec2(plane.x*46.,plane.y*3.))+.5*stamp(plane*vec2(131.,14.));
        float efflorescence=1.-smoothstep(.07,.41,p.y+salt*.32);
        col*=1.-.57*side*efflorescence;
        col*=1.-leak*(.26+.53*smoothstep(-.31,.38,salt));
        col*=1.-.24*smoothstep(2.48,2.93,p.y);
        col*=1.-.105*smoothstep(3.2,4.95,p.z);
        if(p.y>0.82 && p.x>1.44 && p.z<2.8){
          float pool=1.-smoothstep(.17,.96,distance(p,vec3(1.75,1.1,1.46)));
          col+=vec3(.023,.092,.107)*pool;
        }
      }
      float luma=dot(col,vec3(.3,.55,.15));
      vec3 cool=mix(vec3(luma),col,.435)*vec3(.878,.984,1.055)+vec3(.012,.021,.035);
      bool streetFace=p.y< -12.4 && p.z<0.;
      if(streetFace)cool=mix(cool,col,.78);
      // Apply the street's lighting state to the incident light, after the cool material tint.
      col=cool+mix(incident.bgr*vec3(.27,.42,.55),incident,dawn);
      col-=.78*pow(max(vec3(0.),col-.82),vec3(1.09));
      gl_FragColor=vec4(col,0.);
    }`,
  })
}

// Batch static painted meshes separately from each hinged leaf.
export function studio(parent, art) {
  const paint = material(null, art)
  const mats = new Map()
  const batches = new Map()
  let node = parent
  function use(group = parent) {
    node = group
  }
  function add(geo, x, y, z, c, rot = [0, 0, 0], map) {
    if (map && !mats.has(map)) mats.set(map, material(map, art))
    const mat = map ? mats.get(map) : paint
    const color = parseInt(c.replace('!', ''), 16)
    const tint = [
      (color >> 16) / 255 + (c.startsWith('!') ? 1 : 0),
      ((color >> 8) & 255) / 255,
      (color & 255) / 255,
    ]
    const a = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < a.length; i += 3) a.set(tint, i)
    geo.setAttribute('dye', new T.BufferAttribute(a, 3))
    geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)))
    geo.translate(x, y, z)
    if (geo.index) geo = geo.toNonIndexed()
    if (!batches.has(node)) batches.set(node, new Map())
    const list = batches.get(node)
    if (!list.has(mat)) list.set(mat, [])
    list.get(mat).push(geo)
  }
  function worn(geo, tile, x, y, z, col = 'ffffff', rot) {
    add(patch(geo, tile), x, y, z, col, rot, art.wearMap)
  }
  function patch(geo, tile) {
    const a = geo.attributes.uv
    const [x, y, w, h] = Array.isArray(tile)
      ? tile
      : [
          [0.007, 0.507, 0.486, 0.486],
          [0.507, 0.507, 0.486, 0.486],
          [0.007, 0.007, 0.486, 0.486],
          [0.507, 0.007, 0.486, 0.486],
        ][tile]
    for (let i = 0; i < a.count; i++) a.setXY(i, x + w * a.getX(i), y + h * a.getY(i))
    return geo
  }
  function artPrint(tile, x, y, z, w, h, rot, c = '!ede2d1') {
    add(patch(new T.PlaneGeometry(w, h), tile), x, y, z, c, rot, art.sheetMap)
  }
  function box(x, y, z, w, h, d, c, rot, tile) {
    const geo = new T.BoxGeometry(w, h, d)
    if (tile === undefined) add(geo, x, y, z, c, rot)
    else if (tile > 3) worn(geo, tile - 4, x, y, z, c, rot)
    else add(patch(geo, tile), x, y, z, c, rot, art.sheetMap)
  }
  function curve(points, radius, tone) {
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v))),
        Math.max(12, points.length * 4),
        radius,
        6,
      ),
      0,
      0,
      0,
      tone,
    )
  }
  function oval(x, y, z, w, h, d, c, rot) {
    add(new T.SphereGeometry(1, 16, 12).scale(w, h, d), x, y, z, c, rot)
  }
  function pot(x, y, z, t, b, h, c, rot) {
    add(new T.CylinderGeometry(t, b, h, 16), x, y, z, c, rot)
  }
  function line(A, B, r, c) {
    const a = new T.Vector3(...A),
      b = new T.Vector3(...B)
    const g = new T.CylinderGeometry(r, r, a.distanceTo(b), 7)
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()),
    )
    add(g, ...a.lerp(b, 0.5).toArray(), c)
  }
  function print(x, y, z, w, h, rot, draw, lit = false) {
    const paper = document.createElement('canvas')
    paper.width = w < 0.18 ? 256 : 512
    paper.height = Math.min(768, Math.round((paper.width * h) / w))
    const g = paper.getContext('2d')
    g.scale(paper.width / 768, paper.height / 768)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    draw(g, (text, u, v, size, c, font = 'sans-serif') => {
      g.font = 'bold ' + size + 'px ' + font
      g.fillStyle = c
      g.fillText(text, u, v, 715)
    })
    const map = new T.CanvasTexture(paper)
    map.anisotropy = 4
    add(new T.PlaneGeometry(w, h), x, y, z, lit ? '!ffffff' : 'ffffff', rot, map)
  }
  function tag(x, y, z, w, h, rot, str, bg, fg, lit = false) {
    print(
      x,
      y,
      z,
      w,
      h,
      rot,
      (g, text) => {
        g.fillStyle = bg
        g.fillRect(0, 0, 768, 768)
        g.strokeStyle = fg
        g.lineWidth = 8
        g.strokeRect(19, 32, 730, 704)
        text(str, 384, 405, 468, fg)
      },
      lit,
    )
  }
  function group(x, y, z) {
    const child = new T.Group()
    node.add(child)
    child.position.set(x, y, z)
    return child
  }
  function finish() {
    for (const [root, parts] of batches)
      for (const [mat, list] of parts) root.add(new T.Mesh(mergeGeometries(list), mat))
  }
  return {
    add,
    use,
    worn,
    curve,
    artPrint,
    art,
    box,
    oval,
    pot,
    line,
    tag,
    print,
    group,
    finish,
    r: random(264),
  }
}
