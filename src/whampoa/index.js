import { builder } from '../geometry.js'
import { atlas } from '../art.js'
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
  return { texture, geo: pen.finish(), lights }
}
export const viewpoints = [
  ['紅磡道', [5.72, 1.66, 163], [-2.4, 12.2, 111], 60],
  ['天橋', [2.8, 7.21, 119.54], [2.4, 12.7, 48], 49],
  ['黃埔站', [9.56, 1.74, 184], [13.54, 3.36, 166], 61],
  ['街舖', [-12.21, 1.76, 93], [-15.84, 2.62, 83], 60],
  ['德豐街', [-3.4, 1.6, 57], [1, 11.6, 110], 62],
  ['燈箱', [6.17, 3.34, 139], [-19.8, 15.58, 112], 55],
  ['樓群', [-5.2, 35.4, 171], [1, 22.7, 86], 63],
  ['鳥瞰', [75, 121, 188], [0, 10, 108], 51],
  ['霧城', [7.1, 14.21, 107], [-9.3, 44, -114], 27],
]
