import { builder } from '../geometry.js'
import { atlas } from '../art.js'
import { neon } from './neon.js'
import { graphics } from './graphics.js'
import { towers } from './towers.js'
import { arcade } from './arcade.js'
import { crossing } from './crossing.js'
export function whampoa() {
  const { rects, texture } = atlas(graphics),
    pen = builder(rects),
    lights = []
  towers(pen)
  crossing(pen)
  arcade(pen, lights)
  return { texture, geo: pen.finish(), lights, beacon: neon(rects) }
}
// Optional fifth value sets a minimum horizontal field of view on narrow screens.
export const viewpoints = [
  ['紅磡道', [5.72, 1.66, 171], [-4.4, 14.3, 119], 63],
  ['天橋', [2.8, 7.21, 119.54], [2.4, 12.7, 48], 49],
  ['黃埔站', [9.56, 1.74, 184], [13.54, 3.36, 166], 61],
  ['街舖', [-2.74, 1.84, 91.1], [-15.4, 2.46, 89.91], 58, 59],
  ['德豐街', [-3.4, 1.6, 57], [1, 11.6, 110], 62],
  ['光牆', [7.1, 8.6, 153.2], [-19.2, 21.1, 132.5], 52, 47],
  ['樓群', [-5.2, 35.4, 171], [1, 22.7, 86], 63],
  ['鳥瞰', [75, 121, 188], [0, 10, 108], 51],
  ['霧城', [7.1, 14.21, 107], [-22.6, 49, -114], 29],
]
