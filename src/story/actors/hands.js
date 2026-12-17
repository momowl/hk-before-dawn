import * as T from 'three'
import { ink, paint, tau } from './paint.js'

// All ink is in the extended hand's coordinates. The animated surface
// carries its own registration through every pose, including the fingertips.
const shader = `
uniform float side;
float spot(vec2 p,vec2 c,vec2 r){
  return 1.-smoothstep(.89,1.,length((p-c)/r));
}
vec3 imprint(vec3 skin){
  vec2 p=rest.xy;
  float fleck=noise(p*174.+side);
  vec2 q=p+.004*vec2(fleck,noise(p.yx*260.));
  vec3 turquoise=vec3(.12,.89,.81),red=vec3(1.,.25,.12),ink=vec3(.075,.11,.18);
  // The knuckle creases wrap around the phalanges, fading off at the sides.
  if(p.y>.72){
    vec2 finger=vec2(.01+.064*(p.y-1.53),1.53);
    if(p.x<-.1)finger=vec2(-.396-.239*(p.y-1.41),1.41);
    if(p.x>.18)finger=vec2(.358+.149*(p.y-1.41),1.41);
    if(p.x>.402)finger=vec2(.538+.384*(p.y-1.1),1.1);
    float x=p.x-finger.x;
    float crease=finger.y-p.y-1.61*x*x;
    float distal=finger.y<1.2?.115:.157;
    float middle=finger.y<1.2?.244:.365;
    float shade=min(abs(crease-distal),abs(crease-middle));
    float attenuation=1.-smoothstep(.026,.059,abs(x));
    skin*=1.-vec3(.24,.38,.29)*attenuation*(.83-.56*smoothstep(.001,.008,shade)-.27*smoothstep(.011,.032,shade));
    skin*=1.-vec3(.12,.23,.18)*attenuation*(1.-smoothstep(.001,.006,abs(crease-middle-.022)));
  }
  if(rest.z>-.018 && rest.y<.72){
    vec2 a=side>0.?q:vec2(-q.x+.05,q.y+.091);
    a.x+=.39*a.y;
    float cyan=spot(a,vec2(.073,.396),vec2(.02,.111))
      +spot(a,vec2(.04,.32),vec2(.008,.054))
      +spot(a,vec2(.108,.444),vec2(.015,.021))
      +spot(a,vec2(.032,.49),vec2(.012,.017))
      +spot(a,vec2(.069,.539),vec2(.006,.012));
    float orange=spot(a,vec2(.28,.543),vec2(.053,.023))
      +spot(a,vec2(.34,.57),vec2(.021,.015))
      +spot(a,vec2(.19,.5),vec2(.018,.014))
      +spot(a,vec2(.226,.478),vec2(.008,.008));
    skin=mix(skin,turquoise,min(1.,cyan)*step(.11,fleck));
    skin=mix(skin,red,min(1.,orange)*step(.13,fleck));
    if(side<0.){
      float d=abs(length((q-vec2(.025,.11))*vec2(.97,1.))-.058);
      if(d<.006 || abs(q.x-.026)<.006&&abs(q.y-.11)<.09)skin=ink;
    }
  }
  if(rest.z<-.08&&q.y<.64&&q.y>.09){
    float a=q.y-.554-.79*q.x*q.x+.139*q.x;
    float b=q.y-.405+.313*q.x-.429*q.x*q.x;
    float c=q.x+.031+2.58*(q.y-.197)*(q.y-.197);
    float fade=1.-smoothstep(.141,.282,abs(q.x));
    float mark=min(abs(a),abs(b));
    if(q.y<.39)mark=min(mark,abs(c));
    skin*=1.-vec3(.19,.33,.26)*fade*(1.-smoothstep(.001,.009,mark));
    if(side>0.&&q.x<-.13)skin=mix(skin,turquoise,spot(q,vec2(-.194,.221),vec2(.027,.048))*step(.2,fleck));
  }
  // Cloth strapping on just one finger.
  if(side>0.&&p.x<-.15 && p.x>-.42 && p.y>.8){
    float d=abs(q.y-.92+.16*(q.x+.29));
    if(d<.087){
      skin=d<.079?vec3(.91,.804,.62):vec3(.4,.216,.17);
      skin*=.92+.065*sin(p.y*520.+q.x*15.);
      if(abs(q.y-.92-.13*(q.x+.29))<.006)skin*=.69;
    }
  }
  float nail=0.;
  if(rest.z>-.089) nail+=spot(q,vec2(-.394,1.411),vec2(.046,.064));
  if(rest.z>-.056)nail+=spot(q,vec2(.01,1.534),vec2(.049,.061));
  if(rest.z>-.076)nail+=spot(q,vec2(.359,1.407),vec2(.047,.061));
  if(rest.z>-.131)nail+=spot(q,vec2(.537,1.097),vec2(.039,.044));
  if(rest.z>-.369)nail+=spot(q,vec2(-.702,.7),vec2(.055,.052));
  vec3 polish=p.x>.2&&p.x<.45?red:ink;
  if(nail>.12)skin=mix(skin,polish,nail*step(.05,fleck));
  if(p.y>.61&&p.y<.756&&rest.z>-.109){
    float k=abs(fract((p.x+.079)*5.22)-.5);
    float crease=abs(p.y-(.708-.489*p.x*p.x)-.043*k);
    skin*=1.-vec3(.16,.34,.27)*(1.-smoothstep(.001,.011,crease))*(1.-smoothstep(.13,.29,k));
  }
  return skin;
}`

function sleeve(node, material, side) {
  const { rings, block, stroke, oval, finish } = paint(node, material)
  const dark = '152031',
    blue = side > 0 ? '315768' : '34455b',
    thread = 'b5afa0'
  rings(
    [
      [-4, 0.73, 0.68, 0.63, -0.12],
      [-2.4, 0.607, 0.56, 0.17],
      [-1.33, 0.48, 0.49, 0.026],
      [-1.12, 0.553, 0.49],
      [-1.02, 0.426, 0.367],
      [-0.917, 0.452, 0.397],
      [-0.78, 0.354, 0.312, -0.04],
    ],
    blue,
    0.07,
  )
  rings(
    [
      [-0.911, 0.404, 0.378, -0.043],
      [-0.79, 0.39, 0.344, -0.048],
      [-0.497, 0.314, 0.294, -0.036],
      [-0.458, 0.308, 0.28, -0.034],
      [-0.451, 0.222, 0.193, -0.034],
    ],
    dark,
    0.027,
  )
  for (let k = 0; k < 32; k++) {
    const x = Math.sin((k * tau) / 32),
      z = Math.cos((k * tau) / 32)
    stroke(
      [
        [0.394 * x - 0.039, -0.86, 0.362 * z],
        [0.36 * x - 0.04, -0.683, 0.319 * z],
        [0.314 * x - 0.039, -0.49, 0.292 * z],
      ],
      [0.008, 0.014, 0.007],
      blue,
      1,
      [0, 0, 1],
      5,
    )
  }
  for (const y of [-0.84, -0.53])
    rings(
      [
        [y - 0.022, y === -0.84 ? 0.413 : 0.342, y === -0.84 ? 0.396 : 0.321, -0.04],
        [y, y === -0.84 ? 0.417 : 0.342, y === -0.84 ? 0.39 : 0.325, -0.04],
      ],
      side > 0 ? 'e8794b' : thread,
    )
  if (side === 1) {
    rings(
      [
        [-0.398, 0.277, 0.242, -0.04, -0.017],
        [-0.381, 0.307, 0.248, -0.04, -0.017],
        [-0.161, 0.268, 0.22, -0.024, -0.01],
        [-0.143, 0.214, 0.186, -0.024],
      ],
      '202831',
    )
    block([-0.057, -0.274, 0.229], [0.346, 0.22, 0.077], dark)
    block([-0.06, -0.267, 0.27], [0.316, 0.162, 0.024], '427179')
    block([-0.069, -0.259, 0.288], [0.258, 0.111, 0.018], '0c1427')
    for (let i = 0; i < 5; i++)
      block(
        [-0.159 + i * 0.046, -0.261, 0.303],
        [0.026, 0.065, 0.009],
        i === 4 ? '406271' : '76fbe8',
        [0, 0, -0.16],
      )
    block([0.077, -0.12, 0.237], [0.07, 0.028, 0.053], 'ff6241')
  } else {
    for (let i = 0; i < 3; i++) {
      const y = -0.218 + i * 0.038
      const pts = Array.from({ length: 22 }, (_, j) => {
        const a = (j * tau) / 21
        return [0.251 * Math.sin(a) - 0.023, y + 0.041 * Math.sin(a * 2 + i * 1.4), 0.191 * Math.cos(a)]
      })
      stroke(pts, 0.018, i === 1 ? '692b33' : 'e24a36', 1, [0, 1, 0], 7)
    }
    oval([0.039, -0.191, 0.202], [0.042, 0.05, 0.042], 'eab059')
    oval([-0.033, -0.19, 0.201], [0.03, 0.029, 0.03], '458581')
    stroke(
      [
        [0.044, -0.19, 0.214],
        [0.116, -0.298, 0.227],
        [0.157, -0.405, 0.182],
      ],
      [0.016, 0.013, 0.022],
      'a52b28',
    )
  }
  finish()
}

function oneHand(data, side, dawn, fabric) {
  const node = new T.Group()
  const skin = ink(dawn, { uniforms: { side: { value: side } }, varyings: 'varying vec3 rest;', shader })
  const geometry = data.mesh()
  const p = geometry.attributes.position
  geometry.setAttribute('bindPose', p.clone())
  const colour = new Float32Array(3 * data.count)
  for (let i = 0; i < data.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    const blush =
      (0.52 * data.info[3 * i]) / 255 +
      0.36 * Math.exp(-(((y - 0.688) / 0.101) ** 2)) +
      0.19 * Math.abs(Math.sin(10 * y + 2 * x))
    colour.set([0.9 - blush * 0.061, 0.676 - 0.236 * blush, 0.546 - 0.127 * blush], 3 * i)
  }
  geometry.setAttribute('dye', new T.BufferAttribute(colour, 3))
  const palm = new T.Mesh(geometry, skin)
  palm.frustumCulled = false
  node.add(palm)
  sleeve(node, fabric, side)
  let prev
  function bend(flex) {
    if (Math.abs(flex - prev) < 0.004) return
    prev = flex
    const [open, loose, curl] = data.poses
    for (let i = 0; i < data.count * 3; i += 3) {
      const order = data.info[i + 1] / 40 - 3
      const c = T.MathUtils.clamp(flex + (order * 0.17 * data.info[i + 2]) / 255, 0, 2)
      const arr = c > 1 ? curl : open,
        t = Math.abs(c - 1)
      for (let k = i; k < i + 3; k++) p.array[k] = loose[k] + (arr[k] - loose[k]) * t
    }
    p.needsUpdate = true
    geometry.computeVertexNormals()
  }
  return { side, node, bend }
}
export function hands(data, camera, dawn, fabric) {
  const group = new T.Group()
  camera.add(group)
  const pair = [-1, 1].map((s) => oneHand(data, s, dawn, fabric))
  group.add(...pair.map((h) => h.node))
  group.visible = false
  let turn = 0
  function show(amount, time, dt, palms, reduced) {
    group.visible = amount > 0
    if (!group.visible) {
      turn = 0
      return
    }
    turn = reduced ? +palms : T.MathUtils.damp(turn, +palms, 6.4, dt)
    const d = 0.311,
      h = Math.tan(T.MathUtils.degToRad(camera.fov * 0.5)) * d
    const s = Math.min(0.68 * h, 0.462 * h * camera.aspect, 0.125)
    const phase = turn * turn * (3 - 2 * turn),
      curl = Math.sin(Math.PI * phase)
    for (const { node, side, bend } of pair) {
      const beat = Math.sin(time * 1.47 + side * 0.78)
      const lift = Math.min(1, amount * (side < 0 ? 1 : 1.24))
      const y = -0.53 + 0.048 * beat + 0.092 * side - 0.167 * curl
      node.scale.set(s * side, s, s)
      node.position.set(
        side * s * (0.88 + 0.021 * beat + 0.123 * curl - 0.21 * phase),
        s * y - 2.32 * h * (1 - lift),
        -d + side * 0.009,
      )
      node.rotation.set(
        -0.17 + 0.027 * beat - 0.52 * (1 - lift),
        side * (-0.245 + phase * 3.53),
        side * (0.22 + beat * 0.033 - 0.115 * phase),
        'ZXY',
      )
      bend(0.775 - 0.191 * side + beat * 0.178 + 1.23 * curl + 1.1 * (1 - lift) + phase * 0.25)
    }
  }
  return {
    show,
    hide() {
      group.visible = false
      turn = 0
    },
  }
}
