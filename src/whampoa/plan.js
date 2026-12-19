export const bridges = [30, 121]
export const lamps = [-55, -24, 7, 48, 83, 102, 155, 185, 224, 255, 286]
// Keep news boxes and illuminated timetable cases off the new doorways.
export const newsBoxes = [
  [-1, 81],
  [-1, 99.05],
  [1, 144],
  [-1, 153],
  [-1, 19.55],
  [1, 47],
]
export const timetables = [
  [1, 181.5],
  [-1, 101.9],
  [-1, 167.38],
  [1, 80.4],
]
export const timetableX = 14.55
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
