export const bridges = [30, 121]
export const lamps = [-55, -24, 7, 48, 83, 102, 155, 185, 224, 255, 286]
export const stairs = {
  x: 12.64,
  width: 2.28,
  run: 10.8,
  rise: 5.4,
  steps: 32,
  start: 2.05,
  pavement: 0.16,
}
export const kerb = (side, z) => (side === 1 && z >= 150 && z <= 197 ? 8.38 : 10.55)
export const cars = [
  [-7.7, 141, -1],
  [6, 84, 1],
  [-4, 45, -1],
]
